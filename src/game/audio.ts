import {musicStep,musicTempo,soundCue,AUDIO_LIMITS,type MusicMood,type Tone} from './audio-score';
import type {AudioPreferences} from './audio-preferences';
export const midiFrequency=(midi:number)=>440*2**((midi-69)/12);
/** Shared by live audio and offline listening/verification exports. */
export function scheduleTone(context:BaseAudioContext,bus:AudioNode,tone:Tone,at:number){
 const oscillator=context.createOscillator(),gain=context.createGain(),start=at+(tone.delay||0),end=start+tone.length;
 oscillator.type=tone.wave;oscillator.frequency.setValueAtTime(midiFrequency(tone.midi),start);
 if(tone.slide)oscillator.frequency.exponentialRampToValueAtTime(midiFrequency(tone.midi+tone.slide),end);
 gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(tone.gain,start+.008);if(tone.hold)gain.gain.setValueAtTime(tone.gain,start+tone.length*tone.hold);gain.gain.exponentialRampToValueAtTime(.0001,end);
 oscillator.connect(gain);gain.connect(bus);oscillator.start(start);oscillator.stop(end+.015);
 return {oscillator,gain,end:end+.015};
}
type Voice=ReturnType<typeof scheduleTone>&{channel:'music'|'effects'};
export class GameAudio{
 private context?:AudioContext;private musicBus?:GainNode;private effectsBus?:GainNode;private analyser?:AnalyserNode;
 private timer?:ReturnType<typeof setInterval>;private voices=new Set<Voice>();private recent=new Map<string,number>();
 private preferences:AudioPreferences={musicMuted:true,musicVolume:35,effectsVolume:70};private effectsMuted=true;private hidden=false;private duck=false;
 private mood:MusicMood='journey';private next=0;private step=0;private disposed=false;
 private musicNotes=0;private effectsPlayed=0;private maxVoices=0;
 configure(effectsMuted:boolean,preferences:AudioPreferences){this.effectsMuted=effectsMuted;this.preferences={...preferences};this.mix();if(effectsMuted)this.stop('effects');this.transport();}
 setScene(mood:MusicMood,duck=false){if(this.mood!==mood){this.mood=mood;this.stop('music');this.step=0;this.next=0;}this.duck=duck;this.mix();this.transport();}
 setHidden(hidden:boolean){if(this.hidden===hidden)return;this.hidden=hidden;if(hidden){this.stop();this.clearTimer();void this.context?.suspend().catch(()=>{});}else this.transport();}
 unlock(){
  if(this.disposed||this.hidden||this.effectsMuted&&this.preferences.musicMuted||this.context?.state==='running')return;
  try{if(!this.context){const Constructor=window.AudioContext||(window as unknown as {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;if(!Constructor)return;this.context=new Constructor({latencyHint:'interactive'});this.musicBus=this.context.createGain();this.effectsBus=this.context.createGain();const compressor=this.context.createDynamicsCompressor();compressor.threshold.value=-10;compressor.ratio.value=8;this.analyser=this.context.createAnalyser();this.analyser.fftSize=256;this.musicBus.connect(compressor);this.effectsBus.connect(compressor);compressor.connect(this.analyser);this.analyser.connect(this.context.destination);this.context.onstatechange=()=>{if(this.context?.state==='running')this.transport();else this.clearTimer();};this.mix();}
   const context=this.context;void context.resume().then(()=>{if(this.context===context&&!this.hidden&&!this.disposed)this.transport();}).catch(()=>{});
  }catch{/* Unsupported/unavailable audio never blocks play. */}
 }
 private mix(){if(!this.context)return;const at=this.context.currentTime;this.musicBus!.gain.cancelScheduledValues(at);this.musicBus!.gain.setTargetAtTime(this.hidden||this.preferences.musicMuted?0:this.preferences.musicVolume/100*(this.duck ? .32 : 1),at,.06);this.effectsBus!.gain.cancelScheduledValues(at);this.effectsBus!.gain.setTargetAtTime(this.hidden||this.effectsMuted?0:this.preferences.effectsVolume/100,at,.025);}
 private clearTimer(){if(this.timer!==undefined)clearInterval(this.timer);this.timer=undefined;}
 private transport(){
  if(this.disposed||this.hidden||this.preferences.musicMuted||this.preferences.musicVolume===0||this.context?.state!=='running'){this.clearTimer();if(this.preferences.musicMuted||this.preferences.musicVolume===0)this.stop('music');return;}
  if(this.next<this.context.currentTime)this.next=this.context.currentTime+.04;
  this.tick();if(this.timer===undefined)this.timer=setInterval(()=>this.tick(),AUDIO_LIMITS.tickMs);
 }
 private play(tone:Tone,channel:Voice['channel'],at:number){
  const limit=channel==='music'?AUDIO_LIMITS.musicVoices:AUDIO_LIMITS.effectVoices;
  if(!this.context||[...this.voices].filter(v=>v.channel===channel).length>=limit)return;
  const voice:Voice={...scheduleTone(this.context,channel==='music'?this.musicBus!:this.effectsBus!,tone,at),channel};this.voices.add(voice);this.maxVoices=Math.max(this.maxVoices,this.voices.size);
  voice.oscillator.onended=()=>{voice.oscillator.disconnect();voice.gain.disconnect();this.voices.delete(voice);};
 }
 private tick(){const c=this.context;if(!c||c.state!=='running'||this.hidden||this.preferences.musicMuted)return;const duration=60/musicTempo(this.mood)/2;if(this.next<c.currentTime-.2)this.next=c.currentTime+.04;while(this.next<c.currentTime+AUDIO_LIMITS.scheduleAhead){for(const tone of musicStep(this.mood,this.step++)){this.play(tone,'music',this.next);this.musicNotes++;}this.next+=duration;}}
 effect(kind:string){const c=this.context;if(!c||c.state!=='running'||this.hidden||this.effectsMuted||this.preferences.effectsVolume===0)return;const now=c.currentTime;if(now-(this.recent.get(kind)??-10)<(kind==='hit'||kind==='skill-hit' ? .055 : .08))return;this.recent.set(kind,now);const tones=soundCue(kind);if(!tones.length)return;this.effectsPlayed++;for(const tone of tones)this.play(tone,'effects',now+.003);}
 private stop(channel?:Voice['channel']){const c=this.context;if(!c)return;for(const voice of this.voices)if(!channel||voice.channel===channel){try{voice.gain.gain.cancelScheduledValues(c.currentTime);voice.gain.gain.setTargetAtTime(0,c.currentTime,.008);voice.oscillator.stop(c.currentTime+.025);}catch{}this.voices.delete(voice);}if(!channel||channel==='music')this.next=0;}
 snapshot(){let rms=0;if(this.analyser&&this.context?.state==='running'){const data=new Float32Array(this.analyser.fftSize);this.analyser.getFloatTimeDomainData(data);rms=Math.sqrt(data.reduce((n,v)=>n+v*v,0)/data.length);}return {state:this.context?.state||'locked',mood:this.mood,hidden:this.hidden,duck:this.duck,effectsMuted:this.effectsMuted,...this.preferences,voices:this.voices.size,peakVoices:this.maxVoices,musicNotes:this.musicNotes,effectsPlayed:this.effectsPlayed,rms};}
 dispose(){this.disposed=true;this.clearTimer();this.stop();void this.context?.close().catch(()=>{});}
}
