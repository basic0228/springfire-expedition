import fs from 'node:fs';
import assert from 'node:assert/strict';
const out='qa/second-pass/server-recovery';
fs.mkdirSync(out,{recursive:true});
const files=['/','/assets/index-BarXT1Rs.js',...fs.readdirSync('dist/assets').filter(f=>f.endsWith('.svg')).map(f=>'/assets/'+f)];
const rows=[];
const started=Date.now();
for(let cycle=0;cycle<60;cycle++){
 for(const file of cycle===0||cycle%6===0?files:['/']){
  try{const r=await fetch('http://127.0.0.1:4173'+file,{signal:AbortSignal.timeout(5000)});const data=await r.arrayBuffer();rows.push({utc:new Date().toISOString(),cycle,file,status:r.status,bytes:data.byteLength});}
  catch(e){rows.push({utc:new Date().toISOString(),cycle,file,error:String(e)});}
 }
 fs.writeFileSync(out+'/health.json',JSON.stringify({started:new Date(started).toISOString(),wallSeconds:(Date.now()-started)/1000,rows},null,2));
 if(cycle>=24&&fs.existsSync(out+'/edge-retry/browser-results.json'))break;
 await new Promise(resolve=>setTimeout(resolve,5000));
}
assert.ok(rows.every(r=>r.status===200),'Every server/asset probe must be HTTP 200');
console.log(JSON.stringify({checks:rows.length,failures:rows.filter(r=>r.status!==200),seconds:(Date.now()-started)/1000}));
