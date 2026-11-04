import test from 'node:test';import assert from 'node:assert/strict';
import {resolveSpeakerPortrait,PORTRAIT_ART,portraitStyle} from '../src/campaign/speaker-portraits';
import {IMPLEMENTED} from '../src/campaign/stages';import {stageStory,farewellReplay,recoveryStory} from '../src/campaign/story';import {mukwoonDefeatStory,mukwoonReleaseStory} from '../src/campaign/finale-story';import {promiseClueStory,promiseDoorStory} from '../src/campaign/promise';

test('every authored dialogue speaker resolves intentionally; a character never uses the guide icon',()=>{
 const lines=[...IMPLEMENTED.flatMap(id=>(['intro','clear','resume','retry','replay'] as const).flatMap(mode=>stageStory(id,mode))),...farewellReplay(),...recoveryStory,...mukwoonDefeatStory(),...mukwoonReleaseStory(),...promiseDoorStory,...['stone-mountain','stone-water','stone-star'].flatMap(id=>promiseClueStory(id))];
 for(const l of lines){const match=resolveSpeakerPortrait(l.speaker,l.hero,l.portrait);assert.notEqual(match.role,'unknown',l.speaker);if(!['원정 안내','원정 이야기','쉼터','기록','여행자 기록'].includes(l.speaker))assert.notEqual(match.id,'guide',l.speaker);assert.ok(PORTRAIT_ART[match.id]);}
 const expected={재콩:'jaekong',연락병:'courier','나루 장인':'craftsman','나루 주민':'villager',돌장군:'stone-general',청동거북:'bronze-turtle',파수꾼:'guardian','금빛 가지 파수꾼':'guardian',묵운:'mukwoon','묵운의 기록':'mukwoon','묵운의 첫 기록':'mukwoon'};
 for(const [name,id]of Object.entries(expected))assert.equal(resolveSpeakerPortrait(name).id,id,name);
});
test('joint speakers override old single-hero hints and include exactly the named characters',()=>{
 assert.equal(resolveSpeakerPortrait('여울 · 솔깃',1).id,'yeoul-solgit');assert.deepEqual(PORTRAIT_ART['yeoul-solgit'],{kind:'group',heroes:[1,2]});assert.equal(resolveSpeakerPortrait('원정대').role,'group');assert.deepEqual(PORTRAIT_ART.party,{kind:'group',heroes:[0,1,2]});assert.equal(resolveSpeakerPortrait('묵운의 기록',0).id,'mukwoon');
 assert.equal(resolveSpeakerPortrait('원정 안내',0).role,'guide');assert.equal(resolveSpeakerPortrait('여행자 기록').role,'record');assert.equal(resolveSpeakerPortrait('unregistered').role,'unknown');
});
test('existing sprites use whole square cells and independent portraits use contain',()=>{
 assert.equal(portraitStyle(PORTRAIT_ART.courier,'atlas').backgroundSize,'400% 200%');assert.equal(portraitStyle(PORTRAIT_ART['bronze-turtle'],'atlas').backgroundPosition,'66.66666666666667% 0%');assert.equal(portraitStyle(PORTRAIT_ART['stone-general'],'atlas').backgroundSize,'400% 400%');
 for(const id of ['jaekong','craftsman','villager','guardian','mukwoon'] as const)assert.equal(portraitStyle(PORTRAIT_ART[id],'atlas').backgroundSize,'contain');
});
