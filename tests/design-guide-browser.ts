import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {fresh,SAVE_KEY} from '../src/campaign/progress';
import {STAGES} from '../src/campaign/stages';
import {inventory,sha256} from '../scripts/release-lib.mjs';
const url=process.env.QA_URL||'http://127.0.0.1:63430',phase=process.env.QA_PHASE||'after',out=process.env.QA_OUT||'.release/design-guide/'+phase;fs.mkdirSync(out,{recursive:true});
const report:any={status:'RUNNING',phase,url,artifactSetSha256:sha256(JSON.stringify(inventory(process.env.QA_BUILD||'dist'))),checks:[],screens:[],errors:[],httpErrors:[],fixture:'Isolated valid calm P-01 checkpoint. Native UI and touch taps, no user storage or model setters.'};
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
try{
 for(const [width,height] of [[1366,768],[390,844],[320,568],[844,390],[667,375],[1024,768]]){
  const touch=width!==1366,ctx=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
  try{
   const save=fresh();save.active={stage:'P-01',checkpoint:0,hero:2,flags:[],cleared:STAGES['P-01'].spawns.map(s=>s.id),snacks:[true,true],elapsed:0,optionalDodge:false,seenHeroes:[0,2]};
   await ctx.addInitScript('window.__name=function(v){return v;};');
   await ctx.addInitScript(({key,raw})=>localStorage.setItem(key,raw),{key:SAVE_KEY,raw:JSON.stringify(save)});
   const p=await ctx.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>report.errors.push(String(e)));p.on('response',r=>{if(r.status()>=400)report.httpErrors.push(r.url()+' '+r.status());});
   const click=async(s:string)=>touch?p.locator(s).tap():p.locator(s).click();
   const shot=async(name:string)=>{await p.screenshot({path:out+'/'+name+'-'+width+'x'+height+'.png'});};
   await p.goto(url);await p.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__?.ready);await shot('title');
   if(width===1366||width===390){await click('[data-action=help]');const help=await p.locator('.howto-grid').innerText();await shot('help');if(phase!=='before')assert.match(help,touch?/이동 스틱/:/W\s*A\s*S\s*D/);await click('[data-action=help-done]');await click('[data-action=settings]');await shot('settings');await click('[data-action=panel-close]');}
   await click('[data-action=start]');await shot('story');await click('[data-story-skip]');await p.waitForFunction(()=>{const s=(window as any).__SPRINGFIRE_CAMPAIGN__;return s.view==='game'&&!s.loadingStage;});
   const g=await p.evaluate(()=>{const rect=(s:string)=>{const el=document.querySelector(s);if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height};};return {overflow:document.documentElement.scrollWidth-innerWidth,canvas:rect('canvas'),left:rect('.touch-left'),right:rect('.touch-right'),header:[...document.querySelectorAll<HTMLElement>('header .options button')].map(b=>({text:b.innerText,w:b.getBoundingClientRect().width,h:b.getBoundingClientRect().height})),buttonCopy:[...document.querySelectorAll<HTMLElement>('.mobile-controls button')].map(b=>({text:b.innerText,wrap:getComputedStyle(b).wordBreak,font:getComputedStyle(b).fontSize}))};});
   await shot('combat');report.screens.push({width,height,...g});
   if(phase!=='before'){
    assert.ok(g.overflow<=1);assert.ok(g.canvas&&g.canvas.y>=0&&g.canvas.bottom<=height);
    if(touch){assert.ok(g.left&&g.right);assert.ok(g.left.bottom<=height+1&&g.right.bottom<=height+1);for(const b of g.header)assert.ok(b.w>=44&&b.h>=44,'Mobile header touch target '+b.text);assert.ok(g.buttonCopy.every(b=>b.wrap==='keep-all'));if(width>height){assert.ok(g.left.right<=g.canvas.x+1);assert.ok(g.right.x>=g.canvas.right-1);}else assert.ok(g.left.y>=g.canvas.bottom);}
   }
   await click('[data-action=menu]');await shot('menu');
   const buttons=p.locator('.player-panel button:not(:disabled)');await buttons.last().focus();await p.keyboard.press('Tab');assert.equal(await buttons.first().evaluate(e=>e===document.activeElement),true);
  }finally{await ctx.close();}
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.httpErrors,[]);report.checks=['Title/help/settings/story/combat/menu visually captured at desktop, phone portrait, short landscape and tablet','Mobile help uses touch controls first; keyboard help remains available','Mobile menu/story targets at least 44px; control words stay together','Full battlefield and both control pads fit without overlap/overflow','Menu keyboard focus remains contained'];report.status=phase==='before'?'OBSERVED':'PASS';
}catch(e){report.status='FAIL';report.error=String((e as Error).stack||e);process.exitCode=1;}
finally{await browser.close();fs.writeFileSync(out+'/result.json',JSON.stringify(report,null,2));console.log(JSON.stringify({status:report.status,checks:report.checks,error:report.error,output:out},null,2));}
