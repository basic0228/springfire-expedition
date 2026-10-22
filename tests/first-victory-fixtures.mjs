import {chromium} from 'playwright';import fs from 'node:fs';import assert from 'node:assert/strict';
const OUT='qa/first-victory/fixtures';fs.mkdirSync(OUT,{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});const errors=[],rows=[];
try{
 const page=await browser.newPage();page.on('pageerror',e=>errors.push(String(e)));await page.goto('http://127.0.0.1:4192/tests/fixtures/clarity.html',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__DEMO_STATE__?.presentation?.loaded.length===11,{},{timeout:45000});await page.locator('header button').nth(1).click();await page.locator('.title-dialog .primary').click();await page.locator('.guide-dialog .primary').click();await page.keyboard.press('Enter');await page.waitForFunction(()=>window.__DEMO_STATE__.phase==='battle');
 for(const [w,h] of [[1024,768],[1366,768],[1440,900],[1280,640],[1024,600]]){
  await page.setViewportSize({width:w,height:h});await page.evaluate(()=>window.__QA_CLARITY__('both',2,'active'));await page.waitForTimeout(250);
  // Remove pause overlay only for the deterministic render capture. Combat remains paused.
  await page.locator('.arena-wrap > .overlay').evaluate(e=>e.style.visibility='hidden');
  const r=await page.evaluate(()=>{const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};return {canvas:box('canvas'),hud:box('.hud'),bottom:box('.bottom-hud'),k:box('.skill-state'),keys:box('.essential-keys'),state:window.__DEMO_STATE__.view};});
  assert.equal(r.canvas.width,r.hud.width);assert.equal(r.canvas.width,r.bottom.width);assert.ok(r.bottom.bottom<=h);assert.ok(r.k.right<=r.bottom.right&&r.keys.right<=r.bottom.right);assert.equal(r.state.danger,'active');assert.equal(r.state.bossOpen,true);rows.push({size:[w,h],...r});await page.screenshot({path:`${OUT}/boss-${w}x${h}.png`});
 }
 const states={};for(const state of ['ready','bond','cooldown','both']){await page.evaluate(s=>window.__QA_CLARITY__(s),state);await page.waitForTimeout(50);const el=page.locator('.skill-state');assert.equal(await el.getAttribute('data-k-state'),state);states[state]=await el.innerText();if(state==='cooldown'||state==='both'){assert.match(states[state],/0\.1초/);assert.doesNotMatch(states[state],/0\.0초/);}}
 assert.deepEqual(errors,[]);fs.writeFileSync(OUT+'/results.json',JSON.stringify({method:'deterministic test-only paused Scene fixtures; not a normal playthrough',status:'PASS',rows,states,errors},null,2));console.log('PASS boss layout5/K4 fixture');
}finally{await browser.close();}
