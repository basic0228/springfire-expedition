import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const OUT=process.env.QA_OUT||'qa/hook-pass/ui';fs.mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome',headless:true,args:['--mute-audio']});
const errors=[],http=[],checks={},screens=[];
let context;
async function capture(page,name){const file=OUT+'/'+name+'.png';await page.screenshot({path:file,fullPage:true});screens.push(file);}
try{
 context=await browser.newContext({viewport:{width:1366,height:900}});const page=await context.newPage();
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',r=>{if(r.status()>=400)http.push({url:r.url(),status:r.status()});});
 const read=()=>page.evaluate(()=>window.__DEMO_STATE__);
 const load=async()=>{await page.goto(process.env.QA_URL||'http://127.0.0.1:4175/');await page.waitForFunction(()=>window.__DEMO_STATE__?.presentation.loaded.length===11);await page.locator('header button').nth(1).click();};
 await load();
 const crops=[];
 for(const size of [{width:1920,height:1080},{width:1366,height:900},{width:1024,height:768}]){
  await page.setViewportSize(size);await page.waitForTimeout(100);
  const crop=await page.locator('.key-art').evaluate(img=>{const r=img.getBoundingClientRect(),n={w:img.naturalWidth,h:img.naturalHeight},scale=Math.max(r.width/n.w,r.height/n.h),visibleW=r.width/scale,visibleH=r.height/scale;const art={x:(n.w-visibleW)/2,y:(n.h-visibleH)/2,width:visibleW,height:visibleH};const a=document.querySelector('.arena-wrap').getBoundingClientRect(),d=document.querySelector('.keyart-dialog').getBoundingClientRect();return {natural:n,visible:art,critical:{x:n.w*.20,y:n.h*.15,right:n.w*.80,bottom:n.h*.77},dialogFits:d.left>=a.left&&d.right<=a.right&&d.top>=a.top&&d.bottom<=a.bottom};});
  assert.equal(crop.natural.w,1672);assert.equal(crop.natural.h,941);assert.ok(crop.visible.x<=crop.critical.x&&crop.visible.x+crop.visible.width>=crop.critical.right);assert.ok(crop.visible.y<=crop.critical.y&&crop.visible.y+crop.visible.height>=crop.critical.bottom);assert.equal(crop.dialogFits,true);crops.push({viewport:size,...crop});await capture(page,'title-'+size.width);
 }
 checks.titleCrops=crops;await page.setViewportSize({width:1366,height:900});
 await page.locator('.title-dialog .primary').click();await page.locator('.guide-dialog .primary').click();
 await page.waitForFunction(()=>window.__DEMO_STATE__.hookPresentation.screen==='intro');
 const before=await read();await page.waitForTimeout(350);let s=await read();assert.equal(s.elapsed,0);assert.equal(s.enemies.length,0);assert.equal(s.runId,0);await capture(page,'intro');
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.waitForFunction(()=>window.__DEMO_STATE__.hookPresentation.mode==='intro-paused');
 const frozen=await read();await page.waitForTimeout(2100);s=await read();assert.equal(s.elapsed,0);assert.equal(s.enemies.length,0);assert.equal(s.hookPresentation.introElapsed,frozen.hookPresentation.introElapsed);await capture(page,'intro-suspended');checks.syntheticBlur={clockFrozen:true,battleNotStarted:true,nativeOS:'NOT RUN; synthetic blur only'};
 await page.getByRole('button',{name:'연출 계속하기',exact:true}).click();await page.waitForTimeout(100);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await page.waitForFunction(()=>window.__DEMO_STATE__.lastSuspendReason==='document-hidden');
 const hidden=await read();await page.waitForTimeout(350);assert.equal((await read()).hookPresentation.introElapsed,hidden.hookPresentation.introElapsed);
 await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});await page.waitForTimeout(200);assert.equal((await read()).hookPresentation.mode,'intro-paused');assert.equal((await read()).elapsed,0);await capture(page,'intro-visibility-paused');checks.syntheticVisibility={clockFrozen:true,visibleDoesNotAutoResume:true,nativeOS:'NOT RUN; synthetic document.hidden override/event'};
 // Presses made before the run may not become actions after skip.
 for(const key of ['w','j','k','Space'])await page.keyboard.down(key);
 await page.keyboard.press('Enter');await page.waitForFunction(()=>window.__DEMO_STATE__.phase==='battle');
 const nextFrame=await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve({phase:window.__DEMO_STATE__.phase,runId:window.__DEMO_STATE__.runId}))));assert.equal(nextFrame.phase,'battle');assert.equal(nextFrame.runId,1);checks.skipNextFrame=nextFrame;
 const entered=await read();await page.waitForTimeout(250);s=await read();assert.equal(s.runId,1);assert.equal(s.x,480);assert.equal(s.y,400);assert.equal(s.attacks,0);assert.equal(s.dodges,0);assert.equal(s.skills,0);assert.equal(s.hookPresentation.cutinRemaining,0);
 for(const key of ['w','j','k','Space'])await page.keyboard.up(key);
 await page.keyboard.press('Enter');await page.waitForTimeout(60);assert.equal((await read()).runId,1);
 await page.keyboard.down('d');await page.waitForTimeout(250);await page.keyboard.up('d');assert.ok((await read()).x>480);
 await page.keyboard.press('j');await page.waitForFunction(()=>window.__DEMO_STATE__.attacks>0);await page.keyboard.press('Space');await page.waitForFunction(()=>window.__DEMO_STATE__.dodges>0);await page.keyboard.press('k');assert.equal((await read()).skills,0);assert.equal((await read()).hookPresentation.cutinRemaining,0);
 checks.skip={before,entered,afterHeld:s,beginOnce:true,heldInputSuppressed:true,freshInputWorks:true,rejectedKNoCutin:true};await capture(page,'battle-after-skip');
 const slotLayouts=[];for(const viewport of [{width:1366,height:900},{width:1024,height:768}]){await page.setViewportSize(viewport);const box=await page.locator('.support-slot').evaluate(e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:innerWidth,height:innerHeight};});assert.ok(box.top>=0&&box.bottom<=box.height&&box.left>=0&&box.right<=box.width);slotLayouts.push({viewport,...box});}checks.reservedSlotInsideViewport=slotLayouts;
 await page.waitForFunction(()=>window.__DEMO_STATE__.phase==='defeat',null,{timeout:45000});await capture(page,'defeat');
 await page.locator('.result-overlay .primary').click();await page.waitForFunction(()=>window.__DEMO_STATE__.phase==='battle');s=await read();assert.equal(s.runId,2);assert.equal(s.hp,6);assert.equal(s.hookPresentation.screen,'game');assert.equal(s.hookPresentation.introElapsed,entered.hookPresentation.introElapsed);assert.equal(s.hookPresentation.firstSkillSeen,false);checks.restartNoIntro=true;
 // New page/session gets exactly one automatic intro, while elapsed remains zero until begin.
 await load();await page.locator('.title-dialog .primary').click();await page.locator('.guide-dialog .primary').click();await page.waitForFunction(()=>window.__DEMO_STATE__.hookPresentation.screen==='intro');
 await page.waitForFunction(()=>window.__DEMO_STATE__.phase==='battle',null,{timeout:6000});s=await read();assert.equal(s.runId,1);assert.equal(s.hookPresentation.introElapsed,2);checks.autoIntro={elapsed:s.elapsed,introElapsed:s.hookPresentation.introElapsed,runId:s.runId};
 // Actual decode failure on the optional key art cannot block menu or restart.
 await load();await page.locator('.key-art').evaluate(img=>{img.src='data:image/png;base64,bm90LWFuLWltYWdl';});await page.waitForSelector('[data-keyart=fallback]');await capture(page,'keyart-fallback');
 await page.locator('.title-dialog .primary').click();await page.locator('.guide-dialog .primary').click();await page.keyboard.press('Enter');await page.waitForFunction(()=>window.__DEMO_STATE__.phase==='battle');checks.keyartDecodeFallback=true;
 const report={utc:new Date().toISOString(),browser:browser.version(),channel:process.env.QA_BROWSER||'chrome',muted:true,checks,errors,http,screens,scope:'Automated UI/lifecycle checks; not human or physical iOS/OS focus verification'};fs.writeFileSync(OUT+'/results.json',JSON.stringify(report,null,2));assert.deepEqual(errors,[]);assert.deepEqual(http,[]);console.log(JSON.stringify({checks:Object.keys(checks),errors,http}));
}catch(e){fs.writeFileSync(OUT+'/failure.json',JSON.stringify({utc:new Date().toISOString(),error:String(e),stack:e.stack,checks,errors,http,screens},null,2));throw e;}
finally{await context?.close();await browser.close();}
