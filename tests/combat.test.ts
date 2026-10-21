import test from 'node:test';
import assert from 'node:assert/strict';
import {Combat,blankInput,RULES,type Hazard} from '../src/game/combat';
const STEP=1/120;
test('PQ01 active expiry minus one tick hits, exact expiry and next tick do not hit invisibly',()=>{
 for(const kind of ['circle','row','column'] as const){
  for(const remaining of [STEP*2,STEP,0]){
   const m=isolated();m.hazards=[hazard(kind,{active:remaining})];m.tick(STEP,blankInput());
   assert.equal(m.hp,remaining>STEP?5:6,kind+' active='+remaining);
   if(remaining<=STEP)assert.equal(m.hazards.length,0);
  }
 }
});
test('PQ01 actual dodge, damage and skill expiry are probed with fresh hazards at minus/exact/plus tick',()=>{
 for(const source of ['dodge','hit','skill'] as const){
  const duration=source==='dodge'?RULES.dodgeDuration:source==='hit'?RULES.hitInvulnerable:.7;
  const expiry=Math.ceil(duration/STEP);
  for(const offset of [-1,0,1]){
   const m=isolated();
   if(source==='dodge')m.tick(STEP,{...blankInput(),dodge:true});
   if(source==='skill'){m.bond=100;m.tick(STEP,{...blankInput(),skill:true});}
   if(source==='hit'){m.hazards=[hazard('circle',{size:1000})];m.tick(STEP,blankInput());m.hazards=[];}
   const hp=m.hp;
   for(let i=0;i<expiry+offset-1;i++)m.tick(STEP,blankInput());
   m.hazards=[hazard('circle',{id:200+offset,size:1000,x:m.x,y:m.y})];m.tick(STEP,blankInput());
   assert.equal(m.hp,offset<0?hp:hp-1,source+' expiry offset '+offset+' remaining '+m.invulnerable);
  }
 }
});
function isolated(){const m=new Combat();m.begin();m.nextWave=Infinity;return m;}
function hazard(kind:Hazard['kind'],overrides:Partial<Hazard>={}):Hazard{return {id:100,kind,x:480,y:400,size:50,warn:0,active:.5,hit:false,owner:0,...overrides};}
test('PQ01 all three danger shapes include the exact player-radius boundary',()=>{
 for(const kind of ['circle','row','column'] as const){
  const m=isolated(),h=hazard(kind);const edge=h.size+RULES.playerRadius;
  for(const sign of [-1,1]){
   m.x=h.x+(kind==='row'?0:sign*edge);m.y=h.y+(kind==='row'?sign*edge:0);assert.equal(m.contains(h),true,kind+' on boundary');
   m.x=h.x+(kind==='row'?0:sign*(edge+.001));m.y=h.y+(kind==='row'?sign*(edge+.001):0);assert.equal(m.contains(h),false,kind+' outside');
  }
 }
});
test('PQ01 warning end activates once, no early damage, identical shapes',()=>{
 for(const kind of ['circle','row','column'] as const){
  const m=isolated();m.hazards=[hazard(kind,{warn:STEP*2})];
  m.tick(STEP,blankInput());assert.equal(m.hp,6);assert.ok(m.hazards[0].warn>0);
  m.tick(STEP,blankInput());assert.equal(m.hp,5);assert.equal(m.hazards[0].hit,true);
  tick(m,.2);assert.equal(m.hp,5);
 }
});
test('PQ01 invulnerability end minus one tick, exact end and plus one tick',()=>{
 for(const duration of [RULES.dodgeDuration,RULES.hitInvulnerable,.7]){
  for(const offset of [-STEP,0,STEP]){
   const m=isolated();m.invulnerable=STEP+offset;m.hazards=[hazard('circle')];
   m.tick(STEP,blankInput());
   assert.equal(m.hp,offset>0?6:5,'remaining protection '+(STEP+offset)+' of '+duration);
  }
 }
 // Duration preservation before the boundary, independently of rendering.
 for(const duration of [RULES.dodgeDuration,RULES.hitInvulnerable,.7]){
  const m=isolated();
  if(duration===RULES.dodgeDuration)m.tick(STEP,{...blankInput(),dodge:true});
  else if(duration===RULES.hitInvulnerable)m.damage();
  else {m.bond=100;m.tick(STEP,{...blankInput(),skill:true});}
  assert.equal(m.invulnerable,duration);
  const expiry=Math.ceil(duration/STEP);
  for(let i=0;i<expiry-1;i++)m.tick(STEP,blankInput());
  assert.ok(m.invulnerable>0,'protected one tick before '+duration);
  m.tick(STEP,blankInput());assert.ok(m.invulnerable<1e-9,'at discrete expiry '+duration);
  m.tick(STEP,blankInput());assert.equal(m.invulnerable,0,'expired one tick after '+duration);
 }
});
test('PQ01 dodge and skill repeated inputs cannot bypass cooldown or extend invulnerability',()=>{
 const m=isolated();m.bond=100;m.hp=3;
 m.tick(STEP,{...blankInput(),dodge:true,skill:true});
 assert.equal(m.dodges,1);assert.equal(m.skills,1);assert.equal(m.hp,4);assert.equal(m.invulnerable,.7);
 m.bond=100;
 for(let i=0;i<20;i++)m.tick(STEP,{...blankInput(),dodge:true,skill:true});
 assert.equal(m.dodges,1);assert.equal(m.skills,1);assert.ok(m.invulnerable<.7);
});
test('PQ01 same tick attack and lethal hazard resolve to one defeat, then clean boss restart',()=>{
 const m=isolated();m.phase='boss';m.spawn(true);m.x=480;m.y=280;m.hp=1;
 m.boss!.hp=2;m.hazards=[hazard('circle',{x:480,y:280})];
 m.tick(STEP,{...blankInput(),attack:true});
 assert.equal(m.phase,'defeat');assert.equal(m.hp,0);assert.equal(m.defeatedBoss,true);
 const result=m.snapshot();tick(m,1,{...blankInput(),attack:true,skill:true,dodge:true});
 assert.deepEqual(m.snapshot(),result);m.begin();
 assert.equal(m.phase,'battle');assert.equal(m.hp,6);assert.equal(m.enemies.length,0);assert.equal(m.hazards.length,0);assert.equal(m.defeatedBoss,false);assert.equal(m.runId,2);
});
const tick=(m:Combat,t:number,input=blankInput())=>{for(let i=0;i<Math.round(t*120);i++)m.tick(1/120,input);};
test('title and results freeze combat; restart replaces every transient state',()=>{
 const m=new Combat();tick(m,1);assert.equal(m.elapsed,0);
 m.begin();tick(m,1);m.bond=100;m.skill();m.finish('defeat');const time=m.elapsed;
 tick(m,10);assert.equal(m.elapsed,time);m.begin();assert.equal(m.hp,6);assert.equal(m.elapsed,0);assert.equal(m.skills,0);assert.equal(m.bond,0);assert.equal(m.hazards.length,0);assert.equal(m.runId,2);
});
test('normalised diagonal movement and clamped arena bounds',()=>{
 const a=new Combat(),b=new Combat();a.begin();b.begin();const x=a.x,y=a.y;
 tick(a,.5,{...blankInput(),x:1});tick(b,.5,{...blankInput(),x:1,y:1});
 assert.ok(Math.abs(Math.hypot(b.x-x,b.y-y)-(a.x-x))<.001);
 tick(a,20,{...blankInput(),x:1,y:1});assert.equal(a.x,960-RULES.margin);assert.equal(a.y,580-RULES.margin);
});
test('telegraph and active hit use the same circle/ribbon boundary including player radius',()=>{
 const m=new Combat();m.begin();m.nextWave=999;
 const h:Hazard={id:99,kind:'circle',x:480,y:400,size:50,warn:.5,active:.3,hit:false,owner:0};
 m.hazards=[h];tick(m,.3);assert.equal(m.hp,6);tick(m,.3);assert.equal(m.hp,5);tick(m,.1);assert.equal(m.hp,5);
 m.x=546;assert.equal(m.contains({...h,x:480,y:400}),true);m.x=546.01;assert.equal(m.contains({...h,x:480,y:400}),false);
 m.y=454;assert.equal(m.contains({...h,kind:'row',size:38}),true);m.y=454.01;assert.equal(m.contains({...h,kind:'row',size:38}),false);
});
test('dodge invulnerability, cooldown and hit protection prevent multiple damage',()=>{
 const m=new Combat();m.begin();m.nextWave=999;
 m.tick(.01,{...blankInput(),dodge:true});m.damage();assert.equal(m.hp,6);
 tick(m,.3);m.damage();assert.equal(m.hp,5);m.damage();assert.equal(m.hp,5);
 m.tick(.01,{...blankInput(),dodge:true});assert.equal(m.dodges,1);
 tick(m,1);m.damage();assert.equal(m.hp,4);m.tick(.01,{...blankInput(),dodge:true});assert.equal(m.dodges,2);
});
test('melee needs range; vulnerability rewards a boss opening',()=>{
 const m=new Combat();m.begin();m.nextWave=999;m.spawn(true);const b=m.boss!;
 m.attack();assert.equal(b.hp,RULES.bossHp);m.y=290;m.attack();assert.equal(b.hp,RULES.bossHp-2);
 b.vulnerable=2;m.attack();assert.equal(b.hp,RULES.bossHp-12);
});
test('skill requires 100 bond and cooldown; capped heal; cannot double cast',()=>{
 const m=new Combat();m.begin();m.nextWave=999;m.spawn();m.hp=4;m.bond=100;
 m.tick(.01,{...blankInput(),skill:true});assert.equal(m.skills,1);assert.equal(m.hp,5);assert.equal(m.bond,5); // kill adds 5
 m.bond=100;m.tick(.01,{...blankInput(),skill:true});assert.equal(m.skills,1);
});
test('boss waits for 12 kills AND minimum time; alternates both fixed warning shapes',()=>{
 const m=new Combat();m.begin();m.spawned=12;m.kills=12;m.elapsed=74;
 tick(m,.5);assert.equal(m.phase,'battle');tick(m,.6);assert.equal(m.phase,'boss');
 tick(m,2.1);assert.equal(m.pattern,1);assert.ok(m.hazards.some(h=>h.kind==='circle'));
 tick(m,5);assert.equal(m.pattern,2);assert.ok(m.hazards.some(h=>h.kind==='row'));assert.ok(m.hazards.some(h=>h.kind==='column'));
});
test('defeat wins simultaneous boss/player death and final normal kill; result is stable',()=>{
 const m=new Combat();m.begin();m.nextWave=999;m.spawn(true);m.boss!.hp=0;m.hp=0;m.tick(.01,blankInput());
 assert.equal(m.phase,'defeat');m.finish('victory');assert.equal(m.phase,'defeat');
 const n=new Combat();n.begin();n.kills=11;n.spawned=12;n.elapsed=100;n.hp=0;n.enemies=[{id:2,x:100,y:100,hp:0,max:24,next:1,boss:false,vulnerable:0}];n.tick(.01,blankInput());assert.equal(n.phase,'defeat');assert.equal(n.boss,undefined);
});
test('time-based speed and cooldown agree at 30/60/120fps',()=>{
 const values=[30,60,120].map(f=>{const m=new Combat();m.begin();m.nextWave=999;m.attackCd=1;m.dodgeCd=1;for(let i=0;i<f*.5;i++)m.tick(1/f,{...blankInput(),x:1});return m;});
 for(const m of values){assert.ok(Math.abs(m.attackCd-.5)<1e-8);assert.ok(Math.abs(m.dodgeCd-.5)<1e-8);assert.ok(Math.abs(m.x-values[0].x)<1e-7);}
});

