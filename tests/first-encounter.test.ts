import test from 'node:test';import assert from 'node:assert/strict';
import {Combat,blankInput,RULES} from '../src/game/combat';
import {FIRST_ENCOUNTER} from '../src/game/first-encounter';
import {PresentationFlow,FIRST_CLEAR_SECONDS} from '../src/ui/presentation-flow';
import {viewCues,skillCue} from '../src/ui/view-cues';
const dt=1/120;
function start(){const m=new Combat();m.begin();m.tick(dt,blankInput());return m;}
function advance(m:Combat,t:number,input=blankInput()){for(let i=0;i<Math.ceil(t/dt);i++)m.tick(dt,input);}
function killFirst(m:Combat){for(let i=0;i<200&&m.kills===0;i++)m.tick(dt,{...blankInput(),attack:true});assert.equal(m.kills,1);assert.ok(m.events.includes('clear'));}
test('first encounter starts with one real18HP enemy; quick/no-dodge kill releases exactly two reinforcements',()=>{
 const m=start();assert.equal(m.enemies.length,1);assert.equal(m.spawned,1);assert.equal(m.enemies[0].hp,FIRST_ENCOUNTER.hp);assert.equal(m.bond,0);assert.equal(m.invulnerable,0);
 killFirst(m);assert.ok(m.elapsed<FIRST_ENCOUNTER.initialDelay);assert.equal(m.dodges,0);assert.equal(m.firstEncounter.avoidedCount,0);assert.equal(m.firstEncounter.firstKillCount,1);assert.equal(m.bond,19,'normal hit7+7 and kill5 only');
 advance(m,1.18);assert.equal(m.spawned,1);advance(m,.04);assert.equal(m.spawned,3);assert.equal(m.enemies.length,2);assert.ok(m.enemies.every(e=>e.hp===24&&e.max===24));
});
test('late controlled kill has no timeout, no wave pileup, and reaches12 kills then the unchanged boss',()=>{
 const m=start();m.enemies[0].next=Infinity;advance(m,90);assert.equal(m.phase,'battle');assert.equal(m.spawned,1);assert.equal(m.kills,0);assert.equal(m.hp,6);
 killFirst(m);assert.ok(m.firstEncounter.firstKillAt!>90);advance(m,1.22);assert.equal(m.spawned,3);assert.equal(m.enemies.length,2);
 for(let i=0;i<20000&&m.phase!=='boss';i++){
  const e=m.enemies[0];if(e){m.x=e.x;m.y=e.y;for(const enemy of m.enemies)enemy.next=Infinity;}
  m.tick(dt,{...blankInput(),attack:true});
 }
 assert.equal(m.phase,'boss');assert.equal(m.kills,12);assert.equal(m.boss?.hp,RULES.bossHp);assert.equal(m.firstEncounter.firstKillCount,1);assert.ok(m.elapsed>140);assert.equal(m.hp,6);
});
test('standing still can lose; restart resets first encounter without any mandatory explanation wait',()=>{
 const m=start();advance(m,40);assert.equal(m.phase,'defeat');assert.equal(m.hp,0);assert.equal(m.kills,0);assert.equal(m.firstEncounter.firstKillCount,0);
 const frozen=m.snapshot();advance(m,2,{...blankInput(),attack:true,skill:true});assert.deepEqual(m.snapshot(),frozen);
 m.begin();assert.equal(m.runId,2);assert.equal(m.elapsed,0);assert.equal(m.firstEncounter.firstKillCount,0);assert.equal(m.firstEncounter.firstSkillReadyAt,null);m.tick(dt,blankInput());assert.equal(m.enemies.length,1);assert.equal(m.hp,6);
});
test('Space press alone is not avoidance; only threatened active geometry or actual dodge block can prove it',()=>{
 const early=start();early.tick(dt,{...blankInput(),dodge:true});advance(early,3);assert.equal(early.dodges,1);assert.equal(early.firstEncounter.avoidedCount,0);assert.equal(early.hp,5);assert.equal(viewCues(early).avoidanceHint,'');
 const escaped=start();advance(escaped,1.3);assert.ok(escaped.hazards[0].warn>0);advance(escaped,1.1,{...blankInput(),x:1});advance(escaped,.4);assert.equal(escaped.hp,6);assert.equal(escaped.dodges,0);assert.equal(escaped.firstEncounter.avoidedCount,1);assert.match(viewCues(escaped).avoidanceHint,/위험을 피했어요/);
 const dodge=start();for(let i=0;i<400&&!dodge.hazards.some(h=>h.warn>0&&h.warn<.1);i++)dodge.tick(dt,blankInput());dodge.tick(dt,{...blankInput(),dodge:true});advance(dodge,.5);assert.equal(dodge.hp,6);assert.equal(dodge.firstEncounter.avoidedCount,1);assert.equal(dodge.bond,9,'existing hazard dodge reward only');
 const protectedOnly=start();advance(protectedOnly,1.3);protectedOnly.invulnerable=3;advance(protectedOnly,1.5);assert.equal(protectedOnly.hp,6);assert.equal(protectedOnly.firstEncounter.avoidedCount,0,'hit-protection overlap is not player avoidance proof');
});
test('first clear response consumes only actual HP0+clear, once per run, with result/pause/suspend precedence',()=>{
 const m=start(),p=new PresentationFlow();p.observe(m.snapshot());assert.equal(p.cheerVisible,false);m.tick(dt,{...blankInput(),dodge:true});p.observe(m.snapshot());assert.equal(p.cheerVisible,false);
 // Real attack results, after the dodge expires; no fabricated kill counter.
 advance(m,.3);m.x=m.enemies[0].x;m.y=m.enemies[0].y;killFirst(m);p.observe(m.snapshot());assert.equal(p.cheerRemaining,FIRST_CLEAR_SECONDS);p.tick(.3);const remainder=p.cheerRemaining;p.observe(m.snapshot());assert.equal(p.cheerRemaining,remainder);p.tick(1);p.observe(m.snapshot());assert.equal(p.cheerVisible,false);
 p.observe({...m.snapshot(),runId:2});assert.equal(p.cheerVisible,true);p.suspend();assert.equal(p.cheerVisible,false);p.observe({...m.snapshot(),runId:2});assert.equal(p.cheerVisible,false);
 p.observe({...m.snapshot(),runId:3},true);assert.equal(p.cheerVisible,false);p.observe({...m.snapshot(),runId:3});assert.equal(p.cheerVisible,false);
 p.observe({...m.snapshot(),runId:4,phase:'defeat'});assert.equal(p.cheerVisible,false);
 m.begin();m.tick(dt,blankInput());p.observe(m.snapshot());assert.equal(p.cheerVisible,false);killFirst(m);p.observe(m.snapshot());assert.equal(p.cheerVisible,true);
});
test('normal K rules and4 states persist; ready-time metrics do not grant gauge or a skill',()=>{
 const m=start();killFirst(m);assert.equal(m.firstEncounter.firstSkillReadyAt,null);assert.equal(m.skills,0);assert.equal(m.bond,19);m.tick(dt,{...blankInput(),skill:true});assert.equal(m.skills,0);
 m.bond=99;m.skillCd=0;m.tick(dt,blankInput());assert.equal(m.firstEncounter.firstSkillReadyAt,null);assert.equal(skillCue(m.bond,m.skillCd).state,'bond');
 m.bond=100;m.hp=6;m.tick(dt,{...blankInput(),skill:true});assert.equal(m.skills,1);assert.equal(m.hp,6);assert.equal(m.bond,0);assert.equal(m.skillCd,12);assert.equal(m.invulnerable,.7);assert.ok(m.firstEncounter.firstSkillReadyAt!==null);const ready=m.firstEncounter.firstSkillReadyAt;
 m.bond=100;m.tick(dt,{...blankInput(),skill:true});assert.equal(m.skills,1);assert.equal(m.firstEncounter.firstSkillReadyAt,ready);assert.equal(skillCue(m.bond,m.skillCd).state,'cooldown');assert.equal(skillCue(1,m.skillCd).state,'both');assert.equal(skillCue(100,0).state,'ready');
});
