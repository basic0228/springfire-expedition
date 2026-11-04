import test from 'node:test';import assert from 'node:assert/strict';import {FinaleWorld} from '../src/campaign/finale';import {effectSound,feedbackLabel,visibleFeedback,FEEDBACK_LIMITS} from '../src/game/combat-feedback';
function world(hero:0|1|2=0){const m=new FinaleWorld('P-01',null,true,true,true,true,100);m.hero=hero;m.enemies=[];m.x=400;m.y=400;m.face={x:1,y:0};m.spawn('shield',450,400);m.enemies[0].open=10;return m;}
test('only actual skill damage reports a hit; cooldown and an empty swing never invent damage',()=>{
 const m=world();assert.ok(m.skill());assert.equal(m.enemies[0].hp,43);const hit=m.effects.find(e=>e.damage===32)!;assert.equal(hit.skill,true);assert.equal(effectSound(hit),'skill-hit');assert.match(feedbackLabel(hit)!.text,/기술.*32/);const count=m.effects.length;assert.equal(m.skill(),false);assert.equal(m.effects.length,count);
 const empty=world();empty.enemies=[];empty.skill();assert.ok(empty.effects.some(e=>e.text==='볕가르기'));assert.ok(empty.effects.every(e=>e.damage===undefined));
});
test('water protection reports cast and absorbed damage; star arrows confirm their actual delayed impact',()=>{
 const water=world(1);water.skill();assert.equal(water.shield,20);water.hurt(8);assert.equal(water.hp,120);assert.equal(water.shield,12);const blocked=water.effects.at(-1)!;assert.equal(blocked.absorbed,8);assert.equal(blocked.damage,0);assert.equal(effectSound(blocked),'absorb');assert.match(feedbackLabel(blocked)!.text,/보호 8/);
 const bow=world(2);bow.skill({x:450,y:400});assert.equal(bow.enemies[0].hp,75);for(let n=0;n<20;n++)bow.step(.01);assert.equal(bow.enemies[0].hp,57);assert.ok(bow.enemies[0].mark>0);const hit=bow.effects.find(e=>e.damage===18)!;assert.equal(hit.hero,2);assert.equal(effectSound(hit),'skill-hit');
});
test('closed boss armour and the final knot floor never show or play a confirmed hit',()=>{
 for(const stage of ['2-3','3-3','4-2'] as const){const m=new FinaleWorld(stage);m.enemies=[];m.spawn('boss',650,330);const b=m.enemies[0];b.mode='walk';if(stage==='2-3')b.hp=325;const before=b.hp;assert.equal(m.hitEnemy(b,32,true),0);assert.equal(b.hp,before);const fx=m.effects.at(-1)!;assert.equal(feedbackLabel(fx)!.text,'막힘');assert.equal(effectSound(fx),'blocked');}
 const m=new FinaleWorld('4-2');m.enemies=[];m.spawn('boss',650,330);const b=m.enemies[0];b.mode='open';b.hp=225;assert.equal(m.hitEnemy(b,32,true),0);assert.equal(b.hp,225);assert.equal(m.effects.at(-1)?.blocked,true);
});
test('display work is bounded and repeated hits on one target use one latest label',()=>{
 const m=world();for(let n=0;n<100;n++)m.effect('hit',400,400,'1',0,{damage:1,skill:true,targetId:n%20});assert.equal(m.effects.length,FEEDBACK_LIMITS.effects);const entries=visibleFeedback(m.effects);assert.equal(entries.length,FEEDBACK_LIMITS.labels);assert.equal(new Set(entries.map(e=>e.targetId)).size,entries.length);
 const mixed=world();mixed.effect('hit',400,400,'24',0,{damage:24,skill:true,targetId:1});mixed.effect('hit',400,400,'14',0,{damage:14,skill:false,targetId:1});assert.equal(visibleFeedback(mixed.effects)[0].damage,24,'a simultaneous normal arrow cannot erase the skill result');mixed.effect('hit',400,400,'blocked',0,{damage:0,blocked:true,targetId:1});assert.equal(visibleFeedback(mixed.effects)[0].blocked,true,'the newest blocked result remains authoritative');
});
