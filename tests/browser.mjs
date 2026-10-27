import {chromium} from 'playwright';import fs from 'node:fs';import assert from 'node:assert/strict';
const out='.release/browser';fs.mkdirSync(out,{recursive:true});let log='';for(let i=0;i<50;i++){if(fs.existsSync('.release/preview.out.log'))log=fs.readFileSync('.release/preview.out.log','utf8');if(log.includes('http://127.0.0.1:'))break;await new Promise(r=>setTimeout(r,100));}const url=process.env.QA_URL||log.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];if(!url)throw Error('No own preview URL');
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
const result={status:'RUNNING',url,checks:{},errors:[],requests:[],phases:[],screens:[],defenseFailure:null,bossFailure:null,finished:null};
let page;
function D(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function seg(p,w){const dx=w.tx-w.x,dy=w.ty-w.y,t=Math.max(0,Math.min(1,((p.x-w.x)*dx+(p.y-w.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-w.x-dx*t,p.y-w.y-dy*t);}
try{
 const context=await browser.newContext({viewport:{width:1440,height:1100},serviceWorkers:'block'});page=await context.newPage();
 page.on('pageerror',e=>result.errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')result.errors.push(m.text());});page.on('response',r=>{if(r.status()>=400)result.requests.push({url:r.url(),status:r.status()});});
 await page.goto(url);await page.waitForFunction(()=>window.__SPRINGFIRE_STATE__?.ready);const read=()=>page.evaluate(()=>window.__SPRINGFIRE_STATE__);
 for(const [width,height] of [[1440,1100],[1024,768],[768,1024],[600,900],[375,812]]){await page.setViewportSize({width,height});await page.screenshot({path:out+'/title-'+width+'.png',fullPage:true});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));result.screens.push(width);}
 await page.setViewportSize({width:1440,height:1100});await page.getByRole('button',{name:'전장으로 →'}).click();await page.waitForFunction(()=>!window.__SPRINGFIRE_STATE__.paused);
 let s=await read();const x=s.x,t0=s.elapsed;await page.keyboard.down('d');await page.waitForFunction(t=>window.__SPRINGFIRE_STATE__.elapsed>=t+.5,t0);await page.keyboard.up('d');result.movementState=await read();assert.ok(result.movementState.x>x+30);result.checks.movement=true;
 await page.keyboard.press('Space');await page.waitForFunction(()=>window.__SPRINGFIRE_STATE__.dodges>0);result.checks.dodge=true;
 for(const h of [0,1,2]){if(h!==0){await page.waitForFunction(()=>window.__SPRINGFIRE_STATE__.switchCd===0);await page.keyboard.press(String(h+1));}for(let tries=0;tries<25&&(await read()).skills[h]===0;tries++){const q=await read();if(!['approach','defense','boss'].includes(q.phase))throw Error('Skill check reached terminal state');await page.keyboard.press('k');await page.waitForTimeout(150);}const q=await read();console.log('SKILL_CHECK',h,'active',q.hero,'counts',q.skills);assert.ok(q.skills[h]>0);}
 result.checks.allThreeSkills=true;s=await read();assert.equal(s.hero,2);assert.ok(s.shield>0||s.shieldTime===0);assert.equal(s.muted,true);
 await page.keyboard.press('Escape');await page.waitForFunction(()=>window.__SPRINGFIRE_STATE__.paused);s=await read();await page.waitForTimeout(300);assert.equal((await read()).elapsed,s.elapsed);await page.getByRole('button',{name:'계속하기',exact:true}).last().click();result.checks.pause=true;
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await page.waitForFunction(()=>window.__SPRINGFIRE_STATE__.paused);await page.getByRole('button',{name:'계속하기',exact:true}).last().click();result.checks.syntheticBlur=true;
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await page.waitForFunction(()=>window.__SPRINGFIRE_STATE__.paused);await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});await page.getByRole('button',{name:'계속하기',exact:true}).last().click();result.checks.syntheticHidden=true;
 const held=new Set();async function keys(set){for(const k of [...held])if(!set.has(k)){await page.keyboard.up(k);held.delete(k);}for(const k of set)if(!held.has(k)){await page.keyboard.down(k);held.add(k);}}
 let defenseFailed=false,bossFailed=false,phase='',sectionStart=Date.now(),lastPrint=0;const start=Date.now();
 while(Date.now()-start<780000){
 s=await read();if(s.phase!==phase){phase=s.phase;sectionStart=Date.now();result.phases.push({phase,elapsed:s.elapsed,hp:s.hp,lantern:s.lantern,checkpoint:s.checkpoint});console.log('PHASE',phase,'t',s.elapsed.toFixed(1),'HP',s.hp,'lamp',s.lantern);await page.screenshot({path:out+'/phase-'+phase+'-'+result.phases.length+'.png',fullPage:true});}
 if(Date.now()-lastPrint>20000){console.log('PROGRESS',s.phase,s.elapsed.toFixed(1),'HP',s.hp,'lamp',s.lantern,'enemies',s.enemies.length);lastPrint=Date.now();}
 if(s.phase==='ending'){result.finished={elapsed:s.elapsed,hp:s.hp,kills:s.kills,skills:s.skills,retries:s.retries,bossPatterns:s.bossPatterns};await keys(new Set());await page.screenshot({path:out+'/ending.png',fullPage:true});break;}
 if(s.phase==='failed'){await keys(new Set());if(s.checkpoint===1&&!defenseFailed){defenseFailed=true;result.defenseFailure=s.failedReason;}else if(s.checkpoint===2&&!bossFailed){bossFailed=true;result.bossFailure=s.failedReason;}else throw Error('Unexpected failure: '+s.failedReason+' at cp'+s.checkpoint);const t=Date.now();await page.getByRole('button',{name:'체크포인트에서 다시'}).click();await page.waitForFunction(()=>window.__SPRINGFIRE_STATE__.phase!=='failed');result.checks.fastRetryMs=Date.now()-t;continue;}
 if(s.paused){await keys(new Set());await page.getByRole('button',{name:'계속하기',exact:true}).last().click();continue;}
 let target,attack=true,danger=null,v={x:0,y:0};
 if(s.phase==='approach'&&s.enemies.length===0||s.phase==='purify'||s.phase==='defense'&&!s.defenseStarted){target=s.target;attack=false;if(D(s,target)<65){await keys(new Set());await page.keyboard.press('e');await page.waitForTimeout(100);continue;}}
 else if(s.phase==='defense'&&!defenseFailed){target={x:80,y:530};attack=false;}
 else if(s.phase==='boss'&&!bossFailed){target=s.enemies[0];attack=false;}
 else {
 target=s.enemies.slice().sort((a,b)=>s.phase==='defense'?D(a,{x:480,y:355})-D(b,{x:480,y:355}):D(s,a)-D(s,b))[0];
 if(!target){await keys(new Set());await page.waitForTimeout(80);continue;}
 const range=s.hero===2?185:s.hero===1?42:62;
 if(D(s,target)>range){v={x:target.x-s.x,y:target.y-s.y};}
 for(const e of s.enemies){const w=e.warning;if(!w)continue;const hit=w.kind==='circle'?Math.hypot(s.x-w.tx,s.y-w.ty)<w.r+28:seg(s,w)<w.r+25;
 if(hit){danger=w;if(w.kind==='circle')v={x:s.x-w.tx||1,y:s.y-w.ty||1};else{const dx=w.tx-w.x,dy=w.ty-w.y;v={x:-dy,y:dx};if(s.x+Math.sign(v.x)*90<70||s.x+Math.sign(v.x)*90>890||s.y+Math.sign(v.y)*90<180||s.y+Math.sign(v.y)*90>540)v={x:dy,y:-dx};}break;}}
 }
 if(target&&!attack){v=D(s,target)>30?{x:target.x-s.x,y:target.y-s.y}:{x:0,y:0};}
 const set=new Set();if(v.x>9)set.add('d');if(v.x< -9)set.add('a');if(v.y>9)set.add('s');if(v.y< -9)set.add('w');if(attack)set.add('j');await keys(set);
 if(target&&attack){const box=await page.locator('canvas').boundingBox();await page.mouse.move(box.x+target.x/960*box.width,box.y+target.y/600*box.height);if(s.skillCd[s.hero]===0)await page.keyboard.press('k');}
 if(danger&&danger.time<.4&&s.dodgeCd===0)await page.keyboard.press('Space');
 await page.waitForTimeout(95);
 }
 assert.ok(result.finished,'Ending not reached');assert.ok(defenseFailed&&bossFailed);
 result.checks.defenseSuccessAndFailure=true;result.checks.bossVictoryDefeatAndPurify=true;result.checks.checkpoints=true;
 await page.getByRole('button',{name:'처음부터 다시 원정'}).click();await page.waitForFunction(()=>window.__SPRINGFIRE_STATE__.phase==='approach'&&window.__SPRINGFIRE_STATE__.round===0);assert.equal((await read()).canvasCount,1);result.checks.replay=true;
 assert.equal(result.errors.length,0);assert.equal(result.requests.length,0);result.status='PASS';
}catch(e){result.status='FAIL';result.failure=String(e.stack||e);result.failureState=await page?.evaluate(()=>{const s=window.__SPRINGFIRE_STATE__;return s?{phase:s.phase,hero:s.hero,skills:s.skills,stun:s.stun,dodgeLeft:s.dodgeLeft,paused:s.paused,hp:s.hp,elapsed:s.elapsed}:null;}).catch(()=>null);process.exitCode=1;if(page)await page.screenshot({path:out+'/failure.png',fullPage:true}).catch(()=>{});}
finally{await browser.close();result.browserClosed=true;fs.writeFileSync(out+'/result.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));}
