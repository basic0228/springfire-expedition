import {route,crosses} from '../src/campaign/stages';
export const D=(a:any,b:any)=>Math.hypot(a.x-b.x,a.y-b.y);
const seg=(p:any,w:any)=>{const dx=w.tx-w.x,dy=w.ty-w.y,t=Math.max(0,Math.min(1,((p.x-w.x)*dx+(p.y-w.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p.x-w.x-dx*t,p.y-w.y-dy*t);};
export function decide(s:any){let goal:any,target:any,interact=false,attack=false,dodge=false;const solids=[...s.map.solids,...s.map.hazards];
 if(s.stage==='P-01'&&!s.flags.includes('ember'))goal=s.map.landmarks.find((l:any)=>l.id==='ember');
 else if(s.stage==='1-2'&&!s.defenseStarted)goal=s.map.landmarks[0];
 else if(s.stage==='1-3'&&s.phase==='approach')goal=s.map.landmarks.find((l:any)=>l.id==='gate');
 else if(s.enemies.length){target=s.enemies.slice().sort((a:any,b:any)=>s.stage==='1-2'?D(a,{x:480,y:355})-D(b,{x:480,y:355}):D(s,a)-D(s,b))[0];attack=true;const range=s.hero===2?175:s.hero===1?42:60;if(D(s,target)>range||crosses(s,target,s.map.solids))goal=target;}
 else if(s.stage==='1-2'){}
 else {goal=s.map.landmarks.find((l:any)=>l.kind!=='entry'&&l.kind!=='exit'&&!s.flags.includes(l.id)&&!(l.kind==='purify'&&s.phase!=='purify'))||s.map.landmarks.find((l:any)=>l.kind==='exit');}
 let v={x:0,y:0};if(goal){if(D(s,goal)<(goal.kind==='exit'?22:42)){interact=goal.kind!=='exit';}else{const r=route(s,goal,solids);while(r.length>1&&D(s,r[0])<4)r.shift();const p=!crosses(s,goal,solids,18)?goal:r[0]||goal;v={x:p.x-s.x,y:p.y-s.y};}}
 for(const e of s.enemies){const w=e.warning;if(!w)continue;const hit=w.kind==='circle'?D(s,{x:w.tx,y:w.ty})<w.r+26:seg(s,w)<w.r+25;if(hit){if(w.kind==='circle')v={x:s.x-w.tx||1,y:s.y-w.ty||1};else {const dx=w.tx-w.x,dy=w.ty-w.y;v={x:-dy,y:dx};if(s.x+Math.sign(v.x)*85<78||s.x+Math.sign(v.x)*85>880||s.y+Math.sign(v.y)*85<190||s.y+Math.sign(v.y)*85>530)v={x:dy,y:-dx};}dodge=w.time<.4&&s.dodgeCd===0;break;}}
 return {v,target,interact,attack,dodge};}
