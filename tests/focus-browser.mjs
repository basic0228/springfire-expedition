import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const base=process.env.QA_URL||'http://127.0.0.1:4174';
const channel=process.env.QA_BROWSER||'chrome';
const browser=await chromium.launch({channel,headless:true});
const context=await browser.newContext({viewport:{width:1440,height:1000}});
const page=await context.newPage();const errors=[],events=[];
page.on('pageerror',e=>errors.push(String(e)));
await page.exposeFunction('recordFocus',e=>events.push(e));
await page.addInitScript(()=>{
 for(const kind of ['blur','focus','pagehide'])window.addEventListener(kind,e=>window.recordFocus({kind,trusted:e.isTrusted,hidden:document.hidden}));
 document.addEventListener('visibilitychange',e=>window.recordFocus({kind:'visibilitychange',trusted:e.isTrusted,hidden:document.hidden}));
});
await page.goto(base);await page.waitForFunction(()=>window.__DEMO_STATE__?.activeFocusGuards===1);
await page.getByRole('button',{name:'결계에 들어가기 →'}).click();await page.getByRole('button',{name:'준비됐어요 · 출격'}).click();
await page.keyboard.down('d');await page.waitForTimeout(100);
const other=await context.newPage();await other.goto('about:blank');await other.bringToFront();await page.waitForTimeout(500);
const switched=await page.evaluate(()=>({state:window.__DEMO_STATE__,hidden:document.hidden}));
const realTransition=events.some(e=>e.trusted&&(e.kind==='blur'||e.kind==='visibilitychange'&&e.hidden));
if(realTransition){assert.equal(switched.state.paused,true);}
await page.bringToFront();await page.keyboard.up('d');
if(!realTransition)await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
await page.waitForFunction(()=>window.__DEMO_STATE__.paused);
const before=await page.evaluate(()=>window.__DEMO_STATE__);await page.waitForTimeout(350);const after=await page.evaluate(()=>window.__DEMO_STATE__);
assert.equal(before.elapsed,after.elapsed);assert.equal(before.x,after.x);
await page.getByRole('button',{name:'계속하기',exact:true}).last().click();const resumed=await page.evaluate(()=>window.__DEMO_STATE__);
await page.waitForTimeout(200);const stayed=await page.evaluate(()=>window.__DEMO_STATE__);assert.equal(resumed.x,stayed.x);
await other.close();
await page.goto(base+'/tests/fixtures/lifecycle.html');
const cycles=[];
for(let i=0;i<10;i++){
 await page.locator('#mount').click();await page.waitForFunction(()=>window.__QA_LIFECYCLE__?.canvases===1&&window.__QA_LIFECYCLE__.focusGuards===1);
 await page.getByRole('button',{name:'결계에 들어가기 →'}).click();await page.getByRole('button',{name:'준비됐어요 · 출격'}).click();
 await page.locator('#unmount').click();
 await page.waitForFunction(()=>window.__QA_LIFECYCLE__.canvases===0&&window.__QA_LIFECYCLE__.scenes===0&&window.__QA_LIFECYCLE__.focusGuards===0&&window.__QA_LIFECYCLE__.audioOpened===window.__QA_LIFECYCLE__.audioClosed);
 cycles.push(await page.evaluate(()=>window.__QA_LIFECYCLE__));
}
fs.mkdirSync('qa/second-pass',{recursive:true});
const report={browser:browser.version(),channel,events,realBrowserTabTransition:realTransition,osMinimize:'NOT RUN: no native OS control; headless browser only',syntheticFallbackUsed:!realTransition,clockFrozen:true,inputReleased:true,cycles,errors};
fs.writeFileSync('qa/second-pass/focus-'+channel+'.json',JSON.stringify(report,null,2));
await browser.close();assert.deepEqual(errors,[]);console.log(JSON.stringify(report));

