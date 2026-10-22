import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {REQUIRED,sha256,readJson,writeJson,git,sourceState,runtime,inventory,makeManifest,verifyManifest,httpCheck,diagnoseMock,rollbackCheck,withServer,runQuietChild} from './release-lib.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const [command,...args]=process.argv.slice(2);
const npmCli=process.env.npm_execpath||path.join(path.dirname(process.execPath),'node_modules/npm/bin/npm-cli.js');
function npmRun(args,versionProbe=false) {
  const env={...process.env};
  for(const key of Object.keys(env))if(key.toLowerCase()==='npm_config_logs_max')delete env[key];
  // Suppress npm's own debug-log persistence as well as the wrapper's output forwarding.
  env.npm_config_logs_max='0';
  return runQuietChild(process.execPath,[npmCli,...args],{cwd:root,env,versionProbe});
}
function privateOutput(value) {
  const result=path.resolve(root,value),allowed=path.join(root,'.release')+path.sep;
  if(!result.startsWith(allowed)) throw new Error('Output must be inside this checkout .release/');
  // Refuse links in existing ancestors, including the private output root.
  for(let p=result;p!==root;p=path.dirname(p)) if(fs.existsSync(p)&&fs.lstatSync(p).isSymbolicLink()) throw new Error('Output symlink refused');
  return result;
}
async function validate() {
  if(args.some(a=>!['--offline','--config-loader-runner'].includes(a))) throw new Error('Usage: node scripts/release.mjs validate [--offline] [--config-loader-runner]');
  const out=privateOutput('.release/runs/'+new Date().toISOString().replaceAll(':','-')+'-'+process.pid);
  fs.mkdirSync(out,{recursive:true});
  const before=sourceState(root), checks=[];
  const version=npmRun(['--version'],true);
  const environment=runtime(version.npmVersion);
  let files=[],httpResults=null,failed=false;
  const run=(name,argv)=>{
    const startedAt=new Date().toISOString(),start=Date.now();
    console.log(name+': RUNNING (child output discarded)');
    const result=npmRun(argv);
    const check={name,command:['npm',...argv],startedAt,finishedAt:new Date().toISOString(),durationMs:Date.now()-start,
      status:result.exitCode===0?'PASS':'FAIL',exitCode:result.exitCode,
      childOutcome:result.outcome,summary:result.summary,outputPolicy:result.outputPolicy};
    console.log(name+': '+check.status+' (exit '+check.exitCode+'; '+result.summary+')');
    checks.push(check);if(check.status==='FAIL')failed=true;
  };
  // npm ci enforces package-lock.json; ignore dependency lifecycle scripts intentionally.
  run('lockfile-install',['ci','--ignore-scripts','--no-audit','--no-fund','--cache','.npm-cache',...(args.includes('--offline')?['--offline']:[])]);
  if(!failed)run('typecheck',['run','typecheck']);
  if(!failed)run('unit',['test']);
  if(!failed)run('production-build',['run','build',...(args.includes('--config-loader-runner')?['--','--configLoader','runner']:[])]);
  if(!failed) {
    try {
      const after=sourceState(root);
      if(JSON.stringify(before)!==JSON.stringify(after))throw new Error('Source changed during verification');
      const dist=path.join(root,'dist');
      files=inventory(dist);
      const assetIds=readJson(path.join(root,'src/assets/second-pass/manifest.json')).assets.map(a=>a.key);
      for(const id of [...assetIds,'keyart-trio-concept-v1']) {
        if(!files.some(f=>f.path.startsWith('assets/'+id+'-')))throw new Error('Required emitted asset missing: '+id);
      }
      if(!files.some(f=>f.path.endsWith('.js'))||!files.some(f=>f.path.endsWith('.css')))throw new Error('Required JS/CSS missing');
      const build=path.join(out,'build');
      fs.cpSync(dist,build,{recursive:true,errorOnExist:true,force:false});
      if(JSON.stringify(inventory(build))!==JSON.stringify(files))throw new Error('Snapshot mismatch');
      checks.push({name:'package-scan',status:'PASS',exitCode:0});
      httpResults=await httpCheck(build,files);
      if(JSON.stringify(before)!==JSON.stringify(sourceState(root)))throw new Error('Source changed during verification');
      checks.push({name:'local-http',status:'PASS',exitCode:0});
    } catch(error) {
      const name=checks.some(c=>c.name==='package-scan')?'local-http':'package-scan';
      checks.push({name,status:'FAIL',exitCode:1,reason:error.message});failed=true;
    }
  }
  const manifest=makeManifest({source:before,environment,files,checks,httpResults});
  writeJson(path.join(out,'manifest.json'),manifest);
  console.log(JSON.stringify({output:path.relative(root,out),technicalValidation:manifest.technicalValidation,
    manualGameSmoke:manifest.manualGameSmoke,releaseApproval:manifest.releaseApproval,checks:manifest.checks},null,2));
  if(failed)process.exitCode=1;
}
async function main() {
  if(command==='validate')return validate();
  if(command==='manifest'&&args.length===2) {
    const manifest=makeManifest({source:sourceState(root),files:inventory(args[0])});
    writeJson(privateOutput(args[1]),manifest);
    console.log('Manifest created: technicalValidation=NOT_RUN, releaseApproval=NOT_REVIEWED');return;
  }
  if(command==='check'&&(args.length===2||(args.length===3&&args[2]==='--hash-only'))) {
    console.log(JSON.stringify(verifyManifest(args[0],readJson(args[1]),{requireValidated:args[2]!=='--hash-only'}),null,2));return;
  }
  if(command==='http'&&args.length===2) {
    const report=await httpCheck(args[0]);writeJson(privateOutput(args[1]),report);console.log('Loopback HTTP/hash checks PASS; manual gameplay NOT_RUN');return;
  }
  if(command==='rollback'&&args.length===5) {
    const report=await rollbackCheck(args[0],readJson(args[1]),args[2],readJson(args[3]),privateOutput(args[4]));
    console.log(JSON.stringify({fileSelection:report.fileSelection,identicalArtifacts:report.identicalArtifacts,externalPlatformRollback:report.externalPlatformRollback}));return;
  }
  if(command==='diagnostics'&&args.length===1) {
    const report=['ASSET_404','SCRIPT_ERROR','WEBGL_UNAVAILABLE','AUDIO_SUSPENDED','UNKNOWN'].map(code=>diagnoseMock({code}));
    writeJson(privateOutput(args[0]),report);console.log('Mock-only diagnostic routing PASS; no collection or network');return;
  }
  if(command==='assets'&&args.length===1) {
    const names=git(root,['ls-files','-z']).split('\0').filter(file=>/^(src\/assets\/|public\/|licenses\/)|\.(svg|png|jpe?g|webp|gif|ico|woff2?|ttf|mp3|ogg|wav)$/i.test(file)).sort();
    const assets=names.map(file=>({path:file,sha256:sha256(fs.readFileSync(path.join(root,file))),
      rights:file.startsWith('licenses/')?'SEE_TRACKED_LICENSE_TEXT':file.startsWith('qa/')?'QA_CAPTURE_PUBLICATION_PERMISSION_UNCONFIRMED':file.includes('keyart')?'INTERNAL_CONCEPT_APPROVAL_PENDING':
        file.endsWith('.svg')?'TEMPORARY_SELF_DRAWN_PUBLICATION_PERMISSION_UNCONFIRMED':'SEE_PROVENANCE_DOCS_NO_PUBLICATION_APPROVAL',
      evidence:file.startsWith('licenses/')?file:file.startsWith('src/assets/presentation/')?'src/assets/presentation/ASSET_NOTES.md':
        file.startsWith('src/assets/second-pass/')?'src/assets/second-pass/ASSET_NOTES.md':'docs/ASSETS.md'}));
    const lock=readJson(path.join(root,'package-lock.json'));
    const runtimePackages=['phaser','vue','eventemitter3'].map(name=>({name,version:lock.packages['node_modules/'+name]?.version,
      licenseReported:readJson(path.join(root,'node_modules',name,'package.json')).license,evidence:'package-lock.json + installed package metadata; licenses/'}));
    writeJson(privateOutput(args[0]),{commit:git(root,['rev-parse','HEAD']),assets,runtimePackages,ipApproval:'UNCONFIRMED',publicationPermission:'UNCONFIRMED'});
    console.log('Tracked inventory written: '+assets.length+' files; IP/publication approval UNCONFIRMED');return;
  }
  if(command==='serve'&&args.length===2) {
    const manifest=readJson(args[1]);
    verifyManifest(args[0],manifest);
    return withServer(args[0],async url=>{
      console.log('Own temporary loopback server: '+url+' (Ctrl+C to stop; manual smoke checklist in docs/RELEASE-READINESS.md)');
      await new Promise(resolve=>process.once('SIGINT',resolve));
    },manifest.files);
  }
  throw new Error('See docs/RELEASE-READINESS.md for command usage');
}
main().catch(error=>{console.error('Release tool failed: '+error.message);process.exitCode=1;});
