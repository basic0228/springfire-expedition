import test from 'node:test';import assert from 'node:assert/strict';import {musicStep,musicTempo,soundCue,AUDIO_LIMITS,type MusicMood} from '../src/game/audio-score';import {readAudioPreferences,saveAudioPreferences} from '../src/game/audio-preferences';
import {fresh,decode,ProgressStore} from '../src/campaign/progress';

test('first visits enable both channels; an existing saved mute and a separate music choice remain intact',()=>{
 const first=new ProgressStore(null);assert.equal(first.save.options.muted,false);assert.equal(decode(null).save.options.muted,false);assert.equal(readAudioPreferences(null).musicMuted,false);assert.equal(readAudioPreferences(null,first.save.options.muted).musicMuted,false);
 const saved=fresh();saved.options.muted=true;assert.equal(decode(JSON.stringify(saved)).save.options.muted,true);assert.equal(readAudioPreferences(null,true).musicMuted,true);const separate={getItem:()=>JSON.stringify({musicMuted:true,musicVolume:25,effectsVolume:60})};assert.deepEqual(readAudioPreferences(separate,false),{musicMuted:true,musicVolume:25,effectsVolume:60});
});
test('original music and cues use finite bounded notes and repeat without game randomness',()=>{
 for(const mood of ['journey','river','mountain','boss','village'] as MusicMood[]){assert.ok(musicTempo(mood)>=60);for(let step=0;step<64;step++){const notes=musicStep(mood,step);assert.deepEqual(notes,musicStep(mood,step+64));assert.ok(notes.length<=3);for(const n of notes){assert.ok(n.midi>=24&&n.midi<=108);assert.ok(n.length>0&&n.length<4);assert.ok(n.gain>0&&n.gain<=.2);}}}
 assert.notDeepEqual(soundCue('skill-hodam'),soundCue('skill-yeoul'));assert.notDeepEqual(soundCue('skill-yeoul'),soundCue('skill-solgit'));assert.notDeepEqual(soundCue('blocked'),soundCue('skill-hit'));assert.deepEqual(soundCue('unknown'),[]);assert.ok(AUDIO_LIMITS.musicVoices+AUDIO_LIMITS.effectVoices<=20);
});
test('device audio preferences respect legacy silence, clamp volume and tolerate unavailable storage',()=>{
 assert.equal(readAudioPreferences(null,true).musicMuted,true);assert.equal(readAudioPreferences(null,false).musicMuted,false);const storage={getItem:()=>JSON.stringify({musicMuted:false,musicVolume:999,effectsVolume:-9}),setItem:()=>{throw Error('denied');}};assert.deepEqual(readAudioPreferences(storage),{musicMuted:false,musicVolume:100,effectsVolume:0});assert.doesNotThrow(()=>saveAudioPreferences(storage,{musicMuted:false,musicVolume:35,effectsVolume:70}));assert.equal(readAudioPreferences({getItem:()=>'{'}).musicVolume,35);
});
