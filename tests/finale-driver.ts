import {route,crosses,blocked} from '../src/campaign/stages';import {segmentDistance} from '../src/game/expedition';import {royalDecision} from './royal-driver';import {D} from './campaign-driver';
export function finaleDecision(s:any){if(!s.stage.startsWith('4-'))return royalDecision(s);const walls=s.map.solids;let goal:any,target:any,interact=false,attack=false,dodge=false;
 if(s.stage==='4-1'){
  if(!s.flags.includes('mount-defense'))goal=s.map.landmarks.find((l:any)=>l.id==='mount-defense');
  else if(s.enemies.length){target=s.enemies.slice().sort((a:any,b:any)=>Number(b.objective)-Number(a.objective)||(s.finale.mountLeg===0?D(a,s.finale.lantern)-D(b,s.finale.lantern):D(s,a)-D(s,b)))[0];}
  else if(s.finale.defenseDone&&!s.flags.includes('mount-knot-a'))goal=s.map.landmarks.find((l:any)=>l.id===(!s.flags.includes('rest-a')?'rest-a':'mount-knot-a'));
  else if(s.finale.mountLeg===1)goal=s.map.landmarks.find((l:any)=>l.id===(!s.flags.includes('rest-b')?'rest-b':'mount-knot-b'));
  else if(s.finale.mountLeg>=2)goal=s.map.landmarks.find((l:any)=>(l.kind==='restlamp'||l.kind==='mountrecord')&&!s.flags.includes(l.id))||s.map.landmarks.find((l:any)=>l.id===(s.flags.includes('mount-knot-c')?'exit':'mount-knot-c'));
 }else{
  if(s.phase==='approach')goal=s.map.landmarks.find((l:any)=>l.id==='final-entry');
  else if(s.phase==='purify'&&!s.finale.epilogue)goal=s.map.landmarks.find((l:any)=>l.id==='release-fire');
  else if(s.finale.epilogue)goal=s.map.landmarks.find((l:any)=>l.kind==='farewell'&&!s.flags.includes(l.id))||s.map.landmarks.find((l:any)=>l.kind==='villagelamp'&&!s.flags.includes(l.id))||s.map.landmarks.find((l:any)=>l.id==='ending-close');
  else{const b=s.enemies.find((e:any)=>e.type==='boss');if(b?.mode==='open')target=b;else if(s.finale.bossPhase===2&&s.finale.knots<3){goal=s.map.landmarks.filter((l:any)=>l.kind==='fearknot'&&!s.flags.includes(l.id)).sort((a:any,b:any)=>D(s,a)-D(s,b))[0];}else goal={x:440,y:460};}
 }
 if(target){attack=true;const range=s.hero===2?160:s.hero===1?44.8+target.r-5:70.4+target.r-5;if(D(s,target)>range||crosses(s,target,walls))goal=target;}
 let v={x:0,y:0};if(goal){if(D(s,goal)<(goal.kind==='exit'?20:goal.kind?34:14)){interact=!!goal.kind&&goal.kind!=='exit'&&(goal.kind!=='fearknot'||s.finale.knotWindow>0);}else{const path=route(s,goal,walls);while(path.length>1&&D(s,path[0])<4)path.shift();const p=!crosses(s,goal,walls,18)?goal:path[0]||goal;v={x:p.x-s.x,y:p.y-s.y};}}
 const danger=s.finale.danger;if(danger){const angle=(p:any)=>Math.abs(Math.atan2(Math.sin(Math.atan2(p.y-danger.y,p.x-danger.x)-danger.angle),Math.cos(Math.atan2(p.y-danger.y,p.x-danger.x)-danger.angle))),unsafe=danger.kind==='wave'?D(s,danger)<danger.r+35:D(s,danger)<danger.range+35&&angle(s)<danger.half+.2;if(unsafe){if(danger.kind==='wave')v={x:s.x-danger.x||1,y:s.y-danger.y||1};else{const choices=[];for(let t=0;t<Math.PI*2;t+=Math.PI/8){const p={x:s.x+Math.cos(t)*155,y:s.y+Math.sin(t)*155};if(!blocked(p,walls,18)&&!crosses(s,p,walls,16))choices.push(p);}const score=(p:any)=>D(p,danger)>danger.range+25?10+(D(p,danger)-danger.range)/100:angle(p)-danger.half;const p=choices.sort((a,b)=>score(b)-score(a))[0];if(p)v={x:p.x-s.x,y:p.y-s.y};}interact=false;dodge=danger.time<.45&&s.dodgeCd===0;}}
 for(const e of s.enemies){const w=e.warning;if(!w)continue;const hit=w.kind==='circle'?D(s,{x:w.tx,y:w.ty})<w.r+27:segmentDistance(s,{x:w.x,y:w.y},{x:w.tx,y:w.ty})<w.r+25;if(hit){const dx=w.tx-w.x,dy=w.ty-w.y;v=w.kind==='circle'?{x:s.x-w.tx||1,y:s.y-w.ty||1}:{x:-dy,y:dx};if(blocked({x:s.x+Math.sign(v.x)*70,y:s.y+Math.sign(v.y)*70},walls,18))v={x:-v.x,y:-v.y};interact=false;dodge=w.time<.4&&s.dodgeCd===0;break;}}
 return {v,target,interact,attack,dodge,answer:undefined};
}
