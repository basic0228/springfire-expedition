import test from 'node:test';import assert from 'node:assert/strict';
import {PROMISES,promiseClueStory,promiseDoorStory,promiseFeedback} from '../src/campaign/promise';
import {stageStory} from '../src/campaign/story';import {RoyalWorld} from '../src/campaign/royal';

test('each required record connects a hometown voice to its playable signal',()=>{
 for(const clue of PROMISES){const lines=promiseClueStory(clue.id);assert.equal(lines[0].speaker,clue.speaker);assert.equal(lines[0].hero,clue.hero);assert.equal(lines[0].kind,'memory');assert.ok(lines[0].text.includes(clue.sound.split(' ')[0]));assert.ok(lines[1].text.includes(clue.sound));assert.ok(lines[1].text.includes(clue.motif));}
 assert.match(promiseClueStory('stone-star',true).at(-1)!.text,/세 고향.*다 모였/);assert.deepEqual(promiseClueStory('unknown'),[]);
});
test('the garden introduction, door exchange and opening connect signals to the onward journey',()=>{
 const intro=stageStory('3-2','intro');assert.match(intro[0].text,/본불.*약속문/);assert.match(intro[1].text,/친구.*돌아올 길/);
 assert.deepEqual(promiseDoorStory.map(l=>l.hero),[0,1,2]);assert.match(promiseDoorStory[1].text,/신호.*기다리던 친구/);assert.match(promiseFeedback(3,true,true),/문틈.*함께/);
});
test('a wrong second signal keeps the first light and asks for water, not a restart',()=>{
 const m=new RoyalWorld('3-2');for(const l of m.landmarks.filter(l=>l.kind==='stone'))m.perform(l);m.perform(m.landmarks.find(l=>l.kind==='puzzle')!);assert.ok(m.answerPromise(0));const before={hp:m.hp,time:m.elapsed,checkpoint:m.checkpoint};assert.equal(m.answerPromise(2),false);assert.equal(m.puzzleIndex,1);assert.deepEqual({hp:m.hp,time:m.elapsed,checkpoint:m.checkpoint},before);const feedback=promiseFeedback(m.puzzleIndex,false);assert.match(feedback,/물의 고리/);assert.match(feedback,/켜 둔 불은 그대로/);assert.doesNotMatch(feedback,/산부터|처음부터/);
 for(const i of [1,2])assert.ok(m.answerPromise(i));assert.equal(m.flags.has('promise-gate'),true);assert.equal(m.checkpoint,4);
});
test('record events identify the narrative source while all read orders remain valid',()=>{
 const m=new RoyalWorld('3-2'),events:any[]=[];m.onConversation=e=>events.push(e);for(const id of ['stone-star','stone-mountain','stone-water'])m.perform(m.landmarks.find(l=>l.id===id)!);assert.deepEqual(events.map(e=>e.landmark),['stone-star','stone-mountain','stone-water']);assert.deepEqual(events.map(e=>e.hero),[2,0,1]);assert.ok(m.available(m.landmarks.find(l=>l.kind==='puzzle')!));
});
