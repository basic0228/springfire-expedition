import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const OUT=process.env.QA_OUT||'qa/review-clarity/lifetime';fs.mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome',headless:true,args:['--mute-audio']});
const cycles=[],errors=[];
try{
 const page=await browser.newPage({viewport:{width:1366,height:900}});page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:4178/tests/fixtures/lifecycle.html');
 for(let i=0;i<10;i++){
  await page.locator('#mount').click();await page.waitForFunction(()=>window.__QA_LIFECYCLE__?.canvases===1&&window.__QA_LIFECYCLE__.focusGuards===1);
  await page.locator('header button').nth(1).click();await page.locator('.title-dialog .primary').click();await page.locator('.guide-dialog .primary').click();await page.waitForFunction(()=>window.__DEMO_STATE__.hookPresentation.screen==='intro');
  if(i%2===0)await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await page.locator('#unmount').click();
  await page.waitForFunction(()=>window.__QA_LIFECYCLE__.canvases===0&&window.__QA_LIFECYCLE__.scenes===0&&window.__QA_LIFECYCLE__.focusGuards===0&&window.__QA_LIFECYCLE__.audioOpened===window.__QA_LIFECYCLE__.audioClosed);
  if(i===0)await page.waitForTimeout(2200);
  cycles.push(await page.evaluate(()=>({...window.__QA_LIFECYCLE__,getterRemoved:!('__DEMO_STATE__' in window)})));
  assert.equal(cycles.at(-1).getterRemoved,true);
 }
 const result={utc:new Date().toISOString(),browser:browser.version(),muted:true,cycles,errors,scope:'Intro playing/paused unmount10 cycles. Synthetic blur only; native OS focus not tested'};fs.writeFileSync(OUT+'/results-'+(process.env.QA_BROWSER||'chrome')+'.json',JSON.stringify(result,null,2));assert.deepEqual(errors,[]);console.log(JSON.stringify({cycles:cycles.length,final:cycles.at(-1),errors}));
}finally{await browser.close();}
