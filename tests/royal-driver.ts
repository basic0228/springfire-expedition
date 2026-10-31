import {route,crosses,blocked} from '../src/campaign/stages';import {segmentDistance} from '../src/game/expedition';import {riverDecision} from './river-driver';import {D} from './campaign-driver';
export function royalDecision(s:any){if(!s.stage.startsWith('3-'))return {...riverDecision(s),answer:undefined};const walls=s.map.solids;let goal:any,target:any,interact=false,attack=false,dodge=false,answer:number|undefined;
 if(s.royal.puzzleOpen)answer=s.royal.puzzleIndex;
 else if(s.stage==='3-3'){
  if(s.phase==='approach')goal=s.map.landmarks.find((l:any)=>l.id==='guardian-entry');
  else if(s.phase==='purify')goal=s.map.landmarks.find((l:any)=>l.id===(!s.flags.includes('guardian-purify')?'guardian-purify':!s.flags.includes('first-lantern')?'first-lantern':'royal-fire'));
  else {const mob=s.enemies.find((e:any)=>e.type!=='boss'),boss=s.enemies.find((e:any)=>e.type==='boss');if(mob)target=mob;else if(boss?.mode==='open')target=boss;else if(s.royal.shuffleTime===0)target=s.royal.seeds.find((e:any)=>e.real&&!e.used);if(!target)goal={x:400,y:460};}
 }else if(s.enemies.length)target=s.enemies.slice().sort((a:any,b:any)=>D(s,a)-D(s,b))[0];
 else if(s.stage==='3-1')goal=s.map.landmarks.find((l:any)=>l.kind==='travel'&&!s.flags.includes(l.id))||s.map.landmarks.find((l:any)=>l.kind==='star'&&!s.flags.includes(l.id))||s.map.landmarks.find((l:any)=>l.kind==='exit');
 else goal=s.map.landmarks.find((l:any)=>l.kind==='home'&&!s.flags.includes(l.id))||s.map.landmarks.find((l:any)=>l.kind==='stone'&&!s.flags.includes(l.id))||s.map.landmarks.find((l:any)=>l.id===(s.flags.includes('promise-gate')?'exit':'promise-gate'));
 if(target){attack=true;const range=s.hero===2?160:s.hero===1?44.8+(target.r||20)-5:70.4+(target.r||20)-5;if(D(s,target)>range||crosses(s,target,walls))goal=target;}
 let v={x:0,y:0};if(goal){if(D(s,goal)<(goal.kind==='exit'?20:goal.kind?37:12))interact=!!goal.kind&&goal.kind!=='exit';else{const path=route(s,goal,walls);while(path.length>1&&D(s,path[0])<4)path.shift();const p=!crosses(s,goal,walls,18)?goal:path[0]||goal;v={x:p.x-s.x,y:p.y-s.y};}}
 const boss=s.enemies.find((e:any)=>e.type==='boss');if(boss?.mode==='warning'&&s.royal.fanLines.some((l:any)=>segmentDistance(s,l.a,l.b)<55)){
  const choices=[];for(let a=0;a<Math.PI*2;a+=Math.PI/8){const p={x:s.x+Math.cos(a)*90,y:s.y+Math.sin(a)*90};if(!blocked(p,walls,20)&&!crosses(s,p,walls,16))choices.push(p);}const best=choices.sort((a,b)=>Math.min(...s.royal.fanLines.map((l:any)=>segmentDistance(b,l.a,l.b)))-Math.min(...s.royal.fanLines.map((l:any)=>segmentDistance(a,l.a,l.b))))[0];if(best){v={x:best.x-s.x,y:best.y-s.y};dodge=boss.timer<.4&&s.dodgeCd===0;interact=false;}
 }
 for(const e of s.enemies){const w=e.warning;if(!w)continue;const hit=w.kind==='circle'?D(s,{x:w.tx,y:w.ty})<w.r+27:segmentDistance(s,{x:w.x,y:w.y},{x:w.tx,y:w.ty})<w.r+25;if(hit){const dx=w.tx-w.x,dy=w.ty-w.y;v=w.kind==='circle'?{x:s.x-w.tx||1,y:s.y-w.ty||1}:{x:-dy,y:dx};if(blocked({x:s.x+Math.sign(v.x)*70,y:s.y+Math.sign(v.y)*70},walls,20))v={x:-v.x,y:-v.y};dodge=w.time<.4&&s.dodgeCd===0;interact=false;break;}}
 return {v,target,interact,attack,dodge,answer};
}
