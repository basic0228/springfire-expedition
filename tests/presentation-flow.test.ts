import test from 'node:test';
import assert from 'node:assert/strict';
import {PresentationFlow,INTRO_SECONDS,CUTIN_SECONDS} from '../src/ui/presentation-flow';
import {InputReleaseGate} from '../src/ui/input-release-gate';
import {Combat} from '../src/game/combat';

test('intro stays outside Combat and completes once at two active seconds',()=>{
 const f=new PresentationFlow(),m=new Combat();let starts=0;
 assert.equal(f.requestStart(),'intro');assert.equal(f.requestStart(),'ignored');
 for(let i=0;i<239;i++){if(f.tick(1/120)){m.begin();starts++;}}
 assert.equal(m.elapsed,0);assert.equal(m.enemies.length,0);assert.equal(starts,0);
 if(f.tick(1/120)){m.begin();starts++;}
 assert.equal(f.introElapsed,INTRO_SECONDS);assert.equal(starts,1);assert.equal(m.runId,1);
 assert.equal(f.skipIntro(),false);assert.equal(f.tick(1),false);assert.equal(f.requestStart(),'ignored');
});
test('skip and timeout races start at most once; repeat restart skips intro',()=>{
 for(const skipFirst of [true,false]){
  const f=new PresentationFlow();f.requestStart();let count=0;
  if(skipFirst){if(f.skipIntro())count++;if(f.tick(2))count++;}
  else{if(f.tick(2))count++;if(f.skipIntro())count++;}
  assert.equal(count,1);
  f.observe({phase:'defeat',runId:1,skills:0});assert.equal(f.requestStart(),'combat');
 }
});
test('intro suspend freezes active time and hidden skip cannot start combat',()=>{
 const f=new PresentationFlow();f.requestStart();f.tick(.8);f.suspend();
 assert.equal(f.introPaused,true);assert.equal(f.tick(60),false);assert.equal(f.introElapsed,.8);
 assert.equal(f.skipIntro(false),false);assert.equal(f.mode,'intro-paused');
 f.toggleIntroPause();assert.equal(f.tick(1.21),true);
});
test('only an actual first skill increment shows the nonblocking cutin per run',()=>{
 const f=new PresentationFlow();f.observe({phase:'battle',runId:1,skills:0});
 assert.equal(f.cutinVisible,false);f.observe({phase:'battle',runId:1,skills:0});assert.equal(f.cutinVisible,false);
 f.observe({phase:'battle',runId:1,skills:1});assert.equal(f.cutinRemaining,CUTIN_SECONDS);
 f.tick(.3);f.observe({phase:'battle',runId:1,skills:1});assert.ok(f.cutinRemaining<.31);
 f.tick(.31);assert.equal(f.cutinVisible,false);
 f.observe({phase:'boss',runId:1,skills:2});assert.equal(f.cutinVisible,false);
 f.observe({phase:'battle',runId:2,skills:0});f.observe({phase:'battle',runId:2,skills:1});assert.equal(f.cutinVisible,true);
 for(let i=0;i<72;i++)f.tick(1/120);assert.equal(f.cutinVisible,false);
});
test('pause, suspend, result and dispose cancel cutin without rearming the same run',()=>{
 for(const action of ['pause','suspend','result','dispose']){
  const f=new PresentationFlow();f.observe({phase:'battle',runId:1,skills:1});
  if(action==='pause')f.observe({phase:'battle',runId:1,skills:1},true);
  if(action==='suspend')f.suspend();
  if(action==='result')f.observe({phase:'victory',runId:1,skills:1});
  if(action==='dispose')f.dispose();
  assert.equal(f.cutinVisible,false);
  f.observe({phase:'battle',runId:1,skills:1});assert.equal(f.cutinVisible,false);
 }
});
test('a skill that ends a run never puts the cutin above the result',()=>{
 const f=new PresentationFlow();f.observe({phase:'battle',runId:1,skills:0});
 f.observe({phase:'victory',runId:1,skills:1});assert.equal(f.cutinVisible,false);assert.equal(f.mode,'result');
});
test('input release gate masks held/repeated keys until keyup, then accepts fresh input',()=>{
 const g=new InputReleaseGate();g.down('KeyW');g.down('Space');g.blockHeld();
 g.down('KeyW');assert.equal(g.isBlocked('KeyW'),true);assert.equal(g.isBlocked('Space'),true);
 g.down('KeyJ');assert.equal(g.isBlocked('KeyJ'),false);
 g.up('KeyW');g.down('KeyW');assert.equal(g.isBlocked('KeyW'),false);
 g.reset();assert.deepEqual(g.blockedCodes,[]);
});
