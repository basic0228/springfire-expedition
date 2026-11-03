import {enterPromiseChoices} from './promise-ui-driver';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium,type Page,type BrowserContext} from 'playwright';
import {fresh,decode,SAVE_KEY,type Save} from '../src/campaign/progress';
import {STAGES,IMPLEMENTED,route,crosses,type StageId} from '../src/campaign/stages';
import {inventory,sha256} from '../scripts/release-lib.mjs';

const url=process.env.QA_URL||'http://127.0.0.1:63430',out=process.env.QA_OUT||'.release/story-dialog';fs.mkdirSync(out,{recursive:true});
const result:any={status:'RUNNING',checks:[],screens:[],errors:[],httpErrors:[],artifactSetSha256:sha256(JSON.stringify(inventory(process.env.QA_BUILD||'dist'))),fixture:'Isolated empty storage or validated checkpoint saves. Real visible UI, movement and interaction; no runtime setters.'};
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});let ctx:BrowserContext|undefined,p:Page;
const read=()=>p.evaluate(()=>(window as any).__SPRINGFIRE_CAMPAIGN__);
function checkpoint(id:StageId,flags:string[],cp:number):Save{
 const save=fresh();for(const k of IMPLEMENTED.slice(0,IMPLEMENTED.indexOf(id)))save.records[k]={clears:1,optional:false,bestSeconds:60};
 save.active={stage:id,checkpoint:cp,hero:0,flags,cleared:STAGES[id].spawns.map(s=>s.id),snacks:[true,true],elapsed:0,optionalDodge:false,seenHeroes:[0]};
 assert.equal(decode(JSON.stringify(save)).valid,true);return save;
}
async function open(save=fresh(),width=1366,height=768,touch=false){
 await ctx?.close();ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
 await ctx.addInitScript('window.__name=function(v){return v;};');
 await ctx.addInitScript(({key,raw})=>{if(!sessionStorage.getItem('story-fixture')){localStorage.setItem(key,raw);sessionStorage.setItem('story-fixture','1');}},{key:SAVE_KEY,raw:JSON.stringify(save)});
 p=await ctx.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>result.errors.push(String(e)));p.on('response',r=>{if(r.status()>=400)result.httpErrors.push(r.url()+' '+r.status());});
 await p.goto(url);await p.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__?.ready);
}
async function skip(){for(let n=0;n<40&&(await read()).conversation;n++)await p.locator('[data-story-skip]').click();}
async function start(){await p.locator('[data-action=start]').click();await skip();await p.waitForFunction(()=>{const s=(window as any).__SPRINGFIRE_CAMPAIGN__;return s.view==='game'&&!s.loadingStage&&!s.paused;});}
async function capture(name:string){
 await p.waitForTimeout(100);const g=await p.evaluate(()=>{const rect=(q:string)=>{const r=document.querySelector(q)!.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};const primary=document.querySelector('[data-story-next],[data-story-finish]');let contrast:number|null=null;if(primary){const css=getComputedStyle(primary),luminance=(color:string)=>{const rgb=color.match(/[\d.]+/g)!.slice(0,3).map(Number).map(n=>{const c=n/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;});return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;};const a=luminance(css.color),b=luminance(css.backgroundColor);contrast=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);}return {w:innerWidth,h:innerHeight,overflow:document.documentElement.scrollWidth-innerWidth,window:rect('.story-window'),portrait:rect('.story-portrait-frame'),image:rect('.story-speaker-image'),nameplate:rect('.story-nameplate'),copy:rect('.story-scroll'),next:primary?rect('[data-story-next],[data-story-finish]'):null,contrast};});
 assert.ok(g.overflow<=1);assert.ok(g.window.x>=0&&g.window.right<=g.w);assert.ok(g.window.bottom<=g.h&&g.window.bottom>=g.h-34);assert.ok(g.portrait.y>=0);assert.ok(g.image.x>=g.portrait.x-1&&g.image.right<=g.portrait.right+1&&g.image.y>=g.portrait.y-1&&g.image.bottom<=g.portrait.bottom+1,'The full atlas portrait must fit inside its clipping frame');assert.ok(g.portrait.x<g.copy.x);assert.ok(g.nameplate.y>=g.portrait.bottom-1);assert.ok(g.copy.right<=g.window.right);if(g.next){assert.ok(g.next.y>=0&&g.next.bottom<=g.h);assert.ok(g.contrast!>=4.5,'Next/start text contrast, including hovered/tapped state');}
 await p.screenshot({path:out+'/'+name+'.png'});result.screens.push({name,...g});
}
async function walk(goal:{x:number,y:number}){
 const start=Date.now();let held=new Set<string>();
 try{while(Date.now()-start<20000){const s=await read();if(s.conversation)return;if(Math.hypot(goal.x-s.x,goal.y-s.y)<16)return;const walls=[...s.map.solids,...s.map.hazards],path=route(s,goal,walls);while(path.length>1&&Math.hypot(s.x-path[0].x,s.y-path[0].y)<5)path.shift();const q=crosses(s,goal,walls,18)?path[0]||goal:goal,next=new Set<string>();if(q.x>s.x+2)next.add('d');if(q.x<s.x-2)next.add('a');if(q.y>s.y+2)next.add('s');if(q.y<s.y-2)next.add('w');for(const k of held)if(!next.has(k))await p.keyboard.up(k);for(const k of next)if(!held.has(k))await p.keyboard.down(k);held=next;await p.waitForTimeout(50);}throw Error('Walk timeout');}finally{for(const k of held)await p.keyboard.up(k);}
}
try{
 await open();await p.locator('[data-action=start]').click();assert.equal((await read()).conversation.mode,'intro');assert.equal(await p.locator('.story-nameplate').innerText(),'재콩');assert.match(await p.locator('.story-scenery').getAttribute('style')||'',/forest/);
 await p.locator('[data-story-next]').click();assert.equal(await p.locator('.story-nameplate').innerText(),'호담');await capture('intro-desktop');
 const frozen=await read();await p.keyboard.press('j');await p.keyboard.press('w');await p.waitForTimeout(200);assert.equal((await read()).elapsed,frozen.elapsed);assert.deepEqual((await read()).progress,frozen.progress);
 await p.keyboard.press('ArrowLeft');assert.equal((await read()).conversation.index,0);await p.keyboard.press('ArrowRight');assert.equal((await read()).conversation.index,1);
 const buttons=p.locator('.story-window button:not(:disabled)');await buttons.last().focus();await p.keyboard.press('Tab');assert.equal(await buttons.first().evaluate(e=>e===document.activeElement),true);await buttons.first().focus();await p.keyboard.press('Shift+Tab');assert.equal(await buttons.last().evaluate(e=>e===document.activeElement),true);
 result.checks.push('Intro uses the selected stage scenery; speaker portrait/name follow dialogue; keyboard navigation/focus stay inside; world and progress are frozen');
 for(const [w,h] of [[390,844],[320,568],[844,390],[667,375]]){await open(fresh(),w,h,true);await p.locator('[data-action=start]').tap();await p.locator('[data-story-next]').tap();await capture('intro-'+w+'x'+h);await p.locator('[data-story-next]').tap();assert.match(await p.locator('[data-result=story-text]').innerText(),/조사 버튼/);await capture('mission-'+w+'x'+h);await p.locator('[data-story-finish]').tap();await p.waitForFunction(()=>{const s=(window as any).__SPRINGFIRE_CAMPAIGN__;return s.view==='game'&&!s.loadingStage;});assert.equal((await read()).conversation,null);}
 result.checks.push('Portrait phones including 320px and short landscape keep portrait, nameplate, dialogue and next/start controls visible; mobile mission text names touch buttons');
 await open(checkpoint('P-01',['ember','lamp-a','lamp-b','lamp-c'],1));await start();await p.locator('[data-action=story-replay]').click();assert.equal(await p.locator('.story-scenery').count(),0);assert.equal(await p.locator('.arena>.overlay').count(),0);assert.ok((await read()).paused);await capture('paused-field-dialogue');await p.keyboard.press('Escape');assert.equal((await read()).conversation,null);assert.equal((await read()).paused,false);
 await walk({x:870,y:190});await p.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__.conversation?.mode==='clear');assert.equal(await p.locator('.story-nameplate').innerText(),'여울');await capture('clear-dialogue');const progress=(await read()).progress;await p.locator('[data-story-next]').click();assert.equal(await p.locator('.story-nameplate').innerText(),'솔깃');await p.locator('[data-story-next]').click();await p.locator('[data-story-finish]').click();assert.deepEqual((await read()).progress,progress);assert.equal((await read()).phase,'ending');
 result.checks.push('In-play dialogue shows the paused battlefield and resumes; real exit completion opens clear dialogue, changes speaker and preserves earned rewards on finish');
 await open(checkpoint('3-2',['stone-mountain','stone-water','stone-star'],3),390,844,true);await start();await walk({x:835,y:340});
 // Use keyboard hold to trigger the same mission interaction, then operate the actual answer buttons.
 await p.keyboard.down('e');await p.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__.conversation?.mode==='puzzle');await p.keyboard.up('e');await enterPromiseChoices(p);assert.equal(await p.locator('[data-puzzle-content]').evaluate(e=>e===document.activeElement),true);await p.keyboard.press('Space');await p.waitForTimeout(200);assert.equal((await read()).conversation.mode,'puzzle');assert.equal((await read()).royal.puzzleIndex,0);await p.locator('.promise-notebook summary').tap();await p.locator('[data-puzzle-content]').evaluate(e=>e.scrollTop=0);await capture('puzzle-portrait');for(const i of [0,1,2])await p.locator('[data-answer="'+i+'"]').tap();assert.ok((await read()).flags.includes('promise-gate'));await p.locator('[data-story-finish]').tap();assert.equal((await read()).conversation,null);
 result.checks.push('Mission puzzle retains ordered clues, reachable touch answers, gate completion and explicit continue');
 const ending=checkpoint('4-2',['final-entry','release-fire'],2);ending.records['4-2']={clears:1,optional:true,bestSeconds:120};ending.options.reduced=true;
 await open(ending);await p.locator('[data-action=journey]').click();await p.locator('[data-story-stage="4-2"]').click();for(let i=0;i<20&&!(await p.locator('[data-result=farewell-scene]').count());i++)await p.locator('[data-story-next]').click();assert.equal(await p.locator('[data-result=farewell-scene]').count(),1);assert.equal(await p.locator('.story-nameplate').innerText(),'호담');assert.equal(await p.locator('.farewell-scene').evaluate(e=>getComputedStyle(e,'::before').animationName),'none');await capture('ending-farewell');const before=(await read()).progress;await skip();assert.deepEqual((await read()).progress,before);
 result.checks.push('Ending replay retains farewell scenes, speaker/name, reduced motion and unchanged progress');
 assert.deepEqual(result.errors,[]);assert.deepEqual(result.httpErrors,[]);result.status='PASS';
}catch(e){result.status='FAIL';result.error=String((e as Error).stack||e);if(p!){result.state=await read().catch(()=>null);await p.screenshot({path:out+'/failure.png'}).catch(()=>{});}process.exitCode=1;}
finally{await browser.close();fs.writeFileSync(out+'/result.json',JSON.stringify(result,null,2));console.log(JSON.stringify({...result,state:result.state?{stage:result.state.stage,conversation:result.state.conversation}:undefined},null,2));}
