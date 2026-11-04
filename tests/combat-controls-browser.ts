import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium,type BrowserContext,type Page} from 'playwright';
import {fresh,decode,SAVE_KEY,type Save} from '../src/campaign/progress';
import {IMPLEMENTED,STAGES,type StageId} from '../src/campaign/stages';
import {TouchDriver} from './touch-driver';
import {assertTouchViewport} from './touch-viewport';
import {inventory,sha256} from '../scripts/release-lib.mjs';

const url=process.env.QA_URL||'http://127.0.0.1:63430';
const out=process.env.QA_OUT||'.release/combat-controls-2026-11-04/after';
const review=process.env.QA_REVIEW==='1';fs.mkdirSync(out,{recursive:true});
const report:any={status:'RUNNING',url,artifactSetSha256:sha256(JSON.stringify(inventory('dist'))),screens:[],checks:[],errors:[],httpErrors:[],fixture:'Isolated validated quiet checkpoints; native CDP touch and keyboard only. No runtime model setters or physical Safari claim.'};
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
const layoutAnchors=new Map<string,unknown>();
let ctx:BrowserContext|undefined,p:Page,driver:TouchDriver;
const read=()=>p.evaluate(()=>(window as any).__SPRINGFIRE_CAMPAIGN__);
function fixture(stage:StageId):Save{
 const s=fresh();for(const id of IMPLEMENTED.slice(0,IMPLEMENTED.indexOf(stage)))s.records[id]={clears:1,optional:false,bestSeconds:60};
 s.active={stage,checkpoint:0,hero:0,flags:[],cleared:STAGES[stage].spawns.map(x=>x.id),snacks:[false,false],elapsed:0,optionalDodge:false,seenHeroes:[0]};s.will=stage==='4-1'?100:0;
 const b=s.supplies;b.harvested=['P-01/mushroom/0','P-01/mushroom/1'];b.mushrooms=2;b.mushroomGuide=b.leafGuide=true;
 for(let i=0;i<384;i++){const key='P-01/enemy/serial-'+i;b.drops[key]={x:300,y:350,collected:true,twigs:1};b.moneyDrops[key]={x:300,y:350,kind:'pouch',amount:12,collected:true};b.leaves++;b.twigs++;b.money+=12;}
 assert.ok(decode(JSON.stringify(s)).valid,'valid '+stage+' fixture');return s;
}
async function skip(){for(let n=0;n<30&&(await read()).conversation;n++)await p.locator('[data-story-skip]').click();}
async function open(touch:boolean,stage:StageId){
 await ctx?.close();ctx=await browser.newContext({viewport:touch?{width:393,height:706}:{width:1366,height:768},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
 await ctx.addInitScript('window.__name=function(v){return v;};');await ctx.addInitScript(({key,save,touch})=>{localStorage.setItem(key,JSON.stringify(save));localStorage.setItem('springfire.touch.options.v1',JSON.stringify({mode:touch?'on':'off',stick:'fixed'}));},{key:SAVE_KEY,save:fixture(stage),touch});
 p=await ctx.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>report.errors.push(String(e)));p.on('response',r=>{if(r.status()>=400)report.httpErrors.push(r.url()+' '+r.status());});
 await p.goto(url);await p.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__?.ready);driver=new TouchDriver(p,await ctx.newCDPSession(p));
 await p.locator('[data-action=start]').click();await skip();await p.waitForFunction(()=>{const s=(window as any).__SPRINGFIRE_CAMPAIGN__;return s.view==='game'&&!s.paused&&!s.loadingStage;});
}
async function geometry(){return p.evaluate(()=>{
 const box=(el:HTMLElement)=>{const b=el.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom};};
 const visible=(q:string)=>[...document.querySelectorAll<HTMLElement>(q)].filter(el=>el.offsetWidth&&getComputedStyle(el).visibility!=='hidden');
 const controls=visible('.mobile-controls button,.keyboard-game .combat-controls button,.scene-game>header button').map(el=>({id:el.dataset.touch||el.dataset.action||el.innerText,...box(el),text:el.innerText}));
 return {w:innerWidth,h:innerHeight,overflow:document.documentElement.scrollWidth-innerWidth,controls,wallet:visible('[data-result=wallet]').map(box),health:box(document.querySelector<HTMLElement>('.team')!),names:visible('.item-name').map(el=>({scroll:el.scrollWidth,client:el.clientWidth})),context:visible('.touch-context').map(box)};
 });}
async function capture(name:string,touch:boolean){
 await p.waitForTimeout(140);const layout=await geometry();
 if(!review){
  if(touch)await assertTouchViewport(p);
  assert.ok(layout.overflow<=1,name+' document overflow');assert.equal(layout.wallet.length,1,name+' single wallet');
  const wallet=layout.wallet[0];assert.ok(wallet.x>=0&&wallet.right<=layout.w+1&&wallet.y>=0&&wallet.bottom<=layout.h+1,name+' wallet fits');
  assert.ok(wallet.bottom<layout.h/2,name+' wallet stays in upper HUD');
  for(const b of [layout.health,...layout.controls.filter(b=>['field-map','story-replay','menu'].includes(b.id))])assert.ok(Math.min(wallet.right,b.right)-Math.max(wallet.x,b.x)<=1||Math.min(wallet.bottom,b.bottom)-Math.max(wallet.y,b.y)<=1,name+' wallet stays clear of health and menus');
  for(const b of layout.controls){assert.ok(b.w>=43.9&&b.h>=43.9,name+' 44px '+b.id);assert.ok(b.x>=-1&&b.y>=-1&&b.right<=layout.w+1&&b.bottom<=layout.h+1,name+' reachable '+b.id);}
  assert.ok(layout.names.every(n=>n.scroll<=n.client+1),name+' uncut item names');
  const interact=layout.controls.find(b=>b.id==='interact')!;assert.ok(interact.x+interact.w/2>=layout.w/2,name+' right hand interaction');
  const key=(touch?'touch-':'keyboard-')+layout.w+'x'+layout.h,now=anchors(layout);if(layoutAnchors.has(key))assert.deepEqual(now,layoutAnchors.get(key),name+' basic/extra/all preserve control anchors');else layoutAnchors.set(key,now);
 }
 await p.screenshot({path:out+'/'+name+'.png'});report.screens.push({name,layout,hero:(await read()).hero});console.log(name);return layout;
}
async function resize(w:number,h:number){await p.setViewportSize({width:w,height:h});await p.waitForFunction(({w,h})=>{const r=document.querySelector('canvas')!.getBoundingClientRect();return Math.abs(r.width-w)<=1&&Math.abs(r.height-h)<=1;},{w,h});if((await read()).paused)await p.locator('[data-action=unpause]').click();}
function anchors(g:Awaited<ReturnType<typeof geometry>>){return Object.fromEntries(g.controls.filter(b=>!['extra','pc-extra','ultimate'].includes(b.id)).map(b=>[b.id,{x:b.x,y:b.y,w:b.w,h:b.h}]));}
try{
 for(const touch of [true,false])for(const [stage,tag] of [['P-01','basic'],['2-1','extra'],['4-1','all']] as const){
  await open(touch,stage);await capture((touch?'mobile':'desktop')+'-'+tag,touch);
  if(review)continue;
  if(touch){
   const stable=anchors(await geometry());if(stage==='2-1'){
    assert.equal(await p.locator('[data-touch=extra]').count(),1);await driver.tap('[data-touch=hero-1]');await p.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__.hero===1);
    assert.equal(await p.locator('[data-touch=extra]').count(),0);assert.deepEqual(anchors(await geometry()),stable,'Unlock-dependent hero changes preserve every existing control anchor');
    await capture('mobile-locked-hero-after-switch',true);report.checks.push('Hero switch between unlocked and locked extra skill preserves all other button rectangles');
   }
   for(const [w,h] of [[393,640],[393,599],[393,600],[360,640],[320,568],[320,420],[320,366],[568,320],[667,375],[844,390],[1024,768]]){await resize(w,h);await capture('mobile-'+tag+'-'+w+'x'+h,true);}
  }else for(const [w,h] of [[1366,600],[1024,600],[800,600],[568,320],[320,568]]){await resize(w,h);await capture('desktop-'+tag+'-'+w+'x'+h,false);}
 }
 if(!review){
  await open(true,'P-01');await p.keyboard.down('d');await p.keyboard.down('w');await p.waitForFunction(()=>{const s=(window as any).__SPRINGFIRE_CAMPAIGN__;return Math.hypot(s.x-150,s.y-430)<22;});await p.keyboard.up('d');await p.keyboard.up('w');
  const initial=(await read()).supplies;await driver.down(2,await driver.center('[data-touch=interact]'));await p.waitForFunction(()=>!!(window as any).__SPRINGFIRE_CAMPAIGN__.channel);await driver.up(2);await p.waitForTimeout(80);assert.ok(!(await read()).flags.includes('ember'),'Early E release cancels without completion');assert.deepEqual((await read()).supplies,initial);
  await driver.down(2,await driver.center('[data-touch=interact]'));await p.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__.flags.includes('ember'));await driver.up(2);await skip();await capture('mobile-right-hand-interaction-complete',true);
  const before=await read();await driver.frame({x:1,y:0},{x:0,y:-1});await p.waitForFunction(x=>(window as any).__SPRINGFIRE_CAMPAIGN__.x>x+12,before.x);assert.ok((await read()).touchInput.attack);await driver.cancel();assert.equal((await read()).touchInput.attack,false);assert.equal((await read()).touchInput.move.x,0);
  for(let i=0;i<8;i++)await driver.tap('[data-touch=attack]');assert.equal(await p.evaluate(()=>visualViewport?.scale),1);await driver.tap('[data-action=menu]');assert.equal((await read()).paused,true);await p.locator('[data-action=menu-resume]').click();await capture('mobile-multitouch-rapid-taps-menu-resume',true);
  report.checks.push('Right-hand interaction native touch: early release preserves fuel, held completion works; movement/attack, cancel, rapid taps and menu resume release input');
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.httpErrors,[]);report.status=review?'REVIEWED_BEFORE':'PASS';
}catch(e){report.status='FAIL';report.error=String((e as Error).stack||e);report.state=p?await read().catch(()=>null):null;await p?.screenshot({path:out+'/failure.png'}).catch(()=>{});process.exitCode=1;}
finally{await driver?.releaseAll().catch(()=>{});await browser.close();fs.writeFileSync(out+'/result.json',JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,screens:report.screens.length,checks:report.checks,error:report.error},null,2));}
