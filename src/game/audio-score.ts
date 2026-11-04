export type MusicMood='journey'|'river'|'mountain'|'boss'|'village';
export type Tone={midi:number,length:number,gain:number,wave:OscillatorType,delay?:number,slide?:number,hold?:number};
export const AUDIO_LIMITS={musicVoices:10,effectVoices:10,scheduleAhead:.16,tickMs:50} as const;
const melody=[0,2,4,7,9,7,4,2, 4,7,9,12,9,7,4,-1, 2,4,7,9,7,4,2,0, 4,2,0,2,0,-1,-1,-1];
const river=[0,4,7,9,7,4,2,-1, 2,4,9,7,4,2,0,-1, 4,7,12,9,7,4,2,4, 2,0,2,4,0,-1,-1,-1];
const roots={journey:60,river:62,mountain:57,boss:55,village:60};
export const musicTempo=(mood:MusicMood)=>mood==='boss'?104:mood==='village'?84:80;
/** Original 8-bar pentatonic phrases; no imported recording or random game state. */
export function musicStep(mood:MusicMood,step:number):Tone[]{
 const n=step%64,index=n<32?n:63-n,root=roots[mood],beat=60/musicTempo(mood),notes:Tone[]=[];
 const pitch=(mood==='river'?river:melody)[index];
 if(pitch>=0){const interval=mood==='boss'&&pitch===4?3:mood==='boss'&&pitch===9?10:pitch;notes.push({midi:root+12+interval,length:beat*.75,gain:mood==='boss'?.11:.10,wave:'sine',hold:.45});}
 if(n%4===0){const bass=[0,7,9,4,0,7,4,0][Math.floor(n/4)%8];notes.push({midi:root-12+(mood==='boss'&&bass===4?3:bass),length:beat*1.7,gain:.07,wave:'triangle',hold:.15});}
 if(n%8===0&&mood!=='boss')notes.push({midi:root+7,length:beat*2.8,gain:.035,wave:'sine',hold:.6});
 if(mood==='boss'&&n%2===0)notes.push({midi:38,length:.09,gain:.035,wave:'triangle',slide:-12});
 return notes;
}
export function soundCue(kind:string):Tone[]{
 const note=(midi:number,length=.12,gain=.12,wave:OscillatorType='sine',delay=0,slide=0):Tone=>({midi,length,gain,wave,delay,slide});
 switch(kind){
  case 'skill-hodam':return [note(67,.18,.12,'triangle',0,-12),note(91,.1,.065,'sine',.04)];
  case 'skill-yeoul':return [note(72,.2,.1),note(79,.24,.09,'sine',.06),note(84,.24,.065,'sine',.12)];
  case 'skill-solgit':return [note(91,.18,.12),note(98,.22,.08,'sine',.06)];
  case 'extra-hodam':return [note(43,.25,.12,'triangle',0,-5),note(55,.2,.08,'triangle',.04)];
  case 'extra-yeoul':return [note(60,.22,.1,'sine',0,12),note(67,.25,.07,'sine',.07,7)];
  case 'extra-solgit':return [note(86,.13,.09),note(91,.16,.08,'sine',.035),note(98,.2,.06,'sine',.07)];
  case 'ultimate':return [note(60,.4,.12,'triangle'),note(67,.45,.09,'sine',.08),note(72,.5,.08,'sine',.16),note(79,.6,.06,'sine',.24)];
  case 'skill-hit':return [note(79,.1,.11,'triangle',0,-7),note(98,.16,.07,'sine',.025)];
  case 'hit':return [note(62,.08,.1,'triangle',0,-12)];
  case 'blocked':return [note(48,.1,.06,'triangle'),note(55,.07,.05,'sine',.035)];
  case 'absorb':return [note(77,.15,.09),note(84,.18,.06,'sine',.045)];
  case 'slash':return [note(79,.08,.035,'triangle',0,-19)];
  case 'arrow':return [note(88,.1,.05,'sine',0,-7)];
  case 'shield':return soundCue('skill-yeoul');
  case 'hurt':return [note(46,.17,.09,'triangle',0,-7)];
  case 'dodge':return [note(79,.11,.045,'sine',0,5)];
  case 'switch':return [note(72,.1,.07),note(79,.13,.06,'sine',.045)];
  case 'coin':return [note(96,.09,.07),note(103,.13,.055,'sine',.045)];
  case 'purify':case 'bell':return [note(84,.3,.07),note(91,.4,.045,'sine',.08)];
  case 'ending':return [note(72,.5,.09),note(76,.6,.07,'sine',.12),note(79,.7,.06,'sine',.24),note(84,.8,.05,'sine',.36)];
  case 'fail':return [note(55,.35,.07,'triangle'),note(50,.45,.055,'triangle',.15)];
  default:return [];
 }
}
