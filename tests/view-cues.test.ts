import test from 'node:test';
import assert from 'node:assert/strict';
import {Combat,blankInput,type Hazard} from '../src/game/combat';
import {AttackFeedback,skillCue,viewCues,hatchSegments} from '../src/ui/view-cues';
import {fitFrame} from '../src/ui/frame-fit';
const step=1/120;
function model(){const m=new Combat();m.begin();m.nextWave=Infinity;return m;}
test('clarity: actual melee Effect boundary normal130 and boss148, including opposite facing',()=>{
 for(const boss of [false,true])for(const delta of [-.1,0,.1]){
  const m=model(),feedback=new AttackFeedback();m.x=400;m.y=300;m.faceX=-1;m.faceY=0;m.spawn(boss);const e=m.enemies[0];e.x=m.x+(boss?148:130)+delta;e.y=m.y;const hp=e.hp;
  m.attack();feedback.observe(m);const cue=feedback.read(m);assert.equal(cue?.kind,delta<=0?'hit':'miss');assert.equal(e.hp<hp,delta<=0);
  if(delta<=0){assert.equal(cue?.targetId,e.id);assert.equal(cue?.x,e.x);}else assert.equal(cue?.x,m.x-95);
 }
});
test('clarity: multiple enemies feedback follows existing nearest selection and never stale lastAttackTarget',()=>{
 const m=model(),f=new AttackFeedback();m.spawn();m.spawn();m.enemies[0].x=m.x+80;m.enemies[0].y=m.y;m.enemies[1].x=m.x-40;m.enemies[1].y=m.y;
 m.attack();f.observe(m);assert.equal(f.read(m)?.targetId,m.enemies[1].id);const stale=m.lastAttackTarget;
 for(const e of m.enemies)e.x=50; m.elapsed+=.5;m.effects=[];m.attack();f.observe(m);
 assert.equal(m.lastAttackTarget,stale);assert.equal(f.read(m)?.kind,'miss');assert.equal(f.read(m)?.targetId,undefined);
});
test('clarity: rejected cooldown emits no miss, hints throttle and no-enemy boss wait suppresses approach',()=>{
 const m=model(),f=new AttackFeedback();m.spawn();m.enemies[0].x=50;m.enemies[0].y=100;m.enemies[0].next=999;
 m.tick(step,{...blankInput(),attack:true});f.observe(m);assert.equal(f.read(m)?.kind,'miss');const first=m.attacks;
 m.tick(step,{...blankInput(),attack:true});f.observe(m);assert.equal(m.attacks,first);
 m.elapsed=1;m.effects=[];m.attack();f.observe(m);assert.equal(f.read(m),null,'no repeated hint inside1.5s');
 m.elapsed=1.6;m.attack();f.observe(m);assert.equal(f.read(m)?.kind,'miss');
 m.enemies=[];m.kills=12;assert.equal(viewCues(m,f.read(m)).attackHint,'');assert.match(viewCues(m).message,/보스 대기/);
 m.begin();f.observe(m);assert.equal(f.read(m),null);
});
test('clarity: K four states and every positive cooldown reads at least0.1, without false healing',()=>{
 assert.equal(skillCue(100,0).state,'ready');assert.equal(skillCue(99,0).state,'bond');assert.equal(skillCue(100,12).state,'cooldown');assert.equal(skillCue(99,12).state,'both');
 for(const cd of [Number.EPSILON,.00001,.01,.099,11.01]){const c=skillCue(100,cd);assert.equal(c.ready,false);assert.doesNotMatch(c.reuse,/0\.0초/);}
 const m=model();m.bond=100;m.hp=6;m.skill();assert.equal(m.hp,6);assert.doesNotMatch(JSON.stringify(viewCues(m)),/\+1/);
});
test('clarity: both boss patterns keep warning then active AND opening then opening alone; danger takes priority',()=>{
 for(const pattern of [0,1]){
  const m=model();m.phase='boss';m.spawn(true);m.boss!.next=0;m.pattern=pattern;
  m.tick(step,blankInput());assert.equal(viewCues(m).danger,'warning');assert.equal(viewCues(m).bossOpen,false);
  for(let i=0;i<160&&viewCues(m).danger!=='active';i++)m.tick(step,blankInput());
  assert.equal(viewCues(m).danger,'active');assert.equal(viewCues(m).bossOpen,true);assert.match(viewCues(m).message,/공격 진행 중/);
  for(let i=0;i<50&&m.hazards.length;i++)m.tick(step,blankInput());
  assert.equal(viewCues(m).danger,'none');assert.equal(viewCues(m).bossOpen,true);assert.match(viewCues(m).message,/기력 베기 피해 증가/);assert.doesNotMatch(viewCues(m).message,/안전/);
 }
});
test('clarity: display read leaves all Combat bytes untouched and hatch endpoints stay on logical geometry',()=>{
 const m=model();const before=JSON.stringify(m);viewCues(m);assert.equal(JSON.stringify(m),before);
 for(const kind of ['circle','row','column'] as const){const h:Hazard={id:1,kind,x:480,y:300,size:38,warn:0,active:.3,hit:false,owner:1};const segments=hatchSegments(h);assert.ok(segments.length>0);
 for(const line of segments)for(const [x,y] of [[line[0],line[1]],[line[2],line[3]]]){if(kind==='circle')assert.ok(Math.hypot(x-h.x,y-h.y)<=h.size+1e-8);else if(kind==='row')assert.ok(Math.abs(y-h.y)<=h.size+1e-8);else assert.ok(Math.abs(x-h.x)<=h.size+1e-8);}}
});
test('clarity: frame fits all requested PC sizes without distorting960:580',()=>{
 for(const [w,h] of [[1024,768],[1366,768],[1440,900],[1280,640],[1024,600]]){const f=fitFrame(w-40,h,70,170);assert.ok(f.width<=w-40);assert.ok(f.arenaHeight+70+170+22<=h);assert.ok(Math.abs(f.arenaWidth/f.arenaHeight-960/580)<1e-9);}
});
