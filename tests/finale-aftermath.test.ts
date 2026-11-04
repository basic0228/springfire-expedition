import test from 'node:test';import assert from 'node:assert/strict';
import {FinaleWorld} from '../src/campaign/finale';import {validateResume} from '../src/campaign/progress';
import {mukwoonDefeatStory,mukwoonReleaseStory} from '../src/campaign/finale-story';

test('defeat pauses for a conversation before release; release persists a safe village checkpoint exactly once',()=>{
 const m=new FinaleWorld('4-2'),events:any[]=[],checkpoints:any[]=[];m.perform(m.landmarks.find(l=>l.id==='final-entry')!);m.onConversation=e=>events.push(e);m.onCheckpoint=cp=>checkpoints.push(structuredClone(cp));
 for(const id of ['fear-a','fear-b','fear-c'])m.flags.add(id);const boss=m.enemies[0];boss.mode='open';m.danger={kind:'wave',x:100,y:200,angle:0,range:0,half:0,r:90,time:1,total:1};m.hitEnemy(boss,9999,true);
 assert.equal(m.phase,'purify');assert.equal(m.epilogue,false);assert.equal(m.danger,null);assert.equal(events.length,1);assert.equal(events[0].kind,'final-defeat');assert.equal(m.flags.has('release-fire'),false);assert.equal(checkpoints.length,0);
 m.hitEnemy(boss,1,true);assert.equal(events.length,1,'The final hit must not reopen the scene');
 const release=m.landmarks.find(l=>l.id==='release-fire')!;m.perform(release);assert.equal(events.at(-1).kind,'final-release');assert.equal(events.length,2);assert.equal(m.epilogue,true);assert.equal(m.checkpoint,2);assert.equal(m.finished,false);assert.equal(m.villageLights,0);assert.ok(validateResume(m.checkpointState));assert.equal(checkpoints.length,1);
 m.perform(release);assert.equal(events.length,2);assert.equal(checkpoints.length,1);const restored=new FinaleWorld('4-2',m.checkpointState);assert.equal(restored.epilogue,true);assert.equal(restored.enemies.length,0);assert.equal(restored.finished,false);
});

test('victory, release and homecoming form a readable sequence without changing story progress',()=>{
 const defeat=mukwoonDefeatStory(),release=mukwoonReleaseStory();assert.ok(defeat.every(l=>l.beat?.scene==='bowl'));assert.ok(defeat.some(l=>l.speaker==='묵운'&&l.portrait==='mukwoon'));assert.equal(defeat.at(-1)?.continueLabel,'묵운에게');
 const firstVillage=release.findIndex(l=>l.beat?.scene==='village');assert.ok(firstVillage>1);assert.ok(release.slice(0,firstVillage).every(l=>l.beat?.scene==='bowl'));assert.equal(release.at(-1)?.continueLabel,'마을로');assert.equal(release.at(-1)?.kind,'mission');assert.equal(release.at(-1)?.scene,'village');assert.match(release.at(-1)!.mission!.steps[1].detail,/등불을 모두 켠 뒤.*깃발/);
 defeat[0].beat!.caption='changed';release.at(-1)!.mission!.steps[0].detail='changed';assert.notEqual(mukwoonDefeatStory()[0].beat!.caption,'changed');assert.notEqual(mukwoonReleaseStory().at(-1)!.mission!.steps[0].detail,'changed');
});
