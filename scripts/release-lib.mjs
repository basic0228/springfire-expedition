import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import http from 'node:http';
import os from 'node:os';
import {spawnSync} from 'node:child_process';

export const REQUIRED = ['lockfile-install', 'typecheck', 'unit', 'production-build', 'package-scan', 'local-http'];
export const sha256 = data => crypto.createHash('sha256').update(data).digest('hex');
export function readJson(file) {
  const data=fs.readFileSync(file,'utf8');
  try { return JSON.parse(data); } catch { throw new Error('Invalid JSON (contents redacted)'); }
}
export function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), {recursive:true});
  fs.writeFileSync(file, JSON.stringify(data, null, 2)+'\n', {flag:'wx'});
}
export function git(cwd, args) {
  const r = spawnSync('git', args, {cwd, encoding:'utf8', windowsHide:true});
  if (r.status !== 0) throw new Error('git metadata unavailable');
  return r.stdout.trimEnd();
}
export function sourceState(cwd) {
  const names = git(cwd, ['ls-files', '-z', '--cached', '--others', '--exclude-standard']).split('\0').filter(Boolean).sort();
  const contents = names.map(name => {
    const file = path.join(cwd, name);
    const st = fs.existsSync(file) ? fs.lstatSync(file) : null;
    if (st?.isSymbolicLink()) throw new Error('Source symlink is unsupported');
    return [name, st?.isFile() ? sha256(fs.readFileSync(file)) : 'MISSING'];
  });
  const status = git(cwd, ['status', '--porcelain=v1', '--untracked-files=all']);
  return {commit:git(cwd, ['rev-parse','HEAD']), branch:git(cwd, ['branch','--show-current']),
    dirty:status.length>0, changedPaths:status ? status.split('\n').map(s=>s.slice(3)) : [],
    worktreeSha256:sha256(JSON.stringify(contents)), lockfileSha256:sha256(fs.readFileSync(path.join(cwd,'package-lock.json')))};
}
export function runtime(npmVersion='NOT_RUN') {
  return {node:process.version, npm:npmVersion, platform:process.platform, arch:process.arch, osRelease:os.release()};
}
export function runQuietChild(executable,args,{cwd,env=process.env,timeoutMs=600000,maxOutputBytes=262144,versionProbe=false}={}) {
  // Bounded transient buffers are discarded. Never return, print or persist child text.
  const r=spawnSync(executable,args,{cwd,env,stdio:['ignore','pipe','pipe'],encoding:'utf8',
    timeout:timeoutMs,maxBuffer:maxOutputBytes,killSignal:'SIGTERM',windowsHide:true});
  const outcome=r.error?.code==='ENOBUFS'?'OUTPUT_LIMIT':r.error?.code==='ETIMEDOUT'?'TIMEOUT':
    r.error?'START_FAILED':r.signal?'TERMINATED':r.status===0?'COMPLETED':'NONZERO_EXIT';
  const exitCode=outcome==='COMPLETED'?0:Number.isInteger(r.status)&&r.status!==0?r.status:1;
  const summaries={COMPLETED:'Child completed; output discarded',NONZERO_EXIT:'Child failed; output discarded',
    OUTPUT_LIMIT:'Child output limit exceeded; child terminated',TIMEOUT:'Child time limit exceeded; child terminated',
    START_FAILED:'Child could not start',TERMINATED:'Child terminated before completion'};
  // npm version is a typed value, not arbitrary probe output. stderr is always discarded.
  const npmVersion=versionProbe&&exitCode===0&&/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(r.stdout?.trim()||'')?r.stdout.trim():'UNKNOWN';
  return {exitCode,outcome,summary:summaries[outcome],...(versionProbe?{npmVersion}:{}),outputPolicy:'DISCARDED'};
}
const forbidden = /^(?:\.env.*|\.git|node_modules|\.npmrc|\.netrc|\.aws|\.ssh|credentials(?:\..*)?|id_rsa|id_ed25519)$/i;
const allowedExtensions = new Set(['.html','.js','.css','.svg','.png','.jpg','.jpeg','.webp','.gif','.ico','.woff','.woff2','.ttf','.json','.txt']);
// Heuristics supplement a strict file allowlist; findings never contain matched values.
const secretRules = [
  ['private-key', /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/],
  ['provider-token', /(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{16}|sk-(?:proj-)?[A-Za-z0-9_-]{24,})/],
  ['credential-assignment', /["']?(?:api[_-]?key|client[_-]?secret|access[_-]?token|password|secret[_-]?key)["']?\s*[:=]\s*["'][^"'\r\n]{8,}["']/i],
  ['credential-url', /https?:\/\/[^\s/:]+:[^\s/@]+@/i],
];
export function inventory(root) {
  root=path.resolve(root);
  if(forbidden.test(path.basename(root))) throw new Error('Forbidden package root');
  if (!fs.lstatSync(root).isDirectory() || fs.lstatSync(root).isSymbolicLink()) throw new Error('Build root must be a real directory');
  const entries=[];
  function walk(dir, prefix='') {
    for (const name of fs.readdirSync(dir).sort()) {
      const rel=prefix+name, file=path.join(dir,name), st=fs.lstatSync(file);
      if (forbidden.test(name)) throw new Error('Forbidden package path (value redacted)');
      if (st.isSymbolicLink()) throw new Error('Symlink in package');
      if (st.isDirectory()) { walk(file,rel+'/'); continue; }
      if (!st.isFile() || !allowedExtensions.has(path.extname(name).toLowerCase())) throw new Error('Unsupported package file');
      const bytes=fs.readFileSync(file);
      for (const [rule,pattern] of secretRules) if (pattern.test(bytes.toString('utf8'))) throw new Error('Secret scan blocked package: '+rule+' (value redacted)');
      entries.push({path:rel,bytes:bytes.length,sha256:sha256(bytes)});
    }
  }
  walk(root);
  if (!entries.some(e=>e.path==='index.html')) throw new Error('Missing index.html');
  return entries;
}
export function makeManifest({source,environment=runtime(),files=[],checks=[],httpResults=null}) {
  const complete=REQUIRED.every(name=>checks.filter(c=>c.name===name).length===1&&checks.some(c=>c.name===name&&c.status==='PASS'&&c.exitCode===0));
  return {schemaVersion:1, createdAt:new Date().toISOString(), source, environment,
    technicalValidation:complete ? 'PASS' : checks.some(c=>c.status==='FAIL') ? 'FAIL' : 'NOT_RUN',
    releaseApproval:'NOT_REVIEWED', manualGameSmoke:'NOT_RUN', externalDeployment:'NOT_RUN',
    publicLaunchReady:false, launchDecision:'NOT_REVIEWED',
    approvals:{humanDeviceQa:'UNCONFIRMED',ipLegal:'UNCONFIRMED',assetPublication:'UNCONFIRMED',hostingAcceptance:'UNCONFIRMED',operations:'UNCONFIRMED'},
    checks:REQUIRED.map(name=>checks.find(c=>c.name===name)||{name,status:'NOT_RUN',exitCode:null}),
    files, artifactSetSha256:sha256(JSON.stringify(files)), httpResults,
    limitations:['Local self-attestation; no cryptographic signer or independent CI verification.',
      'HTTP checks do not run JavaScript or verify gameplay.', 'IP and asset publication approval not established.']};
}
export function verifyManifest(root, manifest, {requireValidated=true}={}) {
  if (manifest.schemaVersion!==1 || !/^[a-f0-9]{40}$/.test(manifest.source?.commit||'') ||
      typeof manifest.source?.dirty!=='boolean' || !/^[a-f0-9]{64}$/.test(manifest.source?.lockfileSha256||'')) throw new Error('Invalid manifest metadata');
  if(manifest.publicLaunchReady!==false||manifest.launchDecision!=='NOT_REVIEWED'||manifest.releaseApproval!=='NOT_REVIEWED'||
    manifest.manualGameSmoke!=='NOT_RUN'||manifest.externalDeployment!=='NOT_RUN'||
    ['humanDeviceQa','ipLegal','assetPublication','hostingAcceptance','operations'].some(k=>manifest.approvals?.[k]!=='UNCONFIRMED')) {
    throw new Error('Local technical evidence cannot assert launch approval');
  }
  const files=inventory(root);
  if (JSON.stringify(files)!==JSON.stringify(manifest.files)||sha256(JSON.stringify(files))!==manifest.artifactSetSha256) throw new Error('Artifact hash/file-set mismatch');
  const complete=REQUIRED.every(name=>manifest.checks?.filter(c=>c.name===name).length===1&&
    manifest.checks.find(c=>c.name===name).status==='PASS'&&manifest.checks.find(c=>c.name===name).exitCode===0);
  if (manifest.technicalValidation==='PASS'&&!complete) throw new Error('Invalid PASS: required gates did not pass');
  if (requireValidated&&(!complete||manifest.technicalValidation!=='PASS')) throw new Error('Build was not fully validated');
  return {artifactIntegrity:'PASS',technicalValidation:manifest.technicalValidation,fileCount:files.length,artifactSetSha256:manifest.artifactSetSha256};
}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.json':'application/json'};
export async function withServer(root, fn, expectedFiles=inventory(root),options={}) {
  const actual=inventory(root);
  if(JSON.stringify(actual)!==JSON.stringify(expectedFiles))throw new Error('HTTP snapshot does not match expected file set');
  root=fs.realpathSync(root);
  // Copy entries so callers cannot expand the allowlist while the server is running.
  const allowed=new Map(expectedFiles.map(f=>[f.path,{...f}]));
  if(allowed.size!==expectedFiles.length)throw new Error('Duplicate HTTP snapshot path');
  async function checkPath(file,relative) {
    let part=root;
    for(const segment of ['',...relative.split('/')]) {
      if(segment)part=path.join(part,segment);
      if((await fs.promises.lstat(part)).isSymbolicLink())throw Object.assign(new Error('Snapshot path denied'),{code:'SNAPSHOT_PATH'});
    }
    const real=await fs.promises.realpath(file);
    if(!real.startsWith(root+path.sep))throw Object.assign(new Error('Snapshot path denied'),{code:'SNAPSHOT_PATH'});
  }
  const server=http.createServer(async (req,res)=>{
    const reject=(status,message)=>res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}).end(message);
    if(!['GET','HEAD'].includes(req.method)){reject(405,'Method not allowed');return;}
    let pathname;
    try { pathname=decodeURIComponent(req.url.split(/[?#]/,1)[0]); } catch { reject(400,'Invalid path');return; }
    if(!pathname.startsWith('/')||pathname.includes('\0')){reject(400,'Invalid path');return;}
    const relative=pathname==='/'?'index.html':pathname.slice(1);
    if(pathname.includes('\\')||pathname.includes(':')||relative.split('/').some(s=>!s||s.startsWith('.'))) {
      reject(403,'Snapshot path denied');return;
    }
    const entry=allowed.get(relative);
    if(!entry){reject(404,'Not found');return;}
    const file=path.join(root,...relative.split('/'));
    let handle;
    try {
      await checkPath(file,relative);
      handle=await fs.promises.open(file,'r');
      const stat=await handle.stat();
      if(!stat.isFile()||stat.size!==entry.bytes)throw new Error('Snapshot integrity failure');
      // Read at most the expected size plus one byte; growth cannot allocate an unbounded response.
      const buffer=Buffer.alloc(entry.bytes+1);let length=0;
      while(length<buffer.length) {
        const {bytesRead}=await handle.read(buffer,length,buffer.length-length,null);
        if(!bytesRead)break;
        length+=bytesRead;
      }
      const data=buffer.subarray(0,length);
      if(length!==entry.bytes||sha256(data)!==entry.sha256)throw new Error('Snapshot integrity failure');
      await checkPath(file,relative);
      // This is the exact checked buffer, never a second read after verification.
      res.writeHead(200,{'Content-Type':mime[path.extname(relative)]||'application/octet-stream',
        'Content-Length':data.length,'Cache-Control':'no-store'}).end(req.method==='HEAD'?undefined:data);
    } catch(error) {
      const status=['ENOENT','ENOTDIR'].includes(error.code)?404:error.code==='SNAPSHOT_PATH'?403:409;
      reject(status,status===404?'Not found':status===403?'Snapshot path denied':'Snapshot integrity failure');
    } finally { if(handle)await handle.close(); }
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(options.port??0,'127.0.0.1',resolve);});
  try { return await fn('http://127.0.0.1:'+server.address().port); }
  finally { server.closeAllConnections(); await new Promise(resolve=>server.close(resolve)); }
}
export async function httpCheck(root,expectedFiles=inventory(root)) {
  const files=expectedFiles.map(f=>({...f}));
  return withServer(root,async base=>{
    const results=[];
    for (const entry of files) {
      const url='/'+entry.path.split('/').map(encodeURIComponent).join('/');
      const response=await fetch(base+url,{signal:AbortSignal.timeout(10000)});
      const bytes=Buffer.from(await response.arrayBuffer());
      const pass=response.status===200&&sha256(bytes)===entry.sha256;
      results.push({path:entry.path,expected:200,status:response.status,hashMatches:pass});
      if (!pass) throw new Error('Local HTTP asset/hash check failed');
    }
    const home=await fetch(base+'/',{signal:AbortSignal.timeout(10000)});
    const homeHash=sha256(Buffer.from(await home.arrayBuffer()));
    if(home.status!==200||homeHash!==files.find(f=>f.path==='index.html').sha256) throw new Error('Local HTTP root failed');
    const missing='/__release_missing_'+crypto.randomUUID()+'.svg';
    const response=await fetch(base+missing,{signal:AbortSignal.timeout(10000)});
    await response.arrayBuffer();
    if(response.status!==404) throw new Error('Missing asset must return 404, not SPA fallback');
    results.push({path:'/',expected:200,status:home.status,hashMatches:true},{path:missing,expected:404,status:response.status});
    return {scope:'temporary loopback server; no JavaScript/game execution',results};
  },files);
}
export function diagnoseMock(event) {
  // Intentionally no arbitrary message, stack, URL query, user identifier or event payload.
  const allowed=new Set(['ASSET_404','SCRIPT_ERROR','WEBGL_UNAVAILABLE','AUDIO_SUSPENDED']);
  const code=allowed.has(event.code)?event.code:'UNKNOWN';
  return {mode:'MOCK_ONLY',code,
    action:({ASSET_404:'Check artifact hash and static base path',SCRIPT_ERROR:'Record build commit and reproduce locally',
      WEBGL_UNAVAILABLE:'Check supported browser/GPU locally',AUDIO_SUSPENDED:'Use an explicit user gesture'})[code]||'Review locally',
    collected:false,transmitted:false};
}
export async function rollbackCheck(currentRoot,currentManifest,stableRoot,stableManifest,output) {
  const current=fs.realpathSync(currentRoot),stable=fs.realpathSync(stableRoot);
  if(current===stable||current.startsWith(stable+path.sep)||stable.startsWith(current+path.sep)) throw new Error('Rollback requires two separate build directories');
  const currentResult=verifyManifest(current,currentManifest);
  const stableResult=verifyManifest(stable,stableManifest);
  const report={createdAt:new Date().toISOString(),selected:'previous-stable-local-candidate',
    current:{commit:currentManifest.source.commit,...currentResult},stable:{commit:stableManifest.source.commit,...stableResult},
    identicalArtifacts:currentManifest.artifactSetSha256===stableManifest.artifactSetSha256,
    fileSelection:'PASS',localHttp:await httpCheck(stable,stableManifest.files),manualGameSmoke:'NOT_RUN',externalPlatformRollback:'NOT_RUN',
    limitation:'Read-only selection rehearsal. Stability is an operator designation; no live pointer or external platform was changed.'};
  writeJson(output,report);
  return report;
}
