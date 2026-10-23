import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const tokenCodes=[[99,104,105,105,107,97,119,97],[104,97,99,104,105,119,97,114,101],[117,115,97,103,105],[109,97,103,105,99,97,108],[109,97,103,105,99,97,114,117],[109,97,106,105,107,97,114,117],[52824,51060,52852,50752],[54616,52824,50752,47112],[50864,49324,44592],[47560,51648,52852,47336],[12385,12356,12363,12431],[12495,12481,12527,12524],[12358,12373,12366],[12414,12376,12363,12427],[12510,12472,12459,12523]];
const retiredDigests=["0ad262cde938c94e04beeef1c26d095e5df9c2ef5ee270bc00708c2e6458a811","b6fb6a115f4754a63e0bfab7a9e95f65e48e5a3b4281671fa98802c4bd8b128d","ac3e7323405d2ca5b36bebdd0a1194dfe663e9f1069b903dabfab74d1e3f3d62","3b4a563b62e9fff16af799a73a0bf14e2dbe17e0e27d77e2e843359008c5c2a4","362cc936311c3b1541c9bb6c6b5e708a0260d9e8e0857c052a923f199fe5621c","727b17a7b3e02fdcb297219659bfbf683e42cf75349d6abc703eb202d8101e1f","c3e1d6416ab1a09dd56fb22501a01ba5b3b17d00a7c0352cfb31084637765f23","5593741dc9a6156924fff4f16b197578524e711eea92318a0a71c95eeaaca5af","262b9be899597f1e5b02816b0518fd9266e2a9e404fff42206fbc6f60695e540","b7fc2cd14ef243e2efe5c5efff0be27cb14cddb2d0d8a69b552bb5e06fc3bbdc","16397c1dd927c2a484a52e1c96a17ab7c4478ee1819334810646259062c3df2e","a5969eb241753080c861a3bf985fc115f268a49b8b09dbb7a4154afce71368e5"];
const tokens=tokenCodes.map(c=>String.fromCodePoint(...c).normalize('NFKC').toLowerCase());
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
export function legacyTextFindings(input){
 const variants=[input,input.replace(/\\u([0-9a-f]{4})/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(?:x([0-9a-f]+)|(\d+));/gi,(_,h,d)=>String.fromCodePoint(parseInt(h||d,h?16:10)))];
 for(const match of input.matchAll(/data:([^,\s]+),([^\s"'<>]+)/g)){
  try{const bytes=match[1].includes(';base64')?Buffer.from(match[2],'base64'):Buffer.from(decodeURIComponent(match[2]));
   if(retiredDigests.includes(digest(bytes)))variants.push(tokens[0]);else variants.push(bytes.toString('utf8'));}catch{}
 }
 try{variants.push(decodeURIComponent(input));}catch{}
 return tokens.flatMap((token,index)=>variants.some(s=>s.normalize('NFKC').toLowerCase().includes(token))?[index]:[]);
}
export function auditFiles(files,root=process.cwd()){
 const findings=[];let embeddedDataChecked=0;
 for(const file of files){
  const full=path.resolve(root,file);if(!fs.existsSync(full)||!fs.lstatSync(full).isFile())continue;
  const bytes=fs.readFileSync(full),relative=path.relative(root,full).replaceAll('\\','/'),nameFindings=legacyTextFindings(relative);
  const label=nameFindings.length?'retired-name-'+digest(Buffer.from(relative)).slice(0,12):relative;
  if(nameFindings.length)findings.push({file:label,rule:'retired-filename'});
  if(retiredDigests.includes(digest(bytes)))findings.push({file:label,rule:'retired-asset-bytes'});
  const text=bytes.toString('utf8');embeddedDataChecked+=(text.match(/data:/g)||[]).length;
  if(legacyTextFindings(text).length)findings.push({file:label,rule:'retired-text-or-embedded-data'});
  if(/\.(map|mp3|wav|ogg|mp4)$/i.test(relative))findings.push({file:label,rule:'unexpected-map-or-recorded-media'});
 }
 return {status:findings.length?'FAIL':'PASS',fileCount:files.length,embeddedDataChecked,retiredAssetDigestsChecked:retiredDigests.length,
  findings,scope:'Active source or selected package only; historical Git objects and dependency caches are excluded. Fresh application/browser caches are checked separately.'};
}
export function collect(root){
 const files=[];function walk(dir){for(const name of fs.readdirSync(dir)){const full=path.join(dir,name),st=fs.lstatSync(full);
  if(st.isSymbolicLink())throw new Error('Audit refuses linked paths');if(st.isDirectory())walk(full);else files.push(path.relative(root,full));}}
 walk(root);return files;
}
export function auditSource(root=process.cwd()){
 const r=spawnSync('git',['ls-files','-z','--cached','--others','--exclude-standard'],{cwd:root,encoding:'utf8',windowsHide:true});
 if(r.status!==0)throw new Error('Source inventory unavailable');return auditFiles([...new Set(r.stdout.split('\0').filter(Boolean))],root);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const root=process.argv[2]?path.resolve(process.argv[2]):null,result=root?auditFiles(collect(root),root):auditSource();
 console.log(JSON.stringify(result,null,2));if(result.status!=='PASS')process.exitCode=1;
}
