import {chromium} from 'playwright';import fs from 'node:fs';import assert from 'node:assert/strict';
const OUT='qa/first-victory/layout';fs.mkdirSync(OUT,{recursive:true});const errors=[],http=[],rows=[];
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
const sizes=[[1024,768],[1366,768],[1440,900],[1280,640],[1024,600]];
try{
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',r=>{if(r.status()>=400)http.push(r.url());});
 for(const [w,h] of sizes){
  await page.setViewportSize({width:w,height:h});await page.goto('http://127.0.0.1:4191');await page.waitForFunction(()=>window.__DEMO_STATE__?.presentation?.loaded.length===11);await page.locator('header button').nth(1).click();await page.waitForTimeout(250);
  await page.screenshot({path:`${OUT}/title-${w}x${h}.png`});await page.locator('.title-dialog .primary').click();await page.screenshot({path:`${OUT}/guide-${w}x${h}.png`});
  const guide=await page.locator('.guide-dialog').boundingBox();assert.ok(guide.y>=0&&guide.y+guide.height<=h,'guide fits '+w+'x'+h);
  await page.locator('.guide-dialog .primary').click();await page.keyboard.press('Enter');await page.waitForFunction(()=>window.__DEMO_STATE__.phase==='battle'&&window.__DEMO_STATE__.elapsed>=.2);await page.waitForTimeout(300);
  const metrics=await page.evaluate(()=>{const rect=sel=>{const r=document.querySelector(sel).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};return {canvas:rect('canvas'),frame:rect('.arena-wrap'),hud:rect('.hud'),bottom:rect('.bottom-hud'),keys:rect('.essential-keys'),k:rect('.skill-state'),slot:rect('.play-frame-slot'),panel:rect('.play-panel'),state:window.__DEMO_STATE__.view};});
  rows.push({size:[w,h],...metrics});await page.screenshot({path:`${OUT}/battle-${w}x${h}.png`});assert.ok(Math.abs(metrics.canvas.width/metrics.canvas.height-960/580)<.005);assert.ok(Math.abs(metrics.canvas.width-metrics.hud.width)<2);assert.ok(Math.abs(metrics.canvas.width-metrics.bottom.width)<2);assert.ok(Math.abs(metrics.canvas.x-metrics.frame.x)<2,'no right gutter');assert.ok(metrics.bottom.bottom<=h,'HUD within viewport');assert.ok(metrics.keys.right<=metrics.bottom.right&&metrics.k.right<=metrics.bottom.right,'keys fit frame');assert.ok(metrics.keys.x>=metrics.bottom.x&&metrics.k.x>=metrics.bottom.x);
 }
 // Same viewport, preserved hook server: comparative real screen, not generated art.
 await page.setViewportSize({width:1024,height:768});await page.goto('http://127.0.0.1:4175');await page.waitForFunction(()=>window.__DEMO_STATE__?.presentation?.loaded.length===11);await page.locator('header button').nth(1).click();await page.locator('.title-dialog .primary').click();await page.locator('.guide-dialog .primary').click();await page.keyboard.press('Enter');await page.waitForFunction(()=>window.__DEMO_STATE__.phase==='battle');await page.screenshot({path:OUT+'/before-hook-1024x768.png'});
 assert.deepEqual(errors,[]);assert.deepEqual(http,[]);fs.writeFileSync(OUT+'/results.json',JSON.stringify({status:'PASS',sizes:rows,errors,http,method:'muted Chrome ordinary UI, screenshots new and preserved hook'},null,2));console.log('PASS layout5, old/new comparison, console/HTTP0');
}catch(e){fs.writeFileSync(OUT+'/failure.json',JSON.stringify({error:String(e),rows,errors,http},null,2));throw e;}finally{await browser.close();}
