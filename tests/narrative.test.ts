import test from 'node:test';import assert from 'node:assert/strict';import {stageStory,StoryCursor,pickupStory,FAREWELLS,farewellStory} from '../src/campaign/story';import {PROLOGUE,missionFor} from '../src/campaign/narrative';import {IMPLEMENTED} from '../src/campaign/stages';import {FinaleWorld} from '../src/campaign/finale';import {controlCopy} from '../src/game/control-copy';
test('prologue introduces the shared world, every homeland, the blackout and the choice to travel together',()=>{
 const lines=stageStory('P-01','intro');assert.match(lines[0].text,/다온들.*산마루국.*물여울국.*별솔국/);assert.deepEqual(PROLOGUE.filter(l=>l.beat?.theme==='home').map(l=>l.hero),[0,1,2]);assert.match(PROLOGUE.find(l=>l.beat?.id==='home-mountain')!.text,/북|돌아/);assert.match(PROLOGUE.find(l=>l.beat?.id==='home-water')!.text,/마지막 배|자리/);assert.match(PROLOGUE.find(l=>l.beat?.id==='home-star')!.text,/지도|약속/);assert.match(PROLOGUE.find(l=>l.beat?.id==='last-ember')!.text,/단서/);assert.match(PROLOGUE.at(-1)!.text,/같이/);assert.equal(lines.at(-1)?.kind,'mission');assert.equal(lines.filter(l=>l.kind==='mission').length,1);
 const cursor=new StoryCursor(lines);for(let i=0;i<lines.length;i++)cursor.next();assert.equal(cursor.last,true);assert.equal(stageStory('P-01','resume').length,1);assert.equal(stageStory('P-01','retry').length,1);
});
test('every stage connects a visible cause to a restored aftermath and gives three actionable mission steps',()=>{
 for(const id of IMPLEMENTED){const intro=stageStory(id,'intro'),clear=stageStory(id,'clear'),mission=missionFor(id);assert.ok(intro[0].beat,id+' cause scene');assert.equal(clear[0].beat?.theme,'restore');assert.ok(mission.reason&&mission.objective);assert.equal(mission.steps.length,3);assert.ok(mission.steps.every(step=>step.title&&step.detail));assert.ok(clear[0].text.length>30);assert.ok(intro.at(-1)?.mission);const retry=stageStory(id,'retry')[0];assert.match(retry.mission!.notice!,/체력과 기술/);assert.ok(!retry.beat);}
});
test('returned story data cannot mutate future prologues or mission cards',()=>{
 const a=stageStory('P-01','intro');a[0].text='changed';a[0].beat!.caption='changed';a.at(-1)!.mission!.steps[0].detail='changed';const b=stageStory('P-01','intro');assert.notEqual(b[0].text,'changed');assert.notEqual(b[0].beat!.caption,'changed');assert.notEqual(b.at(-1)!.mission!.steps[0].detail,'changed');
});
test('touch mission cards name their visible fuel buttons and preserve quantities',()=>{
 const text=controlCopy(missionFor('P-01').steps[0].detail,true);assert.match(text,/나뭇가지나 마른 잎 버튼을/);assert.doesNotMatch(text,/번 키/);assert.match(controlCopy(missionFor('1-2').steps[1].detail,true),/90초/);
});
test('pickup dialogue starts after the actual discovery and explains one use at a time',()=>{
 const event={speaker:'재콩',text:'주운 연료를 챙겼구나.'},fuel=pickupStory(event);assert.equal(fuel[0].text,event.text);assert.equal(fuel.length,3);assert.equal(fuel.at(-1)!.kind,'mission');assert.match(controlCopy(fuel[1].text,true),/나뭇가지와 마른 잎 버튼/);assert.doesNotMatch(controlCopy(fuel[1].text,true),/번은/);assert.match(fuel[2].text,/한 개/);
 const food=pickupStory({speaker:'여울',hero:1,text:'버섯을 챙겼네.'});assert.equal(food[0].hero,1);assert.match(controlCopy(food[1].text,true),/버섯 버튼.*체력20/);assert.match(food[2].text,/재도전해도 돌아오지/);assert.deepEqual(pickupStory({speaker:'여행자',text:'안녕.'}),[{speaker:'여행자',text:'안녕.',hero:undefined}]);
});
test('actual village farewell events and replay use the same authored character lines',()=>{
 const world=new FinaleWorld('4-2'),events:any[]=[];world.enterVillage();world.onConversation=e=>events.push(e);
 for(const farewell of FAREWELLS){world.perform(world.landmarks.find(l=>l.id===farewell.id)!);assert.equal(events.at(-1).speaker,farewell.speaker);assert.equal(events.at(-1).text,farewell.text);assert.equal(farewellStory(farewell.speaker,events.at(-1).text)[1].text,farewell.text);assert.ok(world.flags.has(farewell.id));}
 assert.equal(world.optionalComplete(),true);
});
