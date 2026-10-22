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
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.json':'application/json'};
export async function withServer(root, fn) {
  root=path.resolve(root);
  inventory(root);
  const server=http.createServer((req,res)=>{
    let pathname;
    try { pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname); } catch { res.writeHead(400).end(); return; }
    const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
    if (!file.startsWith(root+path.sep)) { res.writeHead(403).end(); return; }
    fs.readFile(file,(err,data)=>{
      if (err) { res.writeHead(404,{'Cache-Control':'no-store'}).end('Not found'); return; }
      res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(data);
    });
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  try { return await fn('http://127.0.0.1:'+server.address().port); }
  finally { server.closeAllConnections(); await new Promise(resolve=>server.close(resolve)); }
}
export async function httpCheck(root) {
  const files=inventory(root);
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
  });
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
    fileSelection:'PASS',localHttp:await httpCheck(stable),manualGameSmoke:'NOT_RUN',externalPlatformRollback:'NOT_RUN',
    limitation:'Read-only selection rehearsal. Stability is an operator designation; no live pointer or external platform was changed.'};
  writeJson(output,report);
  return report;
}
