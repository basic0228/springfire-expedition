import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import {Expedition,type Hero,segmentDistance,dist} from '../src/game/expedition';
// During defense prioritize enemies actually attacking the lantern; approaching
// attacks now move continuously, so distance alone is not a reliable threat order.
const results=[];for(const hero of [0,1,2] as Hero[]){const m=new Expedition();m.hero=hero;let steps=0;const changes=[];let prev='';for(;steps<60000&&m.playing;steps++){if(m.phase!==prev){prev=m.phase;changes.push({phase:prev,t:m.elapsed,hp:m.hp,lamp:m.lantern});}let target:any=m.enemies.slice().sort((a,b)=>m.phase==='defense'?Number(b.objective)-Number(a.objective)||dist(a,{x:480,y:355})-dist(b,{x:480,y:355}):dist(m,a)-dist(m,b))[0],v={x:0,y:0},attack=true;
if((m.phase==='approach'&&!m.enemies.length)||(m.phase==='defense'&&!m.defenseStarted)||m.phase==='purify'){target=m.target;attack=false;if(dist(m,target)<60)m.interact();}
if(target&&dist(m,target)>(attack?(hero===2?180:hero===1?42:60):25))v={x:target.x-m.x,y:target.y-m.y};
for(const e of m.enemies){const w=e.warning;if(!w)continue;const danger=w.kind==='circle'?Math.hypot(m.x-w.tx,m.y-w.ty)<w.r+24:segmentDistance(m,{x:w.x,y:w.y},{x:w.tx,y:w.ty})<w.r+24;if(danger){if(w.kind==='circle')v={x:m.x-w.tx||1,y:m.y-w.ty||1};else{v={x:-(w.ty-w.y),y:w.tx-w.x};if(m.x+Math.sign(v.x)*70<65||m.x+Math.sign(v.x)*70>895||m.y+Math.sign(v.y)*70<175||m.y+Math.sign(v.y)*70>545)v={x:-v.x,y:-v.y};}if(w.time<.3)m.dodge(v);break;}}
m.step(.02,{...v,attack,aim:target});}
results.push({hero,phase:m.phase,hp:m.hp,lamp:m.lantern,elapsed:m.elapsed,kills:m.kills,changes});}
fs.mkdirSync('.release',{recursive:true});fs.writeFileSync('.release/solo-model.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results,null,2));


for(const r of results)test('solo basic-only full campaign hero '+r.hero,()=>assert.equal(r.phase,'ending'));
