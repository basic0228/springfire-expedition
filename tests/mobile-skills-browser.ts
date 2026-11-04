import fs from 'node:fs';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {fresh,decode,SAVE_KEY} from '../src/campaign/progress';
import {IMPLEMENTED,STAGES} from '../src/campaign/stages';
import {TouchDriver} from './touch-driver';

const url=process.env.QA_URL||'http://127.0.0.1:63430';
const out=process.env.QA_OUT||'.release/mobile-skills';fs.mkdirSync(out,{recursive:true});
const result={status:'RUNNING',checks:[] as string[],errors:[] as string[],httpErrors:[] as string[],fixture:'Isolated valid unlocked saves with will=100; native touch only. These fixtures are not earned campaign progress.',error:''};
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-features=SyntheticPointerActions']});
try{
 for(const hero of [0,1,2] as const){
  const save=fresh();
  for(const id of IMPLEMENTED.slice(0,IMPLEMENTED.indexOf('3-3')+1))save.records[id]={clears:1,optional:false,bestSeconds:60};
  save.will=100;
  save.active={stage:'P-01',checkpoint:0,hero,flags:[],cleared:STAGES['P-01'].spawns.map(s=>s.id),snacks:[true,true],elapsed:0,optionalDodge:false,seenHeroes:[hero]};
  assert.equal(decode(JSON.stringify(save)).valid,true);
  const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  try{
   await context.addInitScript('window.__name=function(v){return v;};');
   await context.addInitScript(({key,raw})=>localStorage.setItem(key,raw),{key:SAVE_KEY,raw:JSON.stringify(save)});
   const p=await context.newPage(),driver=new TouchDriver(p,await context.newCDPSession(p));
   const read=()=>p.evaluate(()=>(window as any).__SPRINGFIRE_CAMPAIGN__);
   p.on('pageerror',e=>result.errors.push(String(e)));p.on('response',r=>{if(r.status()>=400)result.httpErrors.push(r.url()+' '+r.status());});
   await p.goto(url);await p.waitForFunction(()=>(window as any).__SPRINGFIRE_CAMPAIGN__?.ready);
   await p.locator('[data-action=start]').tap();
   for(let i=0;i<30&&(await read()).conversation;i++)await p.locator('[data-story-skip]').tap();
   await p.waitForFunction(()=>{const s=(window as any).__SPRINGFIRE_CAMPAIGN__;return s.view==='game'&&!s.paused&&!s.loadingStage;});
   assert.equal((await read()).hero,hero);
   await driver.movement({x:1,y:0});await driver.aim('[data-touch=extra]',{x:0,y:-1});
   let s=await read();assert.ok([s.shoutCd,s.waveCd,s.fanCd][hero]>0);assert.ok(s.touchInput.move.x>.9);await driver.releaseAll();
   const button=await driver.center('[data-touch=ultimate]'),cancel=await driver.center('[data-touch=cancel]');
   await driver.down(2,button);await driver.drag(2,cancel);await driver.up(2);
   assert.equal((await read()).will,100);assert.equal((await read()).ultimateUses[hero],0);
   const before=await read();await driver.aim('[data-touch=ultimate]',{x:0,y:-1},24);s=await read();
   assert.equal(s.will,0);assert.equal(s.ultimateUses[hero],1);assert.equal(s.progress.will,0);
   if(hero===0){assert.ok(s.royal.dash.face.y<-.99);assert.ok(Math.abs(s.royal.dash.face.x)<.01);}
   if(hero===1)assert.equal(s.shield,30);
   if(hero===2){assert.ok(Math.abs(s.royal.rain.at.x-before.x)<1);assert.ok(Math.abs(s.royal.rain.at.y-(before.y-96))<1);}
   await p.screenshot({path:out+'/hero-'+hero+'.png',fullPage:true});
   result.checks.push('Hero '+hero+': extra skill while moving; ultimate cancel preserves will; release fires once with correct effect and saves resource use');
  }finally{await context.close();}
 }
 assert.deepEqual(result.errors,[]);assert.deepEqual(result.httpErrors,[]);result.status='PASS';
}catch(e){result.status='FAIL';result.error=String((e as Error).stack||e);process.exitCode=1;}
finally{await browser.close();fs.writeFileSync(out+'/result.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));}
