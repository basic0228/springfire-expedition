import {Expedition,dist,direction,type Enemy,type Hero,type Input,type Point} from '../game/expedition';
import {STAGES,type StageId,type Landmark,slide,crosses,inside,route} from './stages';
import {validateResume,type Resume} from './progress';
export class ChapterWorld extends Expedition{
 stageId:StageId;flags=new Set<string>();cleared=new Set<string>();seenHeroes=new Set<number>();optionalDodge=false;channel:{id:string,time:number,total:number}|null=null;
 purifyAt:Point|null=null;onConversation:(event:{kind:string,speaker:string,text:string,hero?:number})=>void=()=>{};
 checkpointState!:Resume;spawnRefs=new Map<number,string>();slow=new Map<number,{time:number,rate:number}>();paths=new Map<number,{time:number,point:Point}>();
 introSecond=false;shoutCd=0;shoutUnlocked=false;pitGrace=0;safe:Point={x:110,y:475};lastHit=0;totalActive=0;finished=false;dialogue={speaker:'',text:'',time:0};
 onCheckpoint:(s:Resume)=>void=()=>{};onComplete:(s:{stage:StageId,optional:boolean,seconds:number})=>void=()=>{};
 constructor(stage:StageId,resume:Resume|null=null,shout=false){super();if(!STAGES[stage])throw Error('Unimplemented stage');this.stageId=stage;this.shoutUnlocked=shout;this.setup(resume&&resume.stage===stage?resume:null);}
 get config(){return STAGES[this.stageId];}
 get landmarks():Landmark[]{return this.stageId==='1-3'&&this.purifyAt?this.config.landmarks.map(l=>l.id==='purify'?{...l,...this.purifyAt}:l):this.config.landmarks;}
 get navSolids(){return [...this.config.solids,...this.config.hazards];}
 get target():Point{const c=this.config;if(!c)return {x:790,y:245};if(this.stageId==='1-2')return {x:480,y:355};if(this.stageId==='1-3')return this.phase==='approach'?this.landmarks.find(x=>x.id==='gate')!:this.landmarks.find(x=>x.id==='purify')!;
 return this.landmarks.find(l=>['ember','lamp','beacon'].includes(l.kind)&&!this.flags.has(l.id))||this.landmarks.find(l=>l.kind==='exit')!;}
 talk(speaker:string,text:string){this.dialogue={speaker,text,time:7};this.say(text);}
 setup(raw:Resume|null){this.purifyAt=null;const cp=raw?validateResume(raw):null;this.clearCombat();this.flags=new Set(cp?.flags||[]);this.cleared=new Set(cp?.cleared||[]);this.seenHeroes=new Set(cp?.seenHeroes||[0]);this.optionalDodge=cp?.optionalDodge||false;this.hero=cp?.hero||0;this.elapsed=cp?.elapsed||0;this.sectionTime=0;this.introSecond=false;this.checkpoint=cp?.checkpoint||0;this.snacks=cp?.snacks?[...cp.snacks]:[true,true];this.shield=0;this.shoutCd=0;this.slow.clear();this.paths.clear();this.spawnRefs.clear();this.channel=null;this.finished=false;this.hp=120;this.lantern=100;this.wave=0;this.defenseStarted=false;this.defenseTime=0;this.bossEnraged=false;this.pitGrace=0;this.kills=this.cleared.size;this.x=this.config.start.x;this.y=this.config.start.y;
 const cpFlag=this.config.checkpointFlags[(cp?.checkpoint||0)-1];const anchor=this.landmarks.find(l=>l.id===cpFlag);if(anchor){this.x=anchor.x;this.y=anchor.y+40;}
 this.phase=this.stageId==='1-2'?'defense':'approach';
 if(this.stageId==='1-3'&&this.flags.has('gate')){this.phase='boss';this.x=280;this.y=395;this.spawn('boss',710,270);}
 else for(const e of this.config.spawns.filter(e=>e.leg===undefined))if(!this.cleared.has(e.id)){this.spawn(e.type,e.x,e.y);this.spawnRefs.set(this.enemies.at(-1)!.id,e.id);}
 this.safe={x:this.x,y:this.y};this.checkpointState=this.resume();this.talk(...this.config.intro[0]);}
 resume():Resume{return {stage:this.stageId,checkpoint:this.checkpoint,hero:this.hero,flags:[...this.flags],cleared:[...this.cleared],snacks:[...this.snacks],elapsed:this.elapsed,optionalDodge:this.optionalDodge,seenHeroes:[...this.seenHeroes]};}
 saveCheckpoint(n:number){this.checkpoint=n;this.hp=120;this.shield=0;this.shieldTime=0;this.stun=0;this.hurtGrace=0;this.attackCd=0;this.skillCd=[0,0,0];this.dodgeCd=0;this.dodgeLeft=0;this.switchCd=0;this.shoutCd=0;this.pierceTime=0;this.arrows=[];this.checkpointState=this.resume();this.onCheckpoint(this.checkpointState);this.talk('쉼터','여기까지의 길을 기억했어요. 체력과 기술이 회복됐어요.');}
 retry(){const count=this.retries+1;const elapsed=this.totalActive;this.setup(this.checkpointState);this.retries=count;this.totalActive=elapsed;return true;}
 switchTo(h:Hero){const ok=super.switchTo(h);if(ok){this.seenHeroes.add(h);if(this.stageId==='P-01'&&this.seenHeroes.size===3)this.talk('솔깃','세 친구의 손맛이 다르지? 교대는 필수가 아니야.');}return ok;}
 dodge(v:Point){const ok=super.dodge(v);if(ok&&this.stageId==='P-01'&&dist(this,{x:310,y:470})<80){this.optionalDodge=true;this.talk('호담','먼저 보고 옆으로! 첫 기록에 남겨 두자.');}return ok;}
 hurt(n:number){const ok=super.hurt(n);if(ok){this.channel=null;this.lastHit=this.elapsed;}return ok;}
 shout(point?:Point){if(!this.playing||!this.shoutUnlocked||this.hero!==0||this.shoutCd>0||this.stun>0||this.dodgeLeft>0)return false;this.aim(point);this.shoutCd=10;for(const e of this.enemies){const v=direction(this,e);if(dist(this,e)<=128+e.r&&v.x*this.face.x+v.y*this.face.y>.15&&this.lineOfSight(this,e))this.slow.set(e.id,{time:3,rate:e.type==='boss'?.9:.7});}this.effect('slash',this.x,this.y,'산마루 함성');this.talk('호담','내 뒤 말고, 내 옆에 와!');return true;}
 enemyMoveRate(e:Enemy){return this.slow.get(e.id)?.rate||1;}
 lineOfSight(a:Point,b:Point){return !crosses(a,b,this.config.solids);}
 resolvePlayerMovement(before:Point){const next={x:this.x,y:this.y};if(crosses(before,next,this.config.hazards,8)){if(this.pitGrace<=0){this.hp=Math.max(0,this.hp-8);this.pitGrace=1;}this.x=this.safe.x;this.y=this.safe.y;this.dodgeLeft=0;this.channel=null;this.say('길이 끊겼어요 · 안전한 자리로 / 체력 −8');if(this.hp===0)this.fail('원정대가 지쳤어요');return;}const p=slide(before,next,this.config.solids,16);this.x=p.x;this.y=p.y;if(!this.config.hazards.some(r=>inside(p,r,30)))this.safe=p;}
 resolveEnemyMovement(e:Enemy,before:Point){const p=slide(before,e,this.navSolids,e.type==='boss'?28:16);e.x=p.x;e.y=p.y;}
 enemyStep(e:Enemy,dt:number){if(e.stun>0)return;const target=this.stageId==='1-2'&&e.objective?{x:480,y:355}:this;const d=dist(e,target);
 if(this.stageId!=='1-2'&&!e.warning&&d>250)return;
 if(e.warning||(d<(e.type==='soot'?100:65)&&this.lineOfSight(e,target))){super.enemyStep(e,dt);return;}
 e.wait-=dt;let cached=this.paths.get(e.id);if(!cached||(cached.time-=dt)<=0||dist(e,cached.point)<12){const points=route(e,target,this.navSolids);cached={time:.45,point:points[0]||target};this.paths.set(e.id,cached);}e.face=direction(e,cached.point);const speed=(e.type==='soot'?54:40)*this.enemyMoveRate(e);if(d>38){e.x+=e.face.x*speed*dt;e.y+=e.face.y*speed*dt;}}
 melee(range:number,damage:number,skill:boolean,cone:number){const before=new Map(this.enemies.map(e=>[e.id,{x:e.x,y:e.y}]));super.melee(range,damage,skill,cone);for(const e of this.enemies)this.resolveEnemyMovement(e,before.get(e.id)||e);}
 hitEnemy(e:Enemy,damage:number,skill:boolean,attacker:Hero=this.hero){const amount=super.hitEnemy(e,damage,skill,attacker);if(e.hp<=0){if(this.stageId==='1-3'&&e.type==='boss')this.purifyAt={x:e.x,y:e.y};const ref=this.spawnRefs.get(e.id);if(ref)this.cleared.add(ref);if(e.type==='boss')this.talk('솔깃','매듭이 드러났어. 벽화를 먼저 봐도 좋아. 준비되면 돌장군 곁에서 E를 길게!');}return amount;}
 missionStep(dt:number){if(this.stageId!=='1-2'||!this.defenseStarted)return;this.defenseTime=Math.min(90,this.defenseTime+dt);if(this.wave<3&&this.defenseTime>=this.wave*30)this.enqueueWave();if(this.queue.length&&this.enemies.length<5){const type=this.queue.shift()!,n=this.spawnCount;this.spawn(type,n%2?85:875,320+(n%3)*65);}}
 missionCompletion(){if(!this.playing)return;if(this.stageId==='1-2'&&this.defenseStarted&&this.defenseTime>=90&&!this.enemies.length&&!this.queue.length)this.complete();if(['P-01','1-1'].includes(this.stageId)){const mandatory=this.config.spawns.filter(x=>x.mandatory).every(x=>this.cleared.has(x.id));const objects=this.landmarks.filter(l=>['ember','lamp','beacon'].includes(l.kind)).every(l=>this.flags.has(l.id));const exit=this.landmarks.find(l=>l.kind==='exit')!;if(mandatory&&objects&&dist(this,exit)<38)this.complete();}}
 available(l:Landmark){if(this.flags.has(l.id)||l.kind==='exit')return false;if(l.kind==='lamp'&&!this.flags.has('ember'))return false;if(l.id==='purify'&&this.phase!=='purify')return false;if(l.id==='gate'&&this.phase!=='approach')return false;if(l.id==='defense'&&this.defenseStarted)return false;return true;}
 interact(){if(!this.playing||this.stun>0)return false;const foods=[{x:150,y:495},{x:810,y:490}];for(let i=0;i<2;i++)if(this.snacks[i]&&dist(this,foods[i])<42&&this.hp<120){this.snacks[i]=false;this.hp=Math.min(120,this.hp+20);this.say('주먹밥 · 체력20 회복');return true;}
 const l=this.landmarks.filter(x=>this.available(x)&&dist(this,x)<65).sort((a,b)=>dist(this,a)-dist(this,b))[0];if(!l){this.say('지도 표식 곁에서 E를 길게 · 완료된 표식은 다시 보상하지 않아요.');return false;}
 if(['lamp','beacon','courier'].includes(l.kind)&&this.enemies.some(e=>e.hp>0&&dist(e,l)<105)){this.say('가까운 그을음을 먼저 정화하거나 멀리 유인해요.');return false;}this.channel={id:l.id,time:0,total:l.duration};return true;}
 perform(l:Landmark){this.flags.add(l.id);this.effect('purify',l.x,l.y);this.channel=null;
 if(l.kind==='ember')this.talk('재콩','이건 본불이 아니라 마지막 잔불이야. 길등에 나누어 주렴.');
 if(l.kind==='lamp')this.talk('여울','불은 나눌수록 길을 오래 비춰 주네.');
 if(l.kind==='beacon')this.talk('호담','봉화가 살아났어! 아직 가지 않은 샛길도 살펴보자.');
 if(l.kind==='courier')this.talk('연락병','고마워요. 성문 안의 돌장군이 주민들을 막고 있어요.');
 if(l.kind==='mural')this.talk('솔깃','세 매듭은 서로 다른 깃발이 함께 지켰던 약속이구나.');
 const index=this.config.checkpointFlags.indexOf(l.id);if(index>=0)this.saveCheckpoint(index+1);
 if(l.id==='defense'){this.defenseStarted=true;this.enqueueWave();this.talk('여울','90초 동안 등불을 지키고 남은 적을 정리하자.');this.onConversation({kind:'phase',speaker:'여울',text:this.dialogue.text});}
 if(l.id==='gate'){this.phase='boss';this.enemies=[];this.spawn('boss',710,270);this.talk('호담','붉은 예고를 피한 다음 열린 매듭을 공격하자. 쓰러지면 그 자리에서 E를 길게 눌러 정화해 줘.');this.onConversation({kind:'phase',speaker:'호담',text:this.dialogue.text});}
 if(l.kind==='purify')this.complete();}
 optionalComplete(){return this.stageId==='P-01'?this.optionalDodge:this.stageId==='1-1'?this.flags.has('courier-a')&&this.flags.has('courier-b'):this.stageId==='1-2'?this.lantern>=50:this.flags.has('mural');}
 complete(){if(this.finished||!this.playing||this.hp<=0||this.stageId==='1-2'&&this.lantern<=0)return;this.finished=true;this.phase='ending';this.channel=null;this.enemies=[];this.arrows=[];this.onComplete({stage:this.stageId,optional:this.optionalComplete(),seconds:this.elapsed});this.talk(...this.config.clear[0]);}
 step(raw:number,input:Input={x:0,y:0}){if(!this.playing)return;const dt=Math.max(0,Math.min(.05,raw));this.totalActive+=dt;this.shoutCd=Math.max(0,this.shoutCd-dt);this.pitGrace=Math.max(0,this.pitGrace-dt);this.dialogue.time=Math.max(0,this.dialogue.time-dt);for(const [id,s] of this.slow)if((s.time-=dt)<=0)this.slow.delete(id);
 super.step(dt,input);if(!this.introSecond&&this.elapsed>8&&this.dialogue.time===0){this.introSecond=true;this.talk(...this.config.intro[1]);}if(this.channel){const l=this.landmarks.find(x=>x.id===this.channel!.id)!;if(!input.interact||this.stun>0||dist(this,l)>65){this.channel=null;}else{this.channel.time+=dt;if(this.channel.time>=this.channel.total)this.perform(l);}}}
 snapshot(){return JSON.parse(JSON.stringify({...super.snapshot(),stage:this.stageId,stageTitle:this.config.title,flags:[...this.flags],cleared:[...this.cleared],optional:this.optionalComplete(),optionalDodge:this.optionalDodge,seenHeroes:[...this.seenHeroes],channel:this.channel,dialogue:this.dialogue,shoutUnlocked:this.shoutUnlocked,shoutCd:this.shoutCd,slow:[...this.slow].map(([id,s])=>({id,...s})),checkpointState:this.checkpointState,missionTarget:this.target,map:{solids:this.config.solids,hazards:this.config.hazards,landmarks:this.landmarks,route:route(this,this.target,this.navSolids)},totalActive:this.totalActive}));}
}
