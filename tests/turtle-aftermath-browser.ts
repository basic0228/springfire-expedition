import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium,type BrowserContext,type Page} from 'playwright';
import {fresh,decode,SAVE_KEY} from '../src/campaign/progress';
import {IMPLEMENTED,route,crosses} from '../src/campaign/stages';
import {migrateSupplies} from '../src/campaign/supplies';
import {riverDecision} from './river-driver';
import {inventory,sha256} from '../scripts/release-lib.mjs';

const url=process.env.QA_URL||'http://127.0.0.1:63430';
const out=process.env.QA_OUT||'.release/turtle-aftermath/local',review=process.env.QA_REVIEW==='1';
fs.mkdirSync(out,{recursive:true});
const report:any={status:'RUNNING',url,source:process.env.QA_SOURCE,artifactSetSha256:sha256(JSON.stringify(inventory('dist'))),screens:[],checks:[],errors:[],httpErrors:[],fixture:'Validated isolated 2-3 pre-boss checkpoint. Defeat with real movement, aimed attacks, skills and handle interaction. E/native CDP touch purification and optional record; keyboard positioning. No runtime state setters or physical-device claim.'};
const browser=await chromium.launch({channel:'chrome',headless:true});
let ctx:BrowserContext|undefined,p:Page,held=new Set<string>(),shooting=false;
const read=()=>p.evaluate(()=>(window as any).__SPRINGFIRE_CAMPAIGN__);
const distance=(a:any,b:any)=>Math.hypot(a.x-b.x,a.y-b.y);
const mark=(s:any,id:string)=>s.visual.landmarks.find((l:any)=>l.id===id);
const overlaps=(a:any,b:any)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
async function keys(next:Set<string>){for(const k of held)if(!next.has(k))await p.keyboard.up(k);for(const k of next)if(!held.has(k))await p.keyboard.down(k);held=next;}
async function stop(){await keys(new Set());if(shooting){await p.mouse.up();shooting=false;}}
async function skip(){for(let i=0;i<20&&(await read()).conversation;i++)await p.locator('[data-story-skip]').click();}
async function open(mobile:boolean){
  await ctx?.close();held=new Set();shooting=false;
  const save=fresh();for(const id of IMPLEMENTED.slice(0,IMPLEMENTED.indexOf('2-3')))save.records[id]={clears:1,optional:false,bestSeconds:60};
  save.active={stage:'2-3',checkpoint:1,hero:2,flags:['turtle-gate'],cleared:[],snacks:[true,true],elapsed:0,optionalDodge:false,seenHeroes:[0,2]};save.supplies=migrateSupplies(save.records,save.active);assert.ok(decode(JSON.stringify(save)).valid);
  ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1366,height:768},hasTouch:mobile,isMobile:mobile,serviceWorkers:'block'});
  await ctx.addInitScript('window.__name=function(v){return v;};');
  await ctx.addInitScript(({save,key,mobile})=>{localStorage.setItem(key,JSON.stringify(save));localStorage.setItem('springfire.touch.options.v1',JSON.stringify({mode:mobile?'on':'off',stick:'floating'}));},{save,key:SAVE_KEY,mobile});
  p=await ctx.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>report.errors.push(String(e)));p.on('response',r=>{if(r.status()>=400)report.httpErrors.push(r.url());});
  await p.goto(url);await p.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__?.ready);await p.locator('[data-action=start]').click();await skip();await p.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__.view==='game'&&!(window as any).__SPRINGFIRE_CAMPAIGN__.loadingStage);
}
async function capture(name:string){const s=await read();report.screens.push({name,stage:s.stage,phase:s.phase,elapsed:s.elapsed,x:s.x,y:s.y,hp:s.hp,flags:s.flags,missionTarget:s.missionTarget,visual:s.visual,camera:s.cameraView});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.screenshot({path:out+'/'+name+'.png'});console.log(name);return s;}
async function fight(mode:string){
  const start=Date.now();let lastPrint=0,lastBoss:any;
  while(Date.now()-start<180000){
    const s=await read();if(s.conversation){await stop();await skip();continue;}if(s.phase==='purify'){await stop();return lastBoss;}assert.notEqual(s.phase,'failed','real-input combat failed');
    if(s.paused){await stop();await p.getByRole('button',{name:'계속하기',exact:true}).last().click();continue;}
    const a=riverDecision(s),next=new Set<string>();
    if(a.v.x>2)next.add('d');if(a.v.x< -2)next.add('a');if(a.v.y>2)next.add('s');if(a.v.y< -2)next.add('w');
    if(a.interact){if(!s.channel&&held.has('e')){await p.keyboard.up('e');held.delete('e');}next.add('e');}
    await keys(next);
    const b=s.enemies.find((e:any)=>e.type==='boss');if(b)lastBoss={x:b.x,y:b.y};
    if(a.attack&&b&&!s.river.gateActive){
      const n=distance(s,b)||1,aim={x:s.x+(b.x-s.x)*65/n,y:s.y+(b.y-s.y)*65/n},c=s.cameraView;
      await p.mouse.move((aim.x-c.world.x)*c.zoom,(aim.y-c.world.y)*c.zoom);if(!shooting){await p.mouse.down();shooting=true;}
      if(s.skillCd[s.hero]===0)await p.keyboard.press('k');
    }else if(shooting){await p.mouse.up();shooting=false;}
    if(a.dodge)await p.keyboard.press('Space');
    if(Date.now()-lastPrint>15000){console.log(mode+' battle '+JSON.stringify({elapsed:s.elapsed,hp:s.hp,bossHp:b?.hp,x:s.x,y:s.y,gate:s.river.gateActive}));lastPrint=Date.now();}
    await p.waitForTimeout(60);
  }throw Error('real-input combat timed out');
}
async function go(target:{x:number,y:number}){
  const start=Date.now();while(Date.now()-start<45000){const s=await read();if(distance(s,target)<8){await keys(new Set());return;}const walls=[...s.map.solids,...s.map.hazards],path=route(s,target,walls);while(path.length>1&&distance(s,path[0])<5)path.shift();const q=!crosses(s,target,walls,18)?target:[...path].reverse().find(q=>!crosses(s,q,walls,18))||path[0]||target,next=new Set<string>(),dx=q.x-s.x,dy=q.y-s.y;if(Math.abs(dx)>=Math.abs(dy)/2){if(dx>3)next.add('d');if(dx< -3)next.add('a');}if(Math.abs(dy)>=Math.abs(dx)/2){if(dy>3)next.add('s');if(dy< -3)next.add('w');}await keys(next);await p.waitForTimeout(45);await keys(new Set());}throw Error('walk timeout');
}
async function hold(mobile:boolean,id:string){
  // A boss leaf may occupy the same E target; pick it up before the held investigation.
  for(let attempt=0;attempt<4;attempt++){
    let touch:any;if(mobile){const b=await p.locator('[data-touch=interact]').boundingBox();assert.ok(b);touch=await ctx!.newCDPSession(p);await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:1}]});}else await p.keyboard.down('e');
    try{await p.waitForTimeout(160);const s=await read();if(s.channel?.id===id||s.flags.includes(id))await p.waitForFunction(id=>(window as any).__SPRINGFIRE_CAMPAIGN__.flags.includes(id),id);}
    finally{if(mobile){await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await touch.detach();}else await p.keyboard.up('e');}
    await skip();if((await read()).flags.includes(id))return;
  }throw Error('investigation did not start: '+id);
}
try{
  for(const mobile of [false,true]){
    const mode=mobile?'mobile':'desktop';await open(mobile);let s=await capture(mode+'-combat');assert.equal(mark(s,'river-record').art.visible,false);
    const mechanisms=['handle-a','handle-b','central-gate'];assert.ok(mechanisms.every(id=>mark(s,id).art.visible),'sluice mechanisms already exist before defeat');
    const death=await fight(mode);s=await capture(mode+'-defeated');assert.equal(mark(s,'river-record').art.visible,false);assert.equal(mark(s,'turtle-purify').art.visible,true);assert.ok(distance(s.missionTarget,death)<8,'purification must remain at actual turtle defeat location');
    if(!review){const focus=mark(s,'turtle-purify').label;assert.equal(focus.visible,true);assert.match(focus.text,/청동거북 정화/);assert.ok(mechanisms.every(id=>!mark(s,id).label.visible||!overlaps(focus.bounds,mark(s,id).label.bounds)),'visible device names must not overlap purification');}
    const purify=s.map.landmarks.find((l:any)=>l.id==='turtle-purify');await go({x:purify.x-30,y:purify.y+25});await hold(mobile,'turtle-purify');s=await capture(mode+'-purified');if(!review){assert.equal(mark(s,'turtle-purify').label.visible,false);assert.ok(mechanisms.every(id=>mark(s,id).label.visible),'device names return after purification');assert.equal(mark(s,'river-record').label.visible,true);await p.locator('.mission').waitFor({state:'visible'});assert.match(await p.locator('.mission b').innerText(),/중앙 수문.*수문 기록은 선택/);}
    await go({x:805,y:260});s=await capture(mode+'-record-before');const rec=mark(s,'river-record');assert.equal(rec.art.visible,true);
    report.checks.push({mode,recordArt:rec.art,recordLabel:rec.label});
    if(!review){assert.equal(rec.art.texture,'props');assert.equal(String(rec.art.frame),'5');assert.ok(Math.abs(rec.art.width-64)<.01);assert.ok(rec.label.visible);assert.match(rec.label.text,/수문 기록.*선택/);}
    await hold(mobile,'river-record');s=await capture(mode+'-record-read');assert.ok(s.flags.includes('river-record'));assert.ok(s.optional);assert.equal(mark(s,'river-record').badge.visible,true);assert.equal(mark(s,'river-record').repeatable,false);
    await go({x:480,y:255});await capture(mode+'-central-gate');await hold(mobile,'central-gate');await skip();s=await read();assert.equal(s.phase,'ending');assert.equal(s.progress.records['2-3'].clears,1);report.checks.push(mode+': actual boss defeat, local purification, optional record, central gate and clear completed');
  }
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.httpErrors,[]);report.status=review?'REVIEWED':'PASS';
}catch(e){report.status='FAIL';report.failure=String((e as Error).stack||e);report.state=await read().catch(()=>null);await p?.screenshot({path:out+'/failure.png'}).catch(()=>{});process.exitCode=1;}
finally{await stop().catch(()=>{});await browser.close();fs.writeFileSync(out+'/result.json',JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,screens:report.screens.length,checks:report.checks,failure:report.failure},null,2));}
