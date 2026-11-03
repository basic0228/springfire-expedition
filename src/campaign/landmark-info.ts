import type {Landmark,RecordMotif} from './stages';
export const INTERACTION_RADIUS=65;
export const INTERACTION_NOTICE_RADIUS=85;
export const CLUE_STONES=[{id:'stone-mountain',motif:'산'},{id:'stone-water',motif:'물'},{id:'stone-star',motif:'별'}] as const;
const RECORD_ART:Record<RecordMotif,{name:string,frame:number}>={mountain:{name:'산',frame:1},water:{name:'물',frame:2},star:{name:'별',frame:3}};
const LEGACY_MOTIFS:Record<string,RecordMotif>={'stone-mountain':'mountain','stone-water':'water','stone-star':'star','mount-record-a':'mountain','mount-record-b':'water','mount-record-c':'star'};
const MEMORY_NAMES:Record<string,string>={'home-hodam':'호담','home-yeoul':'여울','home-solgit':'솔깃'};
export function missingClues(flags:Iterable<string>){const found=new Set(flags);return CLUE_STONES.filter(l=>!found.has(l.id)).map(l=>l.motif);}
export function clueSummary(flags:Iterable<string>){const found=new Set(flags);return CLUE_STONES.map(l=>l.motif+' '+(found.has(l.id)?'✓':'—')).join(' · ');}
export function mountainRecordSummary(flags:Iterable<string>){const found=new Set(flags);return (['a','b','c'] as const).map((id,i)=>['산','물','별'][i]+' '+(found.has('mount-record-'+id)?'✓':'—')).join(' · ');}
export function recordAppearance(l:Landmark){const motif=l.motif||LEGACY_MOTIFS[l.id];return motif?RECORD_ART[motif]:null;}
export function landmarkCaption(l:Landmark){if(l.kind==='stone')return (recordAppearance(l)?.name||'기록')+' 단서';if(l.kind==='mountrecord')return (recordAppearance(l)?.name||'산길')+' 기록';if(l.kind==='home')return (MEMORY_NAMES[l.id]||'고향')+' 이야기';if(l.kind==='puzzle')return '약속문';if(l.kind==='record')return '수문 기록';return l.label.split(' · ')[0];}
