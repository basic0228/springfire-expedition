import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});const exceptions=[];
page.on('pageerror',e=>exceptions.push(String(e)));
await page.goto(process.env.QA_URL||'http://127.0.0.1:4174');await page.waitForFunction(()=>window.__DEMO_STATE__?.presentation?.loaded.length===11);
await page.getByRole('button',{name:'결계에 들어가기 →'}).click();await page.getByRole('button',{name:'준비됐어요 · 출격'}).click();
await page.getByRole('button',{name:'일시정지',exact:true}).click();
assert.equal(await page.locator('.heart-icon').count(),6);
const before=await page.evaluate(()=>window.__DEMO_STATE__);
// A real image decoding failure, injected in the DOM only; no combat state mutation.
await page.locator('.heart-icon').first().evaluate(img=>{img.src='data:image/png;base64,not-an-image';});
await page.waitForFunction(()=>document.querySelectorAll('.heart-icon').length===0);
assert.ok((await page.locator('.hearts').innerText()).includes('♥♥♥♥♥♥'));
const after=await page.evaluate(()=>window.__DEMO_STATE__);assert.equal(after.hp,before.hp);assert.equal(after.elapsed,before.elapsed);
fs.mkdirSync('qa/second-pass',{recursive:true});await page.screenshot({path:'qa/second-pass/hud-image-failure.png',fullPage:true});
fs.writeFileSync('qa/second-pass/hud-fallback.json',JSON.stringify({fault:'intentionally invalid image data URI',heartsFallback:true,hpUnchanged:true,clockUnchanged:true,exceptions},null,2));
await browser.close();assert.deepEqual(exceptions,[]);console.log('HUD real image decode failure falls back to six text hearts.');
