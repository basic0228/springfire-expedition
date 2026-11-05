import {effectDuration,effectSound,FEEDBACK_LIMITS} from './combat-feedback';
export type Hero=0|1|2;
export type Phase='approach'|'defense'|'boss'|'purify'|'ending'|'failed';
export const CELL=32;
export const RULES={hp:120,lantern:100,switchCd:3,dodgeCd:1.6,dodgeTime:.24,dodgeInvuln:.2,dodgeDistance:3*CELL,defenseTime:60,bossHp:500,hitGrace:.65,stun:.35,aimCone:.55,arena:{left:65,right:895,top:175,bottom:545}} as const;
export const HEROES=[
 {name:'호담',animal:'호랑이',role:'창 · 넓은 반격',speed:3.4,damage:16,attackCd:.65,range:2.2,skill:'볕가르기',skillCd:7,skillDamage:32,skillRange:3,passive:'피격 경직 20% 감소'},
 {name:'여울',animal:'수달',role:'방패 · 팀 보호',speed:3.2,damage:12,attackCd:.7,range:1.4,skill:'방울막',skillCd:10,skillDamage:0,skillRange:0,passive:'보호막 중 이동 10% 증가'},
 {name:'솔깃',animal:'참새',role:'활 · 약점 표식',speed:3.8,damage:11,attackCd:.55,range:7,skill:'별점 화살',skillCd:6,skillDamage:18,skillRange:8,passive:'교대 후 첫 화살 1명 추가 관통'}
] as const;
export type Point={x:number,y:number};
export type Warning={kind:'circle'|'line',x:number,y:number,tx:number,ty:number,r:number,time:number,total:number};
export type Enemy={id:number,serial?:number,type:'soot'|'shield'|'boss'|'archer',x:number,y:number,hp:number,max:number,r:number,face:Point,wait:number,warning:Warning|null,open:number,stun:number,mark:number,mode:'walk'|'warning'|'active'|'open',timer:number,pattern:number,chain:number,hitDone:boolean,objective:boolean,push?:Point&{left:number}};
export type Arrow={id:number,x:number,y:number,dx:number,dy:number,left:number,damage:number,skill:boolean,pierce:number,hit:number[],group?:string,groupHit?:number[],marks?:boolean};
export type Effect={id:number,kind:'hit'|'slash'|'arrow'|'shield'|'switch'|'purify'|'hurt',x:number,y:number,time:number,angle:number,text?:string,hero?:Hero,skill?:boolean,damage?:number,blocked?:boolean,absorbed?:number,targetId?:number,targetRadius?:number};
export type Input={x:number,y:number,attack?:boolean,aim?:Point,interact?:boolean};
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export const dist=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y);
export function direction(a:Point,b:Point):Point {const d=dist(a,b)||1;return {x:(b.x-a.x)/d,y:(b.y-a.y)/d};}
export function segmentDistance(p:Point,a:Point,b:Point){const dx=b.x-a.x,dy=b.y-a.y;const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t);}
export class Expedition{
 phase:Phase='approach';hero:Hero=0;x=155;y=425;face:Point={x:1,y:0};hp=120;shield=0;shieldTime=0;stun=0;hurtGrace=0;
 attackCd=0;skillCd=[0,0,0];switchCd=0;dodgeCd=0;dodgeLeft=0;dodgeVector:Point={x:1,y:0};pierceTime=0;
 elapsed=0;sectionTime=0;round=0;checkpoint=0;checkpointSnacks=[true,true];snacks=[true,true];defenseStarted=false;defenseTime=0;lantern=100;
 enemies:Enemy[]=[];arrows:Arrow[]=[];effects:Effect[]=[];queue:('soot'|'shield'|'archer')[]=[];wave=0;id=1;spawnCount=0;
 kills=0;dodges=0;switches=0;skills=[0,0,0];retries=0;bossEnraged=false;bossPatterns:string[]=[];toast='길을 막은 그을음을 풀고, 성문 표식으로 가요.';toastTime=6;lastAttack=-10;lastSkill=-10;failedReason='';
 onSound:((kind:string)=>void)=()=>{};
 constructor(){this.spawnApproach();}
 get playing(){return ['approach','defense','boss','purify'].includes(this.phase);}
 get speed(){return HEROES[this.hero].speed*CELL*(this.hero===1&&this.shield>0?1.1:1);}
 get invulnerable(){return this.dodgeLeft>RULES.dodgeTime-RULES.dodgeInvuln;}
 get defensePosition():Point{return {x:480,y:355};}
 get target():Point{return this.phase==='approach'?{x:790,y:245}:this.phase==='defense'?{x:480,y:355}:{x:710,y:270};}
 say(text:string){this.toast=text;this.toastTime=4;}
 effect(kind:Effect['kind'],x=this.x,y=this.y,text?:string,angle=Math.atan2(this.face.y,this.face.x),details:Partial<Pick<Effect,'hero'|'skill'|'damage'|'blocked'|'absorbed'|'targetId'|'targetRadius'>>={}){const effect:Effect={id:this.id++,kind,x,y,time:effectDuration(kind,text),angle,text,hero:this.hero,...details};this.effects.push(effect);if(this.effects.length>FEEDBACK_LIMITS.effects)this.effects.splice(0,this.effects.length-FEEDBACK_LIMITS.effects);this.onSound(effectSound(effect));}
 spawn(type:Enemy['type'],x:number,y:number){const serial=this.spawnCount++;const max=type==='boss'?500:type==='archer'?45:type==='shield'?75:35;this.enemies.push({serial,id:this.id++,type,x,y,hp:max,max,r:type==='boss'?35:type==='shield'?21:17,face:{x:-1,y:0},wait:1,warning:null,open:0,stun:0,mark:0,mode:'walk',timer:1.4,pattern:0,chain:0,hitDone:false,objective:this.phase==='defense'&&serial%3===0});}
 spawnApproach(){for(let i=0;i<4;i++)this.spawn(i%3===1?'shield':'soot',525+(i%2)*165,245+Math.floor(i/2)*175);}
 switchTo(hero:Hero){if(!this.playing||hero===this.hero||this.switchCd>0)return false;this.hero=hero;this.switchCd=3;this.switches++;this.pierceTime=hero===2?3:0;this.effect('switch');return true;}
 dodge(move:Point){if(!this.playing||this.dodgeCd>0||this.stun>0)return false;const l=Math.hypot(move.x,move.y);this.dodgeVector=l?{x:move.x/l,y:move.y/l}:{...this.face};this.dodgeCd=1.6;this.dodgeLeft=.24;this.dodges++;this.onSound('dodge');return true;}
 aim(point?:Point){if(point&&dist(this,point)>2)this.face=direction(this,point);}
 attack(point?:Point){if(!this.playing||this.attackCd>0||this.stun>0||this.dodgeLeft>0)return false;this.aim(point);const h=HEROES[this.hero];this.attackCd=h.attackCd;this.lastAttack=this.elapsed;this.effect(this.hero===2?'arrow':'slash');
 if(this.hero===2){this.fire(h.damage,h.range,false,this.pierceTime>0?2:1);this.pierceTime=0;}else this.melee(h.range*CELL,h.damage,false,RULES.aimCone);
 return true;}
 skill(point?:Point){if(!this.playing||this.skillCd[this.hero]>0||this.stun>0||this.dodgeLeft>0)return false;this.aim(point);const h=HEROES[this.hero];this.skillCd[this.hero]=h.skillCd;this.skills[this.hero]++;this.lastSkill=this.elapsed;
 if(this.hero===1){this.shield=20;this.shieldTime=4;this.effect('shield',this.x,this.y,'방울막 · 보호20');this.say('방울막 · 팀 보호 20 / 4초, 등불에는 적용되지 않아요.');}
 else if(this.hero===2){this.fire(18,8,true,1);this.effect('arrow',this.x,this.y,'별점 화살');}
 else {this.melee(3*CELL,32,true,.15);this.effect('slash',this.x,this.y,'볕가르기');}
 return true;}
 fire(damage:number,range:number,skill:boolean,pierce:number){this.arrows.push({id:this.id++,x:this.x,y:this.y,dx:this.face.x,dy:this.face.y,left:range*CELL,damage,skill,pierce,hit:[]});}
 melee(range:number,damage:number,skill:boolean,cone:number){for(const e of this.enemies){if(e.hp<=0||!this.lineOfSight(this,e))continue;const d=dist(this,e),v=direction(this,e);if(d<=range+e.r&&(d<e.r+8||v.x*this.face.x+v.y*this.face.y>=cone)){this.hitEnemy(e,damage,skill);if(skill)this.pushEnemy(e,this.face,CELL);}}}
 pushEnemy(e:Enemy,vector:Point,distance:number,duration=.16){if(e.type==='boss'||e.hp<=0)return;const length=Math.hypot(vector.x,vector.y);if(!length)return;e.push={x:vector.x/length*distance/duration,y:vector.y/length*distance/duration,left:duration};e.stun=Math.max(e.stun,.4);e.warning=null;e.mode='walk';}
 // The final 240ms of the existing warning is the approach, not a coordinate snap
 // after the warning. Damage still occurs at the original warning deadline.
 stepEnemyWarning(e:Enemy,dt:number){const w=e.warning!;const before=clamp(1-w.time/.24,0,1);w.time-=dt;if(w.kind==='circle'){const after=clamp(1-w.time/.24,0,1);e.x+=(w.tx-w.x)*(after-before);e.y+=(w.ty-w.y)*(after-before);}}
 hitEnemy(e:Enemy,damage:number,skill:boolean,attacker:Hero=this.hero){if(e.hp<=0)return 0;let amount=damage;
 if(skill&&attacker!==2&&e.mark>0){amount*=1.3;e.mark=0;}
 if(e.type==='boss'&&e.mode!=='open')amount*=.5;
 if(e.type==='shield'&&e.open<=0){const v=direction(e,this);if(v.x*e.face.x+v.y*e.face.y>.25)amount*=.5;}
 amount=Math.round(amount);e.hp=Math.max(0,e.hp-amount);this.effect('hit',e.x,e.y,String(amount),Math.atan2(this.face.y,this.face.x),{hero:attacker,skill,damage:amount,targetId:e.id,targetRadius:e.r});
 if(e.hp<=0&&e.type!=='boss'){this.kills++;this.effect('purify',e.x,e.y);}
 if(e.type==='boss'&&e.hp>0&&e.hp<=250&&!this.bossEnraged){this.bossEnraged=true;this.say('돌장군의 두려움이 깊어졌어요. 두 번의 돌진을 각각 피하세요.');}
 if(e.type==='boss'&&e.hp<=0){this.phase='purify';this.enemies=[];this.arrows=[];this.say('돌장군을 부수지 말고, 빛나는 매듭 곁에서 E로 정화해요.');}
 return amount;}
 hurt(amount:number){if(!this.playing||this.invulnerable||this.hurtGrace>0)return false;const absorbed=Math.min(this.shield,amount);this.shield-=absorbed;this.hp=Math.max(0,this.hp-amount+absorbed);this.hurtGrace=.65;this.stun=.35*(this.hero===0?.8:1);this.effect('hurt',this.x,this.y,undefined,undefined,{absorbed,damage:amount-absorbed});if(this.hp===0)this.fail('원정대가 지쳤어요');return true;}
 hurtLantern(amount:number){if(this.phase!=='defense'||!this.defenseStarted)return;this.lantern=Math.max(0,this.lantern-amount);this.effect('hurt',480,355,'등불 −'+amount);if(this.lantern===0)this.fail('등불이 꺼졌어요');}
 fail(reason:string){this.phase='failed';this.failedReason=reason;this.arrows=[];this.say(reason+' · 체크포인트에서 바로 다시 시작해요.');this.onSound('fail');}
 setCheckpoint(n:number){this.checkpoint=n;this.checkpointSnacks=[...this.snacks];this.hp=120;this.clearCombat();this.say('쉼터 · 체력과 기술 회복 / 체크포인트 저장');}
 clearCombat(){this.shield=0;this.shieldTime=0;this.stun=0;this.hurtGrace=0;this.attackCd=0;this.skillCd=[0,0,0];this.switchCd=0;this.dodgeCd=0;this.dodgeLeft=0;this.pierceTime=0;this.arrows=[];this.enemies=[];this.effects=[];this.queue=[];this.spawnCount=0;}
 retry(){this.retries++;this.clearCombat();this.hp=120;this.snacks=[...this.checkpointSnacks];this.sectionTime=0;this.lantern=100;this.defenseStarted=false;this.defenseTime=0;this.wave=0;this.bossEnraged=false;
 if(this.checkpoint===0){this.phase='approach';this.round=0;this.x=155;this.y=425;this.spawnApproach();}
 if(this.checkpoint===1){this.phase='defense';this.x=310;this.y=390;}
 if(this.checkpoint===2){this.phase='boss';this.x=285;this.y=390;this.spawn('boss',710,270);}
 return true;}
 interact(){if(!this.playing||this.stun>0)return false;
 const snacks=[{x:150,y:495},{x:810,y:490}];for(let i=0;i<2;i++)if(this.snacks[i]&&dist(this,snacks[i])<45&&this.hp<120){this.snacks[i]=false;this.hp=Math.min(120,this.hp+20);this.say('주먹밥 · 체력 20 회복');return true;}
 if(dist(this,this.target)>85){this.say('빛나는 표식 곁에서 E · 주먹밥도 E로 먹어요.');return false;}
 if(this.phase==='approach'&&this.enemies.length===0){this.round++;if(this.round<3){this.x=155;this.y=425;this.spawnApproach();this.say('성문 접근 '+(this.round+1)+'/3 · 다음 그을음 매듭을 풀어요.');}else{this.phase='defense';this.setCheckpoint(1);this.x=310;this.y=390;this.sectionTime=0;}return true;}
 if(this.phase==='defense'&&!this.defenseStarted){this.defenseStarted=true;this.enqueueWave();this.say('등불 수비 시작 · 60초 뒤 남은 적까지 정리하세요.');return true;}
 if(this.phase==='purify'){this.phase='ending';this.effect('purify',710,270);this.onSound('ending');return true;}
 return false;}
 enqueueWave(){this.wave++;this.queue.push('soot','soot','shield','soot');}
 step(rawDt:number,input:Input={x:0,y:0}){if(!this.playing)return;const dt=clamp(rawDt,0,.05);this.elapsed+=dt;this.sectionTime+=dt;
 for(const key of ['attackCd','switchCd','dodgeCd','shieldTime','stun','hurtGrace','pierceTime','toastTime'] as const)this[key]=Math.max(0,this[key]-dt);
 this.skillCd=this.skillCd.map(c=>Math.max(0,c-dt));if(this.shieldTime===0)this.shield=0;
 this.effects=this.effects.filter(e=>(e.time-=dt)>0);
 const beforeMove={x:this.x,y:this.y};
 if(this.dodgeLeft>0){const moveDt=Math.min(dt,this.dodgeLeft);this.x+=this.dodgeVector.x*(96/.24)*moveDt;this.y+=this.dodgeVector.y*(96/.24)*moveDt;this.dodgeLeft=Math.max(0,this.dodgeLeft-dt);}
 else if(this.stun<=0){const l=Math.hypot(input.x,input.y);if(l){this.x+=input.x/l*this.speed*dt;this.y+=input.y/l*this.speed*dt;this.face={x:input.x/l,y:input.y/l};}}
 this.x=clamp(this.x,65,895);this.y=clamp(this.y,175,545);this.resolvePlayerMovement(beforeMove);if(input.attack)this.attack(input.aim);
 this.missionStep(dt);
 for(const e of [...this.enemies]){if(e.hp<=0)continue;const beforeEnemy={x:e.x,y:e.y};e.mark=Math.max(0,e.mark-dt);e.open=Math.max(0,e.open-dt);e.stun=Math.max(0,e.stun-dt);if(e.push){const moveDt=Math.min(dt,e.push.left);e.x=clamp(e.x+e.push.x*moveDt,65,895);e.y=clamp(e.y+e.push.y*moveDt,175,545);e.push.left-=dt;if(e.push.left<=0)delete e.push;}else if(e.type==='boss')this.bossStep(e,dt);else this.enemyStep(e,dt);this.resolveEnemyMovement(e,beforeEnemy);}
 for(const a of this.arrows){const old={x:a.x,y:a.y};const move=Math.min(a.left,520*dt);a.x+=a.dx*move;a.y+=a.dy*move;a.left-=move;if(!this.lineOfSight(old,a)){a.left=0;continue;}
 if(!this.arrowStep(a,old,a))continue;
 const targets=this.enemies.filter(e=>e.hp>0&&!a.hit.includes(e.id)&&!a.groupHit?.includes(e.id)&&segmentDistance(e,old,a)<e.r+5).sort((a,b)=>dist(old,a)-dist(old,b));
 for(const e of targets){if(a.pierce<=0)break;this.hitArrow(a,e);if(a.skill&&a.marks!==false&&e.hp>0)e.mark=4;a.hit.push(e.id);a.groupHit?.push(e.id);a.pierce--;}}
 this.arrows=this.arrows.filter(a=>a.left>0&&a.pierce>0);this.enemies=this.enemies.filter(e=>e.hp>0);
 this.missionCompletion();
 }

 hitArrow(a:Arrow,e:Enemy){return this.hitEnemy(e,a.damage,a.skill,2);}
 arrowStep(_a:Arrow,_old:Point,_next:Point){return true;}
 resolvePlayerMovement(_before:Point){}
 resolveEnemyMovement(_e:Enemy,_before:Point){}
 lineOfSight(_a:Point,_b:Point){return true;}
 enemyMoveRate(_e:Enemy){return 1;}
 missionStep(dt:number){
 if(this.phase==='defense'&&this.defenseStarted){this.defenseTime=Math.min(60,this.defenseTime+dt);if(this.wave<3&&this.defenseTime>=this.wave*20)this.enqueueWave();if(this.queue.length&&this.enemies.length<5){const type=this.queue.shift()!;const n=this.spawnCount;this.spawn(type,n%2?85:875,220+(n%4)*75);} }
 }
 missionCompletion(){
 if(this.phase==='defense'&&this.defenseStarted&&this.defenseTime>=60&&this.enemies.length===0&&this.queue.length===0){this.phase='boss';this.setCheckpoint(2);this.x=285;this.y=390;this.sectionTime=0;this.spawn('boss',710,270);this.say('돌장군 · 예고를 피한 뒤 열린 매듭을 노리세요.');} }
 enemyStep(e:Enemy,dt:number){if(e.stun>0)return;const objective=this.phase==='defense'&&e.objective;const target=objective?{x:480,y:355}:this;
 if(e.warning){this.stepEnemyWarning(e,dt);if(e.warning.time<=0){const w=e.warning;const hits=(p:Point,r:number)=>{if(w.kind==='circle')return Math.hypot(p.x-w.tx,p.y-w.ty)<=w.r+r;const dx=w.tx-w.x,dy=w.ty-w.y,len=Math.hypot(dx,dy)||1,px=p.x-w.x,py=p.y-w.y,along=(px*dx+py*dy)/len,across=Math.abs(px*dy-py*dx)/len;return along>=-r&&along<=len+r&&across<=w.r+r;};if(hits(this,16))this.hurt(e.type==='soot'?8:12);if(objective&&hits({x:480,y:355},35))this.hurtLantern(e.type==='soot'?8:12);e.warning=null;e.wait=e.type==='soot'?2.2:2.4;e.open=e.type==='shield'?1.5:0;e.mode='walk';}return;}
 e.wait-=dt;e.face=direction(e,target);const d=dist(e,target);
 if(e.wait<=0&&d<(e.type==='soot'?100:65)){const time=e.type==='soot'?.8:1;const tx=clamp(target.x,65,895),ty=clamp(target.y,175,545);e.warning={kind:e.type==='soot'?'circle':'line',x:e.x,y:e.y,tx,ty,r:e.type==='soot'?36:30,time,total:time};e.mode='warning';}
 else if(d>38){const speed=e.type==='soot'?54:40;e.x+=e.face.x*speed*dt*this.enemyMoveRate(e);e.y+=e.face.y*speed*dt*this.enemyMoveRate(e);}}
 bossStep(e:Enemy,dt:number){e.timer-=dt;
 if(e.mode==='walk'&&e.timer<=0){const charge=e.pattern%2===0;const v=direction(e,this);e.face=v;const time=charge?1:1.2;e.warning={kind:charge?'line':'circle',x:e.x,y:e.y,tx:clamp(e.x+v.x*160,65,895),ty:clamp(e.y+v.y*160,175,545),r:charge?35:88,time,total:time};if(!charge){e.warning.tx=this.x;e.warning.ty=this.y;}e.mode='warning';e.timer=time;e.hitDone=false;this.bossPatterns.push(charge?'charge-warning':'slam-warning');}
 else if(e.mode==='warning'){if(e.warning)e.warning.time=Math.max(0,e.timer);if(e.timer<=0){e.mode='active';e.timer=e.warning?.kind==='line'?.35:.18;e.hitDone=false;}}
 else if(e.mode==='active'){const w=e.warning!;
 if(w.kind==='line'){e.x=clamp(e.x+e.face.x*(160/.35)*dt*this.enemyMoveRate(e),65,895);e.y=clamp(e.y+e.face.y*(160/.35)*dt*this.enemyMoveRate(e),175,545);if(!e.hitDone&&dist(e,this)<50){this.hurt(18);e.hitDone=true;}}
 else if(!e.hitDone){if(dist(this,{x:w.tx,y:w.ty})<=w.r+16)this.hurt(18);e.hitDone=true;}
 if(e.timer<=0){if(w.kind==='line'&&this.bossEnraged&&e.chain===0){e.chain=1;e.mode='walk';e.timer=.25;this.bossPatterns.push('second-charge-separate-warning');}
 else{e.chain=0;e.mode='open';e.timer=w.kind==='circle'||this.bossEnraged?3.5:2.5;e.warning=null;this.say('매듭이 열렸어요! 반격할 시간이에요.');}}}
 else if(e.mode==='open'&&e.timer<=0){e.mode='walk';e.timer=1.4;e.pattern++;}}
 protected snapshotData():any{return {phase:this.phase,hero:this.hero,x:this.x,y:this.y,face:this.face,hp:this.hp,shield:this.shield,shieldTime:this.shieldTime,stun:this.stun,hurtGrace:this.hurtGrace,attackCd:this.attackCd,skillCd:this.skillCd,switchCd:this.switchCd,dodgeCd:this.dodgeCd,dodgeLeft:this.dodgeLeft,invulnerable:this.invulnerable,pierceTime:this.pierceTime,elapsed:this.elapsed,sectionTime:this.sectionTime,round:this.round,checkpoint:this.checkpoint,snacks:this.snacks,defenseStarted:this.defenseStarted,defenseTime:this.defenseTime,lantern:this.lantern,enemies:this.enemies,arrows:this.arrows,kills:this.kills,dodges:this.dodges,switches:this.switches,skills:this.skills,retries:this.retries,bossEnraged:this.bossEnraged,bossPatterns:this.bossPatterns,toast:this.toastTime>0?this.toast:'',failedReason:this.failedReason,target:this.target,lastAttack:this.lastAttack,lastSkill:this.lastSkill};}
 // Detach the complete derived state once, after all chapter fields are collected.
 snapshot(){return JSON.parse(JSON.stringify(this.snapshotData()));}
}
