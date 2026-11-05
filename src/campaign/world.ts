import {freshSupplies,validateSupplies,FOOD_POINTS,SUPPLY_RULES,isFire,fireKey,mushroomKey,rollMoney,type LeafDrop,type FuelKind,type Supplies} from './supplies';
import {Expedition,dist,direction,type Enemy,type Hero,type Input,type Point} from '../game/expedition';
import {STAGES,type StageId,type Landmark,slide,crosses,inside,blocked,route} from './stages';
import {validateResume,type Resume} from './progress';
import {INTERACTION_RADIUS,INTERACTION_NOTICE_RADIUS,landmarkCaption} from './landmark-info';
export class ChapterWorld extends Expedition{
 supplies:Supplies=freshSupplies();itemCd=0;preferredFuel:FuelKind='leaf';lootRandom=()=>Math.random();moneyNotice={amount:0,serial:0,time:0};onSupplies:(s:Supplies)=>void=()=>{};
 stageId:StageId;flags=new Set<string>();cleared=new Set<string>();seenHeroes=new Set<number>();optionalDodge=false;channel:{id:string,time:number,total:number,fuel?:FuelKind}|null=null;
 purifyAt:Point|null=null;onConversation:(event:{kind:string,speaker:string,text:string,hero?:number,landmark?:string})=>void=()=>{};
 checkpointState!:Resume;spawnRefs=new Map<number,string>();slow=new Map<number,{time:number,rate:number}>();paths=new Map<number,{time:number,point:Point}>();
 introSecond=false;shoutCd=0;shoutUnlocked=false;pitGrace=0;hazardContact=false;safe:Point={x:110,y:475};lastHit=0;totalActive=0;finished=false;dialogue={speaker:'',text:'',time:0};
 onCheckpoint:(s:Resume)=>void=()=>{};onComplete:(s:{stage:StageId,optional:boolean,seconds:number})=>void=()=>{};
 constructor(stage:StageId,resume:Resume|null=null,shout=false){super();if(!STAGES[stage])throw Error('Unimplemented stage');this.stageId=stage;this.shoutUnlocked=shout;this.setup(resume&&resume.stage===stage?resume:null);}

 attachSupplies(raw:Supplies){const valid=validateSupplies(raw);if(!valid)throw Error('Invalid inventory');this.supplies=valid;for(let i=0;i<2;i++)if(!this.snacks[i]&&!this.supplies.harvested.includes(mushroomKey(this.stageId,i))){this.supplies.harvested.push(mushroomKey(this.stageId,i));this.supplies.usedMushrooms++;}for(const l of this.landmarks)if(isFire(l)&&this.flags.has(l.id)&&this.supplies.burned[fireKey(this.stageId,l.id)]===undefined)this.supplies.burned[fireKey(this.stageId,l.id)]=0;this.refreshFood();}
 refreshFood(){for(let i=0;i<2;i++)if(this.supplies.harvested.includes(mushroomKey(this.stageId,i)))this.snacks[i]=false;}
 supplyChanged(){this.onSupplies(structuredClone(this.supplies));}
 get leafDrops(){return Object.entries(this.supplies.drops).filter(([key,d])=>key.startsWith(this.stageId+'/')&&!d.collected).map(([key,d])=>({key,...d}));}
 createLeaf(key:string,at:Point,twigs:0|1=0,notify=true){if(this.supplies.drops[key]||Object.keys(this.supplies.drops).length>=SUPPLY_RULES.maxLeafSources)return false;const invalid=[...this.config.solids,...this.config.hazards].some(r=>inside(at,r,0));const p=invalid?this.safe:at;this.supplies.drops[key]={x:Math.max(65,Math.min(895,p.x)),y:Math.max(175,Math.min(545,p.y)),collected:false,twigs};if(notify)this.supplyChanged();return true;}
 get moneyDrops(){return Object.entries(this.supplies.moneyDrops).filter(([key,d])=>key.startsWith(this.stageId+'/')&&!d.collected&&d.kind!=='none').map(([key,d])=>({key,...d}));}
 createEnemyLoot(key:string,at:Point){if(this.supplies.drops[key]||this.supplies.moneyDrops[key])return;const money=rollMoney(this.lootRandom),twigs=this.lootRandom()<.5?1:0;if(!this.createLeaf(key,at,twigs,false))return;const d=this.supplies.drops[key] as LeafDrop;this.supplies.moneyDrops[key]={x:d.x,y:d.y,...money,collected:false};this.supplyChanged();}
 pickupMoney(){if(!this.playing)return false;let amount=0;for(const d of this.moneyDrops)if(dist(this,d)<SUPPLY_RULES.moneyRadius&&this.lineOfSight(this,d)){this.supplies.moneyDrops[d.key].collected=true;amount+=d.amount;}if(!amount)return false;this.supplies.money+=amount;this.moneyNotice={amount:this.moneyNotice.time>0?this.moneyNotice.amount+amount:amount,serial:this.moneyNotice.serial+1,time:1.2};this.supplyChanged();this.onSound('coin');return true;}
 primaryInvestigation(){const l=this.landmarks.filter(l=>this.available(l)&&dist(this,l)<INTERACTION_RADIUS).sort((a,b)=>dist(this,a)-dist(this,b))[0];return l&&['stone','mountrecord'].includes(l.kind)&&(l.kind!=='stone'||!this.enemies.some(e=>e.hp>0&&dist(e,l)<110))?l:undefined;}
 pickupNearby(){if(!this.playing||this.stun>0||this.channel||this.primaryInvestigation())return false;const leaf=this.leafDrops.filter(d=>dist(this,d)<SUPPLY_RULES.pickupRadius).sort((a,b)=>dist(this,a)-dist(this,b))[0];if(leaf){this.supplies.drops[leaf.key].collected=true;this.supplies.leaves++;this.supplies.twigs+=leaf.twigs||0;const first=!this.supplies.leafGuide;this.supplies.leafGuide=true;this.supplyChanged();this.say((leaf.twigs?'나뭇가지 +1 · ':'')+'마른 잎 +1 · 화로 곁에서 2번은 가지, 3번은 잎을 길게 눌러 넣어요.');if(first)this.onConversation({kind:'pickup',speaker:'재콩',text:'잘 주웠구나. 마른 잎도 나뭇가지도 작은 불을 밝히는 연료가 된단다. 꺼진 길등을 만나거든 이 재료를 나누어 주렴.'});return true;}
 for(let i=0;i<2;i++)if(this.snacks[i]&&dist(this,FOOD_POINTS[i])<SUPPLY_RULES.pickupRadius){const key=mushroomKey(this.stageId,i);if(this.supplies.harvested.includes(key)){this.snacks[i]=false;return false;}this.snacks[i]=false;this.supplies.harvested.push(key);this.supplies.mushrooms++;const first=!this.supplies.mushroomGuide;this.supplies.mushroomGuide=true;this.supplyChanged();this.say('버섯 +1 · 필요할 때 1번 키나 버섯 버튼으로 체력20 회복');if(first)this.onConversation({kind:'pickup',speaker:'여울',hero:1,text:'버섯을 챙겼네. 지금 먹지 않아도 괜찮아. 길에서 다쳤을 때 꺼낼 수 있게 주머니에 넣어 두자.'});return true;}return false;}
 consumeMushroom(){if(!this.playing||this.stun>0||this.dodgeLeft>0||this.itemCd>0)return false;if(this.hp>=120){this.say('체력이 가득해요 · 버섯은 사용하지 않았어요.');return false;}if(this.supplies.mushrooms===0){this.say('버섯이 없어요 · 버섯 자리에 가서 E로 채취해요.');return false;}this.supplies.mushrooms--;this.supplies.usedMushrooms++;this.hp=Math.min(120,this.hp+SUPPLY_RULES.mushroomHeal);this.itemCd=SUPPLY_RULES.useCooldown;this.supplyChanged();this.effect('purify',this.x,this.y,'버섯 +20');this.say('버섯을 먹었어요 · 체력20 회복');return true;}
 fuelCount(kind:FuelKind){return kind==='twig'?this.supplies.twigs:this.supplies.leaves;}
 availableFuel():FuelKind|undefined{return this.fuelCount(this.preferredFuel)>0?this.preferredFuel:this.supplies.leaves>0?'leaf':this.supplies.twigs>0?'twig':undefined;}
 beginFuelUse(kind:FuelKind='leaf'){this.preferredFuel=kind;
  if(!this.playing||this.stun>0)return false;
  const fire=this.landmarks.filter(l=>isFire(l)&&this.available(l)&&this.supplies.burned[fireKey(this.stageId,l.id)]===undefined&&dist(this,l)<INTERACTION_RADIUS).sort((a,b)=>dist(this,a)-dist(this,b))[0];
  if(!fire){this.say('연료를 넣을 화로나 길등 곁에서 '+(kind==='twig'?'2번 키':'3번 키')+'를 길게 눌러요.');return false;}
  if(['lamp','beacon','riverlamp','star'].includes(fire.kind)&&this.enemies.some(e=>e.hp>0&&dist(e,fire)<(fire.kind==='star'?110:105))){this.say('가까운 그을음을 먼저 정화하거나 멀리 유인해요.');return false;}
  if(this.fuelCount(kind)===0){this.say((kind==='twig'?'나뭇가지가':'마른 잎이')+' 없어요 · 적이 남긴 연료를 E로 주워 담아요.');return false;}
  this.channel={id:fire.id,time:0,total:fire.duration,fuel:kind};return true;
 }
 prepareFire(l:Landmark){const key=fireKey(this.stageId,l.id);if(!isFire(l)||this.supplies.burned[key]!==undefined||this.availableFuel())return true;const cache=this.stageId+'/tinder/'+l.id+'~'+Object.keys(this.supplies.burned).length;this.createLeaf(cache,this);this.say('마른 잎이 필요해요 · 발밑의 화로용 잎을 E로 먼저 주워요.');return false;}
 finishInteraction(l:Landmark){if(isFire(l)){const key=fireKey(this.stageId,l.id);if(this.supplies.burned[key]===undefined){if(!this.prepareFire(l)){this.channel=null;return;}const fuel=this.channel?.fuel||this.availableFuel();if(!fuel||!this.fuelCount(fuel)){this.channel=null;this.say('선택한 연료가 없어요 · 다른 연료를 선택해 다시 넣어요.');return;}if(fuel==='twig')this.supplies.twigs--;else this.supplies.leaves--;this.supplies.burned[key]=1;this.supplies.burnedFuel[key]=fuel;this.supplyChanged();}}this.perform(l);}

 get config(){return STAGES[this.stageId];}
 get landmarks():Landmark[]{const id=({'1-3':'purify','2-3':'turtle-purify','3-3':'guardian-purify','4-2':'release-fire'} as Partial<Record<StageId,string>>)[this.stageId];return id&&this.purifyAt?this.config.landmarks.map(l=>l.id===id?{...l,...this.purifyAt}:l):this.config.landmarks;}
 get navSolids(){return [...this.config.solids,...this.config.hazards];}
 get target():Point{const c=this.config;if(!c)return {x:790,y:245};if(this.stageId==='1-2')return {x:480,y:355};if(this.stageId==='1-3')return this.phase==='approach'?this.landmarks.find(x=>x.id==='gate')!:this.landmarks.find(x=>x.id==='purify')!;
 return this.landmarks.find(l=>['ember','lamp','beacon'].includes(l.kind)&&!this.flags.has(l.id))||this.landmarks.find(l=>l.kind==='exit')!;}
 talk(speaker:string,text:string){this.dialogue={speaker,text,time:7};this.say(text);}
 setup(raw:Resume|null){this.purifyAt=null;const cp=raw?validateResume(raw):null;this.clearCombat();this.flags=new Set(cp?.flags||[]);this.cleared=new Set(cp?.cleared||[]);this.seenHeroes=new Set(cp?.seenHeroes||[0]);this.optionalDodge=cp?.optionalDodge||false;this.hero=cp?.hero||0;this.elapsed=cp?.elapsed||0;this.sectionTime=0;this.introSecond=false;this.checkpoint=cp?.checkpoint||0;this.snacks=cp?.snacks?[...cp.snacks]:[true,true];this.shield=0;this.shoutCd=0;this.slow.clear();this.paths.clear();this.spawnRefs.clear();this.channel=null;this.finished=false;this.hp=120;this.lantern=100;this.wave=0;this.defenseStarted=false;this.defenseTime=0;this.bossEnraged=false;this.pitGrace=0;this.hazardContact=false;this.kills=this.cleared.size;this.x=this.config.start.x;this.y=this.config.start.y;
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
 hurt(n:number){const investigating=!!this.channel,ok=super.hurt(n);if(ok){this.channel=null;this.lastHit=this.elapsed;if(investigating)this.say('공격을 받아 조사가 중단됐어요 · 적을 정리한 뒤 다시 길게 눌러요.');}return ok;}
 shout(point?:Point){if(!this.playing||!this.shoutUnlocked||this.hero!==0||this.shoutCd>0||this.stun>0||this.dodgeLeft>0)return false;this.aim(point);this.shoutCd=10;for(const e of this.enemies){const v=direction(this,e);if(dist(this,e)<=128+e.r&&v.x*this.face.x+v.y*this.face.y>.15&&this.lineOfSight(this,e))this.slow.set(e.id,{time:3,rate:e.type==='boss'?.9:.7});}this.effect('slash',this.x,this.y,'산마루 함성');this.talk('호담','내 뒤 말고, 내 옆에 와!');return true;}
 enemyMoveRate(e:Enemy){return this.slow.get(e.id)?.rate||1;}
 lineOfSight(a:Point,b:Point){return !crosses(a,b,this.config.solids);}
 resolvePlayerMovement(before:Point){const next=slide(before,this,this.config.solids,16),touching=crosses(before,next,this.config.hazards,8),p=slide(before,next,this.config.hazards,8);this.x=p.x;this.y=p.y;
  if(touching){if(!this.hazardContact&&this.pitGrace<=0){this.hp=Math.max(0,this.hp-8);this.pitGrace=1;this.say('발을 헛디뎠어요 · 가장자리에서 멈춰요 / 체력 −8');}this.hazardContact=true;this.dodgeLeft=0;this.channel=null;if(this.hp===0)this.fail('원정대가 지쳤어요');}
  else if(!this.config.hazards.some(r=>inside(p,r,10)))this.hazardContact=false;
  if(!this.config.hazards.some(r=>inside(p,r,30)))this.safe=p;
 }
 resolveEnemyMovement(e:Enemy,before:Point){const p=slide(before,e,this.navSolids,e.type==='boss'?28:16);e.x=p.x;e.y=p.y;}

 walkBoss(e:Enemy,dt:number){if(e.mode!=='walk'||e.warning||this.phase!=='boss'||(this as any).knotWindow>0||(this as any).seeds?.length)return;const obstacles=this.navSolids,clear=!crosses(e,this,obstacles,28),distance=dist(e,this),reposition=['2-3','3-3','4-2'].includes(this.stageId);let target:Point|undefined;
  // Later bosses circle at combat range instead of idling inside the old 160px stop radius.
  if(reposition&&clear&&distance<112){const angle=Math.atan2(e.y-this.y,e.x-this.x),turn=e.id%2?.45:-.45;for(const offset of [turn,-turn]){const p={x:this.x+Math.cos(angle+offset)*72,y:this.y+Math.sin(angle+offset)*72};if(!blocked(p,obstacles,28)&&!crosses(e,p,obstacles,28)){target=p;break;}}if(!target)return;}
  else{if(!reposition&&distance<160&&clear)return;target=clear?this:undefined;}
  // Match the boss's collision clearance and skip visible grid corners. Replanning
  // toward the first cell every frame can oscillate at corners or stop at a gate.
  if(!target){const points=route(e,this,obstacles,28);for(let i=points.length-1;i>=0;i--)if(!crosses(e,points[i],obstacles,28)){target=points[i];break;}}
  if(!target)return;const v=direction(e,target);e.face=direction(e,this);const step=Math.min(dist(e,target),32*dt*this.enemyMoveRate(e));e.x+=v.x*step;e.y+=v.y*step;}
 bossStep(e:Enemy,dt:number){this.walkBoss(e,dt);super.bossStep(e,dt);}

 enemyStep(e:Enemy,dt:number){if(e.stun>0)return;const target=this.stageId==='1-2'&&e.objective?{x:480,y:355}:this;const d=dist(e,target);
 if(this.stageId!=='1-2'&&!e.warning&&d>250)return;
 if(e.warning||(d<(e.type==='soot'?100:65)&&this.lineOfSight(e,target))){super.enemyStep(e,dt);return;}
 e.wait-=dt;let cached=this.paths.get(e.id);if(!cached||(cached.time-=dt)<=0||dist(e,cached.point)<12){const points=route(e,target,this.navSolids);cached={time:.45,point:points[0]||target};this.paths.set(e.id,cached);}e.face=direction(e,cached.point);const speed=(e.type==='soot'?54:40)*this.enemyMoveRate(e);if(d>38){e.x+=e.face.x*speed*dt;e.y+=e.face.y*speed*dt;}}
 melee(range:number,damage:number,skill:boolean,cone:number){const before=new Map(this.enemies.map(e=>[e.id,{x:e.x,y:e.y}]));super.melee(range,damage,skill,cone);for(const e of this.enemies)this.resolveEnemyMovement(e,before.get(e.id)||e);}
 hitEnemy(e:Enemy,damage:number,skill:boolean,attacker:Hero=this.hero){const wasAlive=e.hp>0,key=this.spawnRefs.get(e.id)||'serial-'+(e.serial??0);const amount=super.hitEnemy(e,damage,skill,attacker);if(e.hp<=0){if(wasAlive)this.createEnemyLoot(this.stageId+'/enemy/'+key,e);if(e.type==='boss')this.purifyAt={x:e.x,y:e.y};const ref=this.spawnRefs.get(e.id);if(ref)this.cleared.add(ref);if(e.type==='boss')this.talk('솔깃','매듭이 드러났어. 벽화를 먼저 봐도 좋아. 준비되면 돌장군 곁에서 E를 길게!');}return amount;}
 missionStep(dt:number){if(this.stageId!=='1-2'||!this.defenseStarted)return;this.defenseTime=Math.min(90,this.defenseTime+dt);if(this.wave<3&&this.defenseTime>=this.wave*30)this.enqueueWave();if(this.queue.length&&this.enemies.length<5){const type=this.queue.shift()!,n=this.spawnCount;this.spawn(type,n%2?85:875,320+(n%3)*65);}}
 missionCompletion(){if(!this.playing)return;if(this.stageId==='1-2'&&this.defenseStarted&&this.defenseTime>=90&&!this.enemies.length&&!this.queue.length)this.complete();if(['P-01','1-1'].includes(this.stageId)){const mandatory=this.config.spawns.filter(x=>x.mandatory).every(x=>this.cleared.has(x.id));const objects=this.landmarks.filter(l=>['ember','lamp','beacon'].includes(l.kind)).every(l=>this.flags.has(l.id));const exit=this.landmarks.find(l=>l.kind==='exit')!;if(mandatory&&objects&&dist(this,exit)<38)this.complete();}}
 available(l:Landmark){if(this.flags.has(l.id)||l.kind==='exit')return false;if(l.kind==='lamp'&&!this.flags.has('ember'))return false;if(l.id==='purify'&&this.phase!=='purify')return false;if(l.id==='gate'&&this.phase!=='approach')return false;if(l.id==='defense'&&this.defenseStarted)return false;return true;}
 interact(){if(!this.playing||this.stun>0)return false;if(this.pickupNearby())return true;
 const l=this.primaryInvestigation()||this.landmarks.filter(x=>this.available(x)&&dist(this,x)<INTERACTION_RADIUS).sort((a,b)=>dist(this,a)-dist(this,b))[0];if(!l){const near=this.landmarks.filter(x=>this.available(x)&&dist(this,x)<INTERACTION_NOTICE_RADIUS).sort((a,b)=>dist(this,a)-dist(this,b))[0];this.say(near?landmarkCaption(near)+' · 조금 더 가까이 이동한 뒤 조사해요.':'지도 표식 곁에서 E를 길게 · 완료된 표식은 다시 보상하지 않아요.');return false;}
 if(['lamp','beacon','courier'].includes(l.kind)&&this.enemies.some(e=>e.hp>0&&dist(e,l)<105)){this.say('가까운 그을음을 먼저 정화하거나 멀리 유인해요.');return false;}if(!this.prepareFire(l))return false;this.channel={id:l.id,time:0,total:l.duration,...(isFire(l)?{fuel:this.availableFuel()}: {})};return true;}
 perform(l:Landmark){this.flags.add(l.id);this.effect('purify',l.x,l.y);this.channel=null;
 if(l.kind==='ember')this.talk('재콩','이건 본불이 아니라 마지막 잔불이야. 길등에 나누어 주렴.');
 if(l.kind==='lamp')this.talk('여울','불은 나눌수록 길을 오래 비춰 주네.');
 if(l.kind==='beacon')this.talk('호담','봉화가 살아났어! 아직 가지 않은 샛길도 살펴보자.');
 if(l.kind==='courier')this.talk('연락병','고마워요. 성문 안의 돌장군이 주민들을 막고 있어요.');
 if(l.kind==='mural')this.talk('솔깃','세 매듭은 서로 다른 깃발이 함께 지켰던 약속이구나.');
 const index=this.config.checkpointFlags.indexOf(l.id);if(index>=0)this.saveCheckpoint(index+1);
 if(l.id==='defense'){this.defenseStarted=true;this.enqueueWave();this.talk('여울','사람들이 저쪽에서 오고 있어. 90초 동안 등불을 지키고 남은 그을음도 정화하자. 돌아올 길이 끝까지 보여야 하니까.');this.onConversation({kind:'phase',speaker:'여울',text:this.dialogue.text});}
 if(l.id==='gate'){this.phase='boss';this.enemies=[];this.spawn('boss',710,270);this.talk('호담','돌장군이 움직여. 붉은 예고를 피한 뒤 열린 매듭을 노리자. 쓰러지면 곁에서 E를 길게 눌러 남은 그을음도 풀어 줘.');this.onConversation({kind:'phase',speaker:'호담',text:this.dialogue.text});}
 if(l.kind==='purify')this.complete();}
 optionalComplete(){return this.stageId==='P-01'?this.optionalDodge:this.stageId==='1-1'?this.flags.has('courier-a')&&this.flags.has('courier-b'):this.stageId==='1-2'?this.lantern>=50:this.flags.has('mural');}
 complete(){if(this.finished||!this.playing||this.hp<=0||this.stageId==='1-2'&&this.lantern<=0)return;this.finished=true;this.phase='ending';this.channel=null;this.enemies=[];this.arrows=[];this.onComplete({stage:this.stageId,optional:this.optionalComplete(),seconds:this.elapsed});this.talk(...this.config.clear[0]);}
 step(raw:number,input:Input={x:0,y:0}){if(!this.playing)return;const dt=Math.max(0,Math.min(.05,raw));this.totalActive+=dt;this.moneyNotice.time=Math.max(0,this.moneyNotice.time-dt);this.itemCd=Math.max(0,this.itemCd-dt);this.refreshFood();this.shoutCd=Math.max(0,this.shoutCd-dt);this.pitGrace=Math.max(0,this.pitGrace-dt);this.dialogue.time=Math.max(0,this.dialogue.time-dt);for(const [id,s] of this.slow)if((s.time-=dt)<=0)this.slow.delete(id);
 super.step(dt,input);this.pickupMoney();if(!this.introSecond&&this.elapsed>8&&this.dialogue.time===0){this.introSecond=true;this.talk(...this.config.intro[1]);}if(this.channel){const l=this.landmarks.find(x=>x.id===this.channel!.id)!;if(!input.interact||this.stun>0||dist(this,l)>INTERACTION_RADIUS){if(input.interact&&dist(this,l)>INTERACTION_RADIUS)this.say('조사 범위를 벗어났어요 · 표식 가까이에서 다시 길게 눌러요.');this.channel=null;}else{this.channel.time+=dt;if(this.channel.time>=this.channel.total)this.finishInteraction(l);}}}
 protected snapshotMap():any{return {solids:this.config.solids,hazards:this.config.hazards,landmarks:this.landmarks,route:route(this,this.target,this.navSolids)};}
 protected snapshotData():any{return {...super.snapshotData(),supplies:this.supplies,leafDrops:this.leafDrops,moneyDrops:this.moneyDrops,moneyNotice:this.moneyNotice,preferredFuel:this.preferredFuel,itemCd:this.itemCd,stage:this.stageId,stageTitle:this.config.title,flags:[...this.flags],cleared:[...this.cleared],optional:this.optionalComplete(),optionalDodge:this.optionalDodge,seenHeroes:[...this.seenHeroes],channel:this.channel,dialogue:this.dialogue,shoutUnlocked:this.shoutUnlocked,shoutCd:this.shoutCd,slow:[...this.slow].map(([id,s])=>({id,...s})),checkpointState:this.checkpointState,missionTarget:this.target,map:this.snapshotMap(),totalActive:this.totalActive};}
}
