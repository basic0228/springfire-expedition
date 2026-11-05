import test from 'node:test';import assert from 'node:assert/strict';
import {Expedition,dist} from '../src/game/expedition';
import {ChapterWorld} from '../src/campaign/world';import {RiverWorld,GATES} from '../src/campaign/river';import {FinaleWorld,MOUNTAIN_LAMP} from '../src/campaign/finale';
import {RoyalWorld} from '../src/campaign/royal';
import {inside} from '../src/campaign/stages';

test('soot approaches continuously in the final warning interval, locks its target and hits once at the original deadline',()=>{
 const m=new Expedition();m.enemies=[];m.x=400;m.y=400;m.spawn('soot',310,400);const e=m.enemies[0];e.wait=0;m.step(.01);assert.equal(e.warning?.total,.8);
 for(let n=0;n<55;n++)m.step(.01);assert.equal(e.x,310);assert.equal(m.hp,120);
 for(let n=0;n<24;n++){const before={...e};m.step(.01);assert.ok(dist(before,e)<=3.751);assert.equal(m.hp,120);}
 m.step(.01);assert.ok(Math.abs(e.x-400)<1e-6);assert.equal(m.hp,112);assert.equal(e.warning,null);m.step(.01);assert.equal(m.hp,112);
});
test('evading a locked soot warning prevents damage without redirecting the approach',()=>{
 const m=new Expedition();m.enemies=[];m.x=400;m.y=400;m.spawn('soot',310,400);const e=m.enemies[0];e.wait=0;m.step(.01);m.y=500;for(let n=0;n<80;n++)m.step(.01);assert.equal(m.hp,120);assert.ok(Math.abs(e.y-400)<1e-6);assert.ok(Math.abs(e.x-400)<1e-6);
});
for(const escort of [false,true])test((escort?'boat':'mountain lantern')+' attackers use the same continuous approach and original objective damage',()=>{
 const m=escort?new RiverWorld('2-2'):new FinaleWorld('4-1');m.enemies=[];m.queue=[];m.phase='defense';m.defenseStarted=true;
 const target=escort?{x:200,y:355}:MOUNTAIN_LAMP;if(m instanceof RiverWorld&&escort)m.boat={...target,hp:100,leg:0,state:'defending',arrivals:[0]};
 m.x=80;m.y=500;m.spawn('soot',target.x-90,target.y);const e=m.enemies[0];e.objective=true;e.wait=0;m.step(.01);assert.equal(e.warning?.total,.8);
 for(let n=0;n<80;n++){const before={...e};m.step(.01);assert.ok(dist(before,e)<=3.751);}
 assert.ok(dist(e,target)<1e-6);assert.equal(escort?(m as RiverWorld).boat!.hp:m.lantern,92);
});
test('pushback is spread over time, stops at obstacles, and cannot move dead enemies or bosses',()=>{
 const m=new ChapterWorld('P-01');m.enemies=[];m.x=150;m.y=400;m.spawn('shield',210,240);const e=m.enemies[0];m.pushEnemy(e,{x:1,y:0},64,.2);assert.equal(e.x,210);
 for(let n=0;n<12;n++){const before={...e};m.step(.02);assert.ok(dist(before,e)<=6.401);assert.ok(e.x<219.001);assert.equal(inside(e,m.config.solids[1],16),false);}
 m.enemies=[];m.spawn('boss',400,400);const boss=m.enemies[0];m.pushEnemy(boss,{x:1,y:0},64);assert.equal(boss.push,undefined);m.spawn('soot',400,400);const dead=m.enemies[1];dead.hp=0;m.pushEnemy(dead,{x:1,y:0},64);assert.equal(dead.push,undefined);
});
test('soot approach cannot tunnel through an obstacle even on a delayed frame',()=>{
 const m=new ChapterWorld('P-01');m.enemies=[];m.x=330;m.y=240;m.spawn('soot',210,240);const e=m.enemies[0];e.warning={kind:'circle',x:210,y:240,tx:330,ty:240,r:36,time:.8,total:.8};
 for(let n=0;n<17;n++){const before={...e};m.step(.2);assert.ok(dist(before,e)<=25.001);assert.equal(inside(e,m.config.solids[1],16),false);}assert.ok(e.x<219.001);
});
for(const stage of ['1-1','2-1','2-2'] as const)test(stage+' hazard contact stays at the edge, permits sliding/retreat and resets only after leaving',()=>{
 const m=new RiverWorld(stage);m.enemies=[];m.queue=[];m.x=stage==='1-1'?320:240;m.y=stage==='1-1'?480:330;m.safe={x:100,y:500};const start={x:m.x,y:m.y};let max=0;
 for(let n=0;n<120;n++){const before={x:m.x,y:m.y};m.step(.02,{x:1,y:0});max=Math.max(max,dist(before,m));}assert.ok(max<=m.speed*.02+.001);assert.equal(m.hp,112);assert.ok(m.x>=start.x);const edge=m.x;
 for(let n=0;n<10;n++)m.step(.02,{x:0,y:1});assert.ok(m.y>start.y+15);assert.equal(m.x,edge);
 for(let n=0;n<20;n++)m.step(.02,{x:-1,y:0});assert.equal(m.hazardContact,false);for(let n=0;n<30;n++)m.step(.02,{x:1,y:0});assert.equal(m.hp,104);
 m.retry();assert.equal(m.hazardContact,false);
});
test('gate closure waits for player and enemies to clear it rather than relocating them',()=>{
 const m=new RiverWorld('2-3');m.enemies=[];const gate=GATES['handle-a'];m.x=gate.x+10;m.y=gate.y+40;const before={x:m.x,y:m.y};m.closeGate();assert.equal(m.gateActive,null);assert.deepEqual({x:m.x,y:m.y},before);
 m.x=200;m.spawn('soot',gate.x+10,gate.y+40);const e=m.enemies[0];m.closeGate();assert.equal(m.gateActive,null);assert.equal(e.x,gate.x+10);e.x=450;m.closeGate();assert.equal(m.gateActive,'handle-a');
});
test('large-skill dash uses the same swept hazard boundary and cancels on contact',()=>{
 const m=new RoyalWorld('2-1',null,false,false,false,true,100);m.enemies=[];m.x=240;m.y=330;assert.ok(m.ultimate({x:400,y:330}));
 for(let n=0;n<10;n++){const before={x:m.x,y:m.y};m.step(.02);assert.ok(dist(before,m)<=8.001);assert.ok(m.x<252);}
 assert.equal(m.dash,null);assert.equal(m.hp,112);m.step(.02);assert.ok(m.x>=240);
});
