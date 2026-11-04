import test from 'node:test';import assert from 'node:assert/strict';
import {Expedition} from '../src/game/expedition';import {ChapterWorld} from '../src/campaign/world';import {RiverWorld} from '../src/campaign/river';import {RoyalWorld} from '../src/campaign/royal';import {FinaleWorld,MOUNTAIN_GATES} from '../src/campaign/finale';

test('snapshots detach mutable combat, inventory and chapter-map data at every inheritance level',()=>{
 for(const m of [new Expedition(),new ChapterWorld('P-01'),new RiverWorld('2-1'),new RoyalWorld('3-1'),new FinaleWorld('4-1')]){
  const s=m.snapshot(),face={...m.face},hp=m.enemies[0]?.hp;s.face.x=999;s.skillCd[0]=999;if(s.enemies[0])s.enemies[0].hp=-1;
  assert.deepEqual(m.face,face);assert.equal(m.skillCd[0],0);assert.equal(m.enemies[0]?.hp,hp);
  if(m instanceof ChapterWorld){const x=m.config.solids[0]?.x;if(s.map.solids[0])s.map.solids[0].x=-999;assert.equal(m.config.solids[0]?.x,x);s.flags.push('ui-only');s.supplies.harvested.push('ui-only');assert.equal(m.flags.has('ui-only'),false);assert.equal(m.supplies.harvested.includes('ui-only'),false);m.flags.add('model-only');assert.equal(s.flags.includes('model-only'),false);}
  const elapsed=s.elapsed;m.step(.02,{x:1,y:0});assert.equal(s.elapsed,elapsed);
 }
});

test('finale snapshots retain the final collision map, hazards and independent effect state',()=>{
 const m=new FinaleWorld('4-1'),s=m.snapshot();assert.equal(s.map.solids.length,m.config.solids.length+MOUNTAIN_GATES.length);assert.deepEqual(s.map.hazards,m.config.hazards);assert.equal(s.map.route,undefined);
 m.enemyShots.push({id:99,x:100,y:250,dx:1,dy:0,left:420,objective:false});m.danger={kind:'wave',x:200,y:300,angle:0,range:300,half:.65,r:90,time:1,total:1};
 const effects=m.snapshot();effects.finale.shots[0].x=-100;effects.finale.danger.time=0;assert.equal(m.enemyShots[0].x,100);assert.equal(m.danger.time,1);assert.equal(s.finale.shots.length,0);assert.equal(s.finale.danger,null);
});
