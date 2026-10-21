import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1200,height:1050}});
await page.goto('http://127.0.0.1:4174/tests/fixtures/art-sheet.html');await page.waitForFunction(()=>[...document.images].every(i=>i.complete&&i.naturalWidth>0));assert.equal(await page.locator('img').count(),11);fs.mkdirSync('qa/second-pass',{recursive:true});await page.screenshot({path:'qa/second-pass/received-art-sheet.png',fullPage:true});await browser.close();console.log('11 received SVGs rendered in Chrome.');
