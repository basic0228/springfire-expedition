import fs from 'node:fs';import assert from 'node:assert/strict';import {chromium} from 'playwright';
import {fresh,SAVE_KEY} from '../src/campaign/progress';import {STAGES} from '../src/campaign/stages';import {TouchDriver} from './touch-driver';import {assertTouchViewport} from './touch-viewport';
const url=process.env.QA_URL||'http://127.0.0.1:63430',out=process.env.QA_OUT||'.release/pinch/local';fs.mkdirSync(out,{recursive:true});
const report:any={status:'RUNNING',url,source:process.env.QA_SOURCE,checks:[],errors:[],limitations:'Chrome native touch and synthetic WebKit event cancellation; not physical iOS Safari validation.'};
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-features=SyntheticPointerActions']});
const context=await browser.newContext({viewport:{width:393,height:720},hasTouch:true,isMobile:true});const save=fresh();save.active={stage:'P-01',checkpoint:0,hero:0,flags:[],cleared:STAGES['P-01'].spawns.map(s=>s.id),snacks:[true,true],elapsed:0,optionalDodge:false,seenHeroes:[0,2]};
await context.addInitScript('window.__name=function(v){return v;};');
await context.addInitScript(({save,key})=>localStorage.setItem(key,JSON.stringify(save)),{save,key:SAVE_KEY});const page=await context.newPage(),cdp=await context.newCDPSession(page),touch=new TouchDriver(page,cdp);page.on('pageerror',e=>report.errors.push(String(e)));const read=()=>page.evaluate(()=>(window as any).__SPRINGFIRE_CAMPAIGN__);
async function gestures(selector:string){return page.locator(selector).evaluate(el=>['gesturestart','gesturechange'].map(type=>{const e=new Event(type,{bubbles:true,cancelable:true});el.dispatchEvent(e);return {type,canceled:e.defaultPrevented};}));}
try{
 await page.goto(url);await page.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__?.ready);
 assert.ok((await gestures('.game-title')).every(e=>!e.canceled));
 await page.locator('[data-action=start]').tap();for(let i=0;i<15&&(await read()).conversation;i++)await page.locator('[data-story-skip]').tap();await page.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__.paused===false);await page.waitForTimeout(3500);
 assert.equal(await page.locator('.touch-game').evaluate(el=>getComputedStyle(el).touchAction),'none');
 for(const selector of ['.team','.topline','.canvas-host','[data-touch=move]','[data-touch=attack]'])assert.ok((await gestures(selector)).every(e=>e.canceled),selector+' must block Safari zoom gestures');
 const cancellation=await page.locator('.topline').evaluate(el=>[1,2].map(count=>{const touches=Array.from({length:count},(_,identifier)=>new Touch({identifier,target:el,clientX:40+identifier*30,clientY:80}));const e=new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches,targetTouches:touches,changedTouches:touches});el.dispatchEvent(e);return e.defaultPrevented;}));assert.deepEqual(cancellation,[false,true]);report.checks.push('Whole live battlefield blocks browser gestures, including HUD/gaps; single-touch remains native');
 for(const [width,height] of [[393,720],[393,650],[320,568],[667,375]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(200);if((await read()).paused)await page.locator('[data-action=unpause]').tap();
  const y=height<430?72:80;await touch.down(1,{x:width*.35,y});await touch.down(2,{x:width*.65,y});for(let i=1;i<=5;i++){await touch.drag(1,{x:width*(.35-i*.025),y});await touch.drag(2,{x:width*(.65+i*.025),y});}await touch.releaseAll();
  await cdp.send('Input.synthesizePinchGesture',{x:width/2,y,scaleFactor:1.65,relativeSpeed:600,gestureSourceType:'touch'});
  await page.waitForTimeout(150);assert.equal(await page.evaluate(()=>visualViewport!.scale),1);await assertTouchViewport(page);await page.screenshot({path:out+'/play-'+width+'x'+height+'.png'});
 }
 report.checks.push('Native two-finger spreading and browser pinch attempt keep scale=1 and controls/health separated at four sizes');
 await page.setViewportSize({width:393,height:720});await page.waitForTimeout(250);if((await read()).paused)await page.locator('[data-action=unpause]').tap();
 const before=await read();await touch.frame({x:1,y:0},{x:1,y:0});await page.waitForFunction(x=>(window as any).__SPRINGFIRE_CAMPAIGN__.x>x+15,before.x);assert.equal((await read()).touchInput.attack,true);await touch.tap('[data-action=menu]');await page.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__.panel==='menu');await touch.releaseAll();assert.equal((await read()).touchInput.attack,false);
 assert.ok((await gestures('.player-panel')).every(e=>e.canceled));await page.locator('[data-action=menu-resume]').tap();await page.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__.paused===false);await page.locator('[data-action=menu]').tap();await page.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__.panel==='menu');await page.locator('[data-action=title]').tap();assert.ok((await gestures('.game-title')).every(e=>!e.canceled));report.checks.push('Movement/attack together, second-finger menu, normal menu taps and title return; game panels block pinch and title keeps native gestures');
 assert.deepEqual(report.errors,[]);report.status='PASS';
}catch(e){report.status='FAIL';report.error=String((e as Error).stack||e);await page.screenshot({path:out+'/failure.png'}).catch(()=>{});process.exitCode=1;}
finally{await touch.releaseAll().catch(()=>{});await browser.close();fs.writeFileSync(out+'/result.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));}
