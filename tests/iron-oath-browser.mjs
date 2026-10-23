import {chromium} from 'playwright';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {legacyTextFindings} from '../scripts/audit-resources.mjs';
const OUT=process.env.QA_OUT||'.release/browser';fs.mkdirSync(OUT,{recursive:true});
const browser=await chromium.launch({channel:process.env.QA_BROWSER||'chrome',headless:true,args:['--mute-audio']});
try{
const context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block'});
const page=await context.newPage();const errors=[],requests=[],samples=[];const checks={};
page.on('pageerror',e=>errors.push({type:'exception',message:String(e)}));
page.on('console',m=>{if(m.type()==='error')errors.push({type:'console',message:m.text(),location:m.location()});});
page.on('response',r=>{if(r.status()>=400)requests.push({url:r.url(),status:r.status()});});
await page.goto(process.env.QA_URL);await page.waitForFunction(()=>window.__DEMO_STATE__?.canvasCount===1);
await page.waitForFunction(()=>window.__DEMO_STATE__?.presentation?.loaded.length===11);
await page.waitForFunction(()=>document.querySelector('.key-art')?.naturalWidth===1672);await page.locator('header button').nth(1).click();assert.equal(await page.locator('header button').nth(1).getAttribute('aria-pressed'),'true');await page.screenshot({path:OUT+'/final-title.png',fullPage:true});
const cacheCheck=await page.evaluate(async()=>({cacheKeys:await caches.keys(),localStorageKeys:Object.keys(localStorage),serviceWorkers:(await navigator.serviceWorker.getRegistrations()).length}));assert.equal(cacheCheck.cacheKeys.length,0);assert.equal(cacheCheck.localStorageKeys.length,0);assert.equal(cacheCheck.serviceWorkers,0);
await page.getByRole('button',{name:'전장으로 →'}).click();
await page.screenshot({path:OUT+'/final-guide.png',fullPage:true});
await page.getByRole('button',{name:'출격 준비 · 시작'}).click();await page.waitForFunction(()=>window.__DEMO_STATE__.hookPresentation.screen==='intro');await page.screenshot({path:OUT+'/intro.png',fullPage:true});await page.keyboard.press('Enter');await page.waitForFunction(()=>window.__DEMO_STATE__.phase==='battle');
const read=()=>page.evaluate(()=>window.__DEMO_STATE__);
await page.evaluate(()=>{window.__CUTIN_TRACE__=[];window.__FIRST_CLEAR_TRACE__=[];const slot=document.querySelector('.support-slot');new MutationObserver(()=>window.__CUTIN_TRACE__.push({value:slot.dataset.cutin,at:performance.now(),elapsed:window.__DEMO_STATE__.elapsed,skills:window.__DEMO_STATE__.skills})).observe(slot,{attributes:true,attributeFilter:['data-cutin']});new MutationObserver(()=>window.__FIRST_CLEAR_TRACE__.push({value:slot.dataset.firstClear,at:performance.now(),elapsed:window.__DEMO_STATE__.elapsed,firstKillCount:window.__DEMO_STATE__.firstEncounter.firstKillCount})).observe(slot,{attributes:true,attributeFilter:['data-first-clear']});});
let s=await read();assert.equal(s.phase,'battle');assert.equal(s.hp,6);checks.start=true;
await page.waitForFunction(()=>window.__DEMO_STATE__.elapsed>.8);s=await read();const beforeX=s.x,beforeTime=s.elapsed;await page.keyboard.down('d');await page.waitForFunction(t=>window.__DEMO_STATE__.elapsed>=t+.5,beforeTime);await page.keyboard.up('d');s=await read();assert.ok(s.x>beforeX+70);checks.movement=true;
await page.keyboard.press('Space');await page.waitForFunction(()=>window.__DEMO_STATE__?.dodges>0);s=await read();assert.ok(s.dodges>0);checks.dodge=true;
await page.keyboard.press('Escape');await page.waitForFunction(()=>window.__DEMO_STATE__?.paused===true);s=await read();const time=s.elapsed;assert.equal(s.paused,true);await page.waitForTimeout(600);assert.equal((await read()).elapsed,time);
await page.getByRole('button',{name:'계속하기',exact:true}).last().click();checks.pause=true;
await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.waitForTimeout(50);
s=await read();assert.equal(s.paused,true);const blurTime=s.elapsed;await page.waitForTimeout(300);assert.equal((await read()).elapsed,blurTime);await page.getByRole('button',{name:'계속하기',exact:true}).last().click();checks.blur=true;
await page.setViewportSize({width:1024,height:768});await page.screenshot({path:OUT+'/final-1024.png',fullPage:true});
assert.ok(await page.locator('canvas').isVisible());await page.setViewportSize({width:1024,height:768});checks.resize=true;
// No mutation of game state. The controller reads diagnostics and sends ordinary keys.
const held=new Set();
async function keys(desired){
 for(const key of [...held])if(!desired.has(key)){await page.keyboard.up(key);held.delete(key);}
 for(const key of desired)if(!held.has(key)){await page.keyboard.down(key);held.add(key);}
}
let savedCheer=false;const phaseEvidence={},kStates={};const wallStart=Date.now();let lastLog=-1,phase='',savedCircle=false,savedCross=false,savedBond=false;
while(Date.now()-wallStart<360000){
 s=await read();
 if(s.phase==='victory'||s.phase==='defeat')break;
 if(s.hookPresentation.cheerRemaining>0&&!savedCheer){assert.equal(s.firstEncounter.firstKillCount,1);await page.screenshot({path:OUT+'/actual-first-clear.png',fullPage:true});savedCheer=true;}
 if(!kStates[s.view.skill.state]){kStates[s.view.skill.state]=s.view.skill;}
 if(s.phase==='boss'){
  const kind=s.pattern%2?'circle':'cross',stage=s.view.danger==='warning'?'warning':s.view.danger==='active'?'active-opening':s.view.bossOpen?'post-opening':null;
  const id=kind+'-'+stage;
  if(stage&&!phaseEvidence[id]){phaseEvidence[id]={elapsed:s.elapsed,hazards:s.hazards,boss:s.enemies.find(e=>e.boss),view:s.view};await page.screenshot({path:OUT+'/'+id+'.png',fullPage:true});}
 }

 if(s.paused){await page.getByRole('button',{name:'계속하기',exact:true}).last().click();continue;}
 if(s.phase!==phase){phase=s.phase;await page.screenshot({path:OUT+'/phase-'+phase+'.png',fullPage:true});console.log('phase',phase,'at',s.elapsed.toFixed(1));}
 if(Math.floor(s.elapsed/20)!==lastLog){lastLog=Math.floor(s.elapsed/20);console.log('progress',s.elapsed.toFixed(1),'hp',s.hp,'kills',s.kills,'boss',s.bossHp,'bond',s.bond);samples.push(s);}
 if(s.phase==='boss'&&s.hazards.length){
  if(s.pattern%2&&!savedCircle){await page.screenshot({path:OUT+'/boss-circle.png',fullPage:true});savedCircle=true;}
  if(s.pattern%2===0&&!savedCross){await page.screenshot({path:OUT+'/boss-cross.png',fullPage:true});savedCross=true;}
 }
 const enemies=s.enemies;const target=[...enemies].sort((a,b)=>Math.hypot(a.x-s.x,a.y-s.y)-Math.hypot(b.x-s.x,b.y-s.y))[0];
 let best={x:s.x,y:s.y},bestScore=Infinity;
 for(let x=70;x<=890;x+=35)for(let y=105;y<=510;y+=35){
  let risk=0;
  for(const h of s.hazards){
    const dist=h.kind==='circle'?Math.hypot(x-h.x,y-h.y)-h.size-16:h.kind==='row'?Math.abs(y-h.y)-h.size-16:Math.abs(x-h.x)-h.size-16;
    if(dist<30)risk+=10000+(30-dist)*100;
  }
  const d=target?Math.hypot(x-target.x,y-target.y):Math.hypot(x-480,y-390);
  const travel=Math.hypot(x-s.x,y-s.y);
  const score=risk+(target?Math.abs(d-(target.boss?90:60))*2:d*.1)+travel*.25;
  if(score<bestScore){bestScore=score;best={x,y};}
 }
 const bossDefeat=process.env.QA_SCENARIO==='boss-defeat'&&s.phase==='boss';
 if(bossDefeat){const h=s.hazards[0];if(h)best={x:h.kind==='row'?s.x:h.x,y:h.kind==='column'?s.y:h.y};else best={x:480,y:360};}
 const want=new Set(bossDefeat?[]:['j']);
 if(best.x-s.x>12)want.add('d');if(best.x-s.x< -12)want.add('a');if(best.y-s.y>12)want.add('s');if(best.y-s.y< -12)want.add('w');
 await keys(want);
 const danger=s.hazards.some(h=>h.warn<.13&&(h.kind==='circle'?Math.hypot(s.x-h.x,s.y-h.y)<h.size+20:h.kind==='row'?Math.abs(s.y-h.y)<h.size+20:Math.abs(s.x-h.x)<h.size+20));
 if(!bossDefeat&&danger&&s.dodgeCd<=0)await page.keyboard.press('Space');
 if(!bossDefeat&&s.bond>=100&&s.skillCd<=0){
 const oldSkills=s.skills;await page.keyboard.press('k');
 if(!savedBond){
  await page.waitForFunction(n=>window.__DEMO_STATE__.skills>n&&window.__DEMO_STATE__.hookPresentation.cutinRemaining>0,oldSkills);
  const before=await read();const direction=before.x>480?'a':'d';await keys(new Set(['j',direction]));await page.waitForTimeout(100);const after=await read();
  assert.ok(after.elapsed>before.elapsed);assert.ok(Math.abs(after.x-before.x)>1);assert.equal(after.skills,oldSkills+1);
  const layout=await page.evaluate(()=>{const slot=document.querySelector('.support-slot').getBoundingClientRect(),canvas=document.querySelector('canvas').getBoundingClientRect(),hud=document.querySelector('.hud').getBoundingClientRect(),meter=document.querySelector('.bond').getBoundingClientRect();const intersect=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;return {visible:slot.width>0&&slot.height>0,insideViewport:slot.top>=0&&slot.bottom<=innerHeight&&slot.left>=0&&slot.right<=innerWidth,outsideCanvas:!intersect(slot,canvas),outsideHUD:!intersect(slot,hud),outsideMeter:!intersect(slot,meter),viewport:innerWidth,slotBottom:slot.bottom,viewportHeight:innerHeight};});
  assert.equal(layout.visible,true);assert.equal(layout.insideViewport,true);assert.equal(layout.outsideCanvas,true);assert.equal(layout.outsideHUD,true);assert.equal(layout.outsideMeter,true);assert.equal(layout.viewport,1024);
  checks.firstCutin={beforeRemaining:before.hookPresentation.cutinRemaining,afterRemaining:after.hookPresentation.cutinRemaining,elapsedAdvanced:after.elapsed-before.elapsed,moved:after.x-before.x,layout};
  await page.screenshot({path:OUT+'/bond.png',fullPage:true});savedBond=true;
 }
}
 await page.waitForTimeout(90);
}
await keys(new Set());s=await read();const completed=s;
await page.screenshot({path:OUT+'/result-'+s.phase+'.png',fullPage:true});
if(s.phase==='victory'){
 const art=await page.locator('.key-art').evaluate(img=>{const r=img.getBoundingClientRect(),scale=Math.max(r.width/img.naturalWidth,r.height/img.naturalHeight),w=r.width/scale,h=r.height/scale;const d=document.querySelector('.result-overlay .dialog').getBoundingClientRect(),a=document.querySelector('.arena-wrap').getBoundingClientRect();return {sourceWidth:img.naturalWidth,sourceHeight:img.naturalHeight,x:(img.naturalWidth-w)/2,y:(img.naturalHeight-h)/2,w,h,dialogFits:d.top>=a.top&&d.bottom<=a.bottom&&d.left>=a.left&&d.right<=a.right};});
 assert.equal(art.sourceWidth,1672);assert.ok(art.x<=1672*.20&&art.x+art.w>=1672*.80);assert.ok(art.y<=941*.15&&art.y+art.h>=941*.77);assert.equal(art.dialogFits,true);checks.victoryKeyArt=art;
 const beforeFallback=await read();await page.locator('.key-art').evaluate(img=>{img.src='data:image/png;base64,bm90LWFuLWltYWdl';});await page.waitForSelector('[data-keyart=fallback]');const afterFallback=await read();assert.equal(afterFallback.elapsed,beforeFallback.elapsed);assert.equal(afterFallback.hp,beforeFallback.hp);checks.victoryImageFailureFallback=true;await page.screenshot({path:OUT+'/victory-keyart-fallback.png',fullPage:true});
}
checks.normalToBoss=s.pattern>=2;checks.bossPatterns=savedCircle&&savedCross;checks.bond=s.skills>0;
checks.victory=s.phase==='victory';
console.log('RESULT',s.phase,s.elapsed,s.hp,s.bossHp);
// Restart from an actual result, then stand still to exercise defeat and reset repeatedly.
if(s.phase==='victory'||s.phase==='defeat'){
 const defeatRuns=[];
 for(let run=0;run<2;run++){
  await page.getByRole('button',{name:'다시 도전'}).click();
  const fresh=await read();assert.equal(fresh.hp,6);assert.equal(fresh.kills,0);assert.equal(fresh.bond,0);assert.equal(fresh.skills,0);assert.equal(fresh.canvasCount,1);
  await page.waitForFunction(()=>window.__DEMO_STATE__?.phase==='defeat',{},{timeout:45000});
  const lost=await read();assert.equal(lost.hp,0);defeatRuns.push({runId:lost.runId,time:lost.elapsed,canvasCount:lost.canvasCount,hits:lost.hits});
  console.log('defeat/restart',run+1,lost.elapsed.toFixed(1));
  if(run===0)await page.screenshot({path:OUT+'/defeat.png',fullPage:true});
 }
 checks.defeat=true;checks.restartFive=defeatRuns;
}
const cutinEvents=await page.evaluate(()=>window.__CUTIN_TRACE__);const active=cutinEvents.filter(e=>e.value==='active');assert.equal(active.length,1,'Only the first actual K in the completed run has an extra cutin');const end=cutinEvents.find(e=>e.value==='idle'&&e.at>active[0].at);checks.cutinVisibleMilliseconds=end?end.at-active[0].at:null;checks.firstCutinOnly=true;const firstClearTrace=await page.evaluate(()=>window.__FIRST_CLEAR_TRACE__);assert.equal(firstClearTrace.filter(e=>e.value==='active').length,1);checks.firstClearOnce=true;checks.firstKReadyAt=completed.firstEncounter.firstSkillReadyAt;assert.equal(legacyTextFindings(await page.content()).length,0);const report={cacheCheck,firstClearTrace,phaseEvidence,kStates,cutinEvents,scenario:process.env.QA_SCENARIO||'victory',date:new Date().toISOString(),browser:browser.version(),channel:process.env.QA_BROWSER||'chrome',checks,completed,wallSeconds:(Date.now()-wallStart)/1000,samples,errors,requests};
fs.writeFileSync(OUT+'/browser-results.json',JSON.stringify(report,null,2));

if(process.env.QA_SCENARIO==='boss-defeat'){assert.equal(completed.phase,'defeat');assert.ok(completed.pattern>=2);assert.ok(completed.elapsed>=75);assert.ok(completed.bossHp>0);}else assert.equal(checks.victory,true,'Actual key-controlled victory required');assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);
console.log('Browser QA passed.');


}finally{await browser.close();}
