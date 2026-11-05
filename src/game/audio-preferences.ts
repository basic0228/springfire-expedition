export const AUDIO_PREFERENCES_KEY='springfire.audio.v1';
export type AudioPreferences={musicMuted:boolean,musicVolume:number,effectsVolume:number};
const volume=(n:unknown,fallback:number)=>typeof n==='number'&&Number.isFinite(n)?Math.max(0,Math.min(100,Math.round(n))):fallback;
export function readAudioPreferences(storage:Pick<Storage,'getItem'>|null,legacyMuted=false):AudioPreferences{
 const defaults={musicMuted:legacyMuted,musicVolume:35,effectsVolume:70};
 try{const s=JSON.parse(storage?.getItem(AUDIO_PREFERENCES_KEY)||'null');return s&&typeof s==='object'?{musicMuted:typeof s.musicMuted==='boolean'?s.musicMuted:legacyMuted,musicVolume:volume(s.musicVolume,35),effectsVolume:volume(s.effectsVolume,70)}:defaults;}catch{return defaults;}
}
export function saveAudioPreferences(storage:Pick<Storage,'setItem'>|null,p:AudioPreferences){try{storage?.setItem(AUDIO_PREFERENCES_KEY,JSON.stringify(p));}catch{/* In-memory controls remain usable. */}}
