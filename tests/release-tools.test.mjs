import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {REQUIRED,inventory,makeManifest,verifyManifest,httpCheck,diagnoseMock,rollbackCheck,withServer,runQuietChild,sha256} from '../scripts/release-lib.mjs';

function fixture(t) {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'release-tools-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const build=path.join(root,'build');fs.mkdirSync(build);
  fs.writeFileSync(path.join(build,'index.html'),'<script src="./main.js"></script>');
  fs.writeFileSync(path.join(build,'main.js'),'console.log("fixture");');
  return {root,build};
}
const source={commit:'a'.repeat(40),dirty:false,lockfileSha256:'b'.repeat(64)};
const checks=()=>REQUIRED.map(name=>({name,status:'PASS',exitCode:0}));
const manifest=build=>makeManifest({source,files:inventory(build),checks:checks()});

test('unvalidated manifest cannot claim PASS or pass strict verification',t=>{
  const {build}=fixture(t),m=makeManifest({source,files:inventory(build)});
  assert.equal(m.technicalValidation,'NOT_RUN');
  assert.equal(m.manualGameSmoke,'NOT_RUN');assert.equal(m.releaseApproval,'NOT_REVIEWED');
  assert.equal(m.publicLaunchReady,false);assert.ok(Object.values(m.approvals).every(v=>v==='UNCONFIRMED'));
  assert.throws(()=>verifyManifest(build,m),/not fully validated/);
  assert.equal(verifyManifest(build,m,{requireValidated:false}).artifactIntegrity,'PASS');
  m.technicalValidation='PASS';assert.throws(()=>verifyManifest(build,m),/Invalid PASS/);
});
test('failed, skipped and duplicate gates never become PASS',t=>{
  const {build}=fixture(t);
  for(const status of ['FAIL','NOT_RUN']) {
    const c=checks();c[2]={name:'unit',status,exitCode:status==='FAIL'?1:null};
    const m=makeManifest({source,files:inventory(build),checks:c});
    assert.notEqual(m.technicalValidation,'PASS');assert.throws(()=>verifyManifest(build,m));
  }
  const m=makeManifest({source,files:inventory(build),checks:[...checks(),{name:'unit',status:'FAIL',exitCode:1}]});
  assert.equal(m.technicalValidation,'FAIL');
});
test('tamper, extra and removed files invalidate exact artifact set',t=>{
  const {build}=fixture(t),m=manifest(build);
  assert.equal(verifyManifest(build,m).artifactIntegrity,'PASS');
  fs.writeFileSync(path.join(build,'main.js'),'changed');assert.throws(()=>verifyManifest(build,m),/mismatch/);
  fs.writeFileSync(path.join(build,'main.js'),'console.log("fixture");');
  fs.writeFileSync(path.join(build,'extra.txt'),'extra');assert.throws(()=>verifyManifest(build,m),/mismatch/);
  fs.unlinkSync(path.join(build,'extra.txt'));fs.unlinkSync(path.join(build,'main.js'));
  assert.throws(()=>verifyManifest(build,m),/mismatch/);
});
test('technical hash verification rejects unsupported launch approval claims',t=>{
  const {build}=fixture(t),m=manifest(build);
  m.publicLaunchReady=true;
  assert.throws(()=>verifyManifest(build,m),/cannot assert launch approval/);
  m.publicLaunchReady=false;m.approvals.ipLegal='APPROVED';
  assert.throws(()=>verifyManifest(build,m),/cannot assert launch approval/);
});
test('package scanner rejects env, credentials, node_modules, git and source maps without leaking values',t=>{
  const {build}=fixture(t);
  for(const name of ['.env','.env.example','.npmrc','credentials.json','source.js.map']) {
    fs.writeFileSync(path.join(build,name),'sensitive-fixture-value');
    assert.throws(()=>inventory(build),error=>!error.message.includes('sensitive-fixture-value'));
    fs.unlinkSync(path.join(build,name));
  }
  for(const dir of ['.git','node_modules']) {
    fs.mkdirSync(path.join(build,dir));assert.throws(()=>inventory(build),/Forbidden/);fs.rmdirSync(path.join(build,dir));
  }
  for(const value of ['-----BEGIN PRIVATE KEY-----','api_key="sensitive-fixture-value"','https://fixture:private-value@example.test/']) {
    fs.writeFileSync(path.join(build,'bad.js'),value);
    assert.throws(()=>inventory(build),error=>error.message.includes('redacted')&&!error.message.includes(value));
    fs.unlinkSync(path.join(build,'bad.js'));
  }
});
test('linked files cannot escape the package boundary',t=>{
  const {root,build}=fixture(t),outside=path.join(root,'outside');fs.mkdirSync(outside);
  fs.symlinkSync(outside,path.join(build,'linked'),'junction');
  assert.throws(()=>inventory(build),/Symlink/);
});
test('HTTP checks hash every emitted file, root 200 and unknown asset 404',async t=>{
  const {build}=fixture(t),result=await httpCheck(build);
  assert.equal(result.results.length,4);
  assert.ok(result.results.filter(r=>r.expected===200).every(r=>r.status===200&&r.hashMatches));
  assert.equal(result.results.at(-1).status,404);
});
function rawRequest(base,requestPath) {
  const url=new URL(base);
  return new Promise((resolve,reject)=>{
    http.get({hostname:url.hostname,port:url.port,path:requestPath},response=>{
      const chunks=[];response.on('data',chunk=>chunks.push(chunk));
      response.on('end',()=>resolve({status:response.statusCode,body:Buffer.concat(chunks)}));
    }).on('error',reject);
  });
}
test('HTTP denies post-start additions and modified bytes, then serves restored verified bytes',async t=>{
  const {build}=fixture(t),m=manifest(build),original=fs.readFileSync(path.join(build,'main.js'));
  const sentinel='opaque-http-fixture-39d6';
  await withServer(build,async base=>{
    fs.writeFileSync(path.join(build,'.env'),sentinel);
    fs.writeFileSync(path.join(build,'extra.txt'),sentinel);
    // Mutating the caller's list cannot expand the server's captured manifest allowlist.
    m.files.push({path:'extra.txt',bytes:Buffer.byteLength(sentinel),sha256:sha256(sentinel)});
    for(const [requestPath,status] of [['/.env',403],['/extra.txt',404],['/%2e%2e/outside.txt',403],['/..%5coutside.txt',403],['//outside/file',403]]) {
      const response=await rawRequest(base,requestPath);
      assert.equal(response.status,status);assert.ok(!response.body.includes(Buffer.from(sentinel)),'Denied response contains fixture bytes');
    }
    fs.writeFileSync(path.join(build,'main.js'),Buffer.alloc(original.length,120));
    const changed=await rawRequest(base,'/main.js');assert.equal(changed.status,409);
    assert.ok(!changed.body.equals(Buffer.alloc(original.length,120)),'Changed bytes were served');
    fs.unlinkSync(path.join(build,'main.js'));assert.equal((await rawRequest(base,'/main.js')).status,404);
    fs.writeFileSync(path.join(build,'main.js'),original);
    const restored=await rawRequest(base,'/main.js');assert.equal(restored.status,200);
    assert.equal(sha256(restored.body),sha256(original));
    assert.equal((await rawRequest(base,'/')).status,200);
  },m.files);
});
test('HTTP denies a post-start directory junction outside the selected snapshot',async t=>{
  const {root,build}=fixture(t),nested=path.join(build,'nested'),outside=path.join(root,'outside');
  fs.mkdirSync(nested);fs.mkdirSync(outside);fs.writeFileSync(path.join(nested,'asset.js'),'verified');
  fs.writeFileSync(path.join(outside,'asset.js'),'unapproved fixture');
  const files=inventory(build);
  await withServer(build,async base=>{
    const saved=path.join(build,'saved');fs.renameSync(nested,saved);fs.symlinkSync(outside,nested,'junction');
    assert.equal((await rawRequest(base,'/nested/asset.js')).status,403);
    fs.rmdirSync(nested);fs.renameSync(saved,nested);
    const restored=await rawRequest(base,'/nested/asset.js');assert.equal(restored.status,200);
    assert.equal(sha256(restored.body),sha256('verified'));
  },files);
});
test('quiet child returns only controlled metadata and strictly typed npm version',()=>{
  const sentinel='opaque-child-fixture-a97e';
  const code=`process.stdout.write(${JSON.stringify(sentinel)});process.stderr.write(${JSON.stringify(sentinel)});process.exitCode=7;`;
  const result=runQuietChild(process.execPath,['-e',code]);
  assert.equal(result.exitCode,7);assert.equal(result.outcome,'NONZERO_EXIT');
  assert.equal(result.outputPolicy,'DISCARDED');assert.ok(!('stdout' in result));assert.ok(!('stderr' in result));
  assert.ok(!JSON.stringify(result).includes(sentinel),'Child text escaped metadata');
  const probe=runQuietChild(process.execPath,['-e',`console.log(${JSON.stringify(sentinel)})`],{versionProbe:true});
  assert.equal(probe.npmVersion,'UNKNOWN');assert.ok(!JSON.stringify(probe).includes(sentinel),'Probe text escaped metadata');
  assert.equal(runQuietChild(process.execPath,['-e',"console.log('10.9.2')"],{versionProbe:true}).npmVersion,'10.9.2');
});
test('quiet child enforces output and time bounds without forwarding output',()=>{
  const overflow=runQuietChild(process.execPath,['-e',"while(true)process.stdout.write('opaque-overflow-fixture'.repeat(100));"],{maxOutputBytes:1024,timeoutMs:5000});
  assert.equal(overflow.outcome,'OUTPUT_LIMIT');assert.notEqual(overflow.exitCode,0);
  assert.ok(!JSON.stringify(overflow).includes('opaque-overflow-fixture'));
  const timeout=runQuietChild(process.execPath,['-e','setInterval(()=>{},1000)'],{timeoutMs:100});
  assert.equal(timeout.outcome,'TIMEOUT');assert.notEqual(timeout.exitCode,0);
});
test('rollback selects a separate stable candidate; rejects corruption and unvalidated candidates',async t=>{
  const {root,build}=fixture(t),stable=path.join(root,'stable');fs.cpSync(build,stable,{recursive:true});
  fs.writeFileSync(path.join(stable,'main.js'),'console.log("previous");');
  const a=manifest(build),b=manifest(stable),out=path.join(root,'rollback.json');
  const result=await rollbackCheck(build,a,stable,b,out);
  assert.equal(result.fileSelection,'PASS');assert.equal(result.identicalArtifacts,false);
  assert.equal(result.externalPlatformRollback,'NOT_RUN');assert.equal(result.manualGameSmoke,'NOT_RUN');
  await assert.rejects(rollbackCheck(build,a,build,a,path.join(root,'same.json')),/two separate/);
  const unreviewed=makeManifest({source,files:inventory(stable)});
  await assert.rejects(rollbackCheck(build,a,stable,unreviewed,path.join(root,'unreviewed.json')),/not fully validated/);
  fs.appendFileSync(path.join(stable,'main.js'),'tamper');
  await assert.rejects(rollbackCheck(build,a,stable,b,path.join(root,'bad.json')),/mismatch/);
});
test('mock diagnostic routing drops secrets, queries, stacks and personal identifiers',()=>{
  for(const code of ['ASSET_404','SCRIPT_ERROR','WEBGL_UNAVAILABLE','AUDIO_SUSPENDED']) {
    const result=diagnoseMock({code,message:'private-fixture',stack:'private-fixture',url:'https://example.test/?token=private-fixture',userId:'private-fixture'});
    assert.equal(result.mode,'MOCK_ONLY');assert.equal(result.collected,false);assert.equal(result.transmitted,false);
    assert.ok(!JSON.stringify(result).includes('private-fixture'));assert.ok(result.action.length>0);
  }
  assert.equal(diagnoseMock({code:'private-fixture'}).code,'UNKNOWN');
  assert.equal(diagnoseMock({code:'__proto__'}).action,'Review locally');
});
test('real CLI install failure records FAIL and skips stale build/remaining gates',t=>{
  const {root}=fixture(t),repo=path.join(root,'checkout');fs.mkdirSync(repo);
  const scripts=path.join(repo,'scripts');fs.mkdirSync(scripts);
  for(const file of ['release.mjs','release-lib.mjs'])fs.copyFileSync(fileURLToPath(new URL('../scripts/'+file,import.meta.url)),path.join(scripts,file));
  fs.writeFileSync(path.join(repo,'.gitignore'),'.release/\n.npm-cache/\nnode_modules/\ndist/\n');
  fs.writeFileSync(path.join(repo,'package.json'),JSON.stringify({name:'release-failure-fixture',version:'1.0.0',type:'module'}));
  fs.writeFileSync(path.join(repo,'package-lock.json'),'{"intentionallyMalformed":');
  fs.mkdirSync(path.join(repo,'dist'));fs.writeFileSync(path.join(repo,'dist','index.html'),'STALE_BUILD');
  for(const argv of [['init'],['add','.'],['-c','user.name=Release Fixture','-c','user.email=fixture@example.invalid','commit','-m','fixture']]) {
    const r=spawnSync('git',argv,{cwd:repo,encoding:'utf8',windowsHide:true});assert.equal(r.status,0);
  }
  const r=spawnSync(process.execPath,[path.join(scripts,'release.mjs'),'validate','--offline','--config-loader-runner'],{cwd:repo,encoding:'utf8',windowsHide:true,timeout:60000});
  assert.equal(r.status,1,r.stderr);
  const runs=path.join(repo,'.release','runs'),run=fs.readdirSync(runs)[0];
  const m=JSON.parse(fs.readFileSync(path.join(runs,run,'manifest.json'),'utf8'));
  assert.equal(m.technicalValidation,'FAIL');assert.equal(m.checks[0].status,'FAIL');
  assert.ok(m.checks[0].command.includes('--offline'));
  assert.ok(m.checks.slice(1).every(c=>c.status==='NOT_RUN'));assert.deepEqual(m.files,[]);
  assert.equal(fs.existsSync(path.join(runs,run,'build')),false);
  assert.equal(fs.readFileSync(path.join(repo,'dist','index.html'),'utf8'),'STALE_BUILD');
});
test('CLI suppresses arbitrary child text in every failed gate, shared logs and manifests',t=>{
  const {root}=fixture(t),names=['lockfile-install','typecheck','unit','production-build'];
  const stdoutMarker='opaque-stdout-fixture-974af',stderrMarker='opaque-stderr-fixture-86bce';
  for(const failed of names) {
    const repo=path.join(root,failed),scripts=path.join(repo,'scripts');fs.mkdirSync(scripts,{recursive:true});
    for(const file of ['release.mjs','release-lib.mjs'])fs.copyFileSync(fileURLToPath(new URL('../scripts/'+file,import.meta.url)),path.join(scripts,file));
    fs.writeFileSync(path.join(repo,'package.json'),JSON.stringify({name:'quiet-failure-fixture',version:'1.0.0',type:'module'}));
    fs.writeFileSync(path.join(repo,'package-lock.json'),'{}');
    fs.writeFileSync(path.join(repo,'.gitignore'),'.release/\n.npm-cache/\nnode_modules/\ndist/\n');
    fs.mkdirSync(path.join(repo,'dist'));fs.writeFileSync(path.join(repo,'dist','index.html'),'STALE_BUILD');
    const npm=path.join(repo,'fake-npm.mjs');
    fs.writeFileSync(npm,`process.stdout.write(${JSON.stringify(stdoutMarker)});process.stderr.write(${JSON.stringify(stderrMarker)});
      if(process.env.npm_config_logs_max!=='0')process.exit(98);
      const args=process.argv.slice(2);if(args[0]==='--version')process.exit(0);
      const stage=args[0]==='ci'?'lockfile-install':args[0]==='test'?'unit':args[1]==='typecheck'?'typecheck':'production-build';
      process.exit(stage===${JSON.stringify(failed)}?7:0);`);
    for(const args of [['init'],['add','.'],['-c','user.name=Release Fixture','-c','user.email=fixture@example.invalid','commit','-m','fixture']]) {
      assert.equal(spawnSync('git',args,{cwd:repo,stdio:'pipe',windowsHide:true}).status,0);
    }
    const r=spawnSync(process.execPath,['scripts/release.mjs','validate','--offline'],{cwd:repo,
      env:{...process.env,npm_execpath:npm},encoding:'utf8',maxBuffer:262144,timeout:60000,windowsHide:true});
    assert.equal(r.status,1);
    const runs=path.join(repo,'.release','runs'),run=path.join(runs,fs.readdirSync(runs)[0]);
    const json=fs.readFileSync(path.join(run,'manifest.json'),'utf8'),m=JSON.parse(json),index=names.indexOf(failed);
    assert.equal(m.technicalValidation,'FAIL');assert.equal(m.environment.npm,'UNKNOWN');
    assert.equal(m.checks[index].status,'FAIL');assert.equal(m.checks[index].exitCode,7);
    assert.ok(m.checks.slice(index+1).every(c=>c.status==='NOT_RUN'));
    assert.equal(m.publicLaunchReady,false);assert.equal(m.manualGameSmoke,'NOT_RUN');
    assert.equal(fs.existsSync(path.join(run,'build')),false);assert.deepEqual(m.files,[]);
    assert.equal(fs.readFileSync(path.join(repo,'dist','index.html'),'utf8'),'STALE_BUILD');
    const sharedLog=path.join(root,failed+'-shared.log');fs.writeFileSync(sharedLog,r.stdout+r.stderr);
    const exposed=fs.readFileSync(sharedLog,'utf8')+json;
    assert.ok(!exposed.includes(stdoutMarker)&&!exposed.includes(stderrMarker),'Child text escaped to shared output or manifest');
    assert.ok(m.checks.slice(0,index+1).every(c=>c.outputPolicy==='DISCARDED'));
  }
});
