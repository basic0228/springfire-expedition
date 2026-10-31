import {IMPLEMENTED,STAGES,type StageId} from './stages';
export const SAVE_KEY='springfire.campaign.v2';
export type Resume={stage:StageId,checkpoint:number,hero:0|1|2,flags:string[],cleared:string[],snacks:boolean[],elapsed:number,optionalDodge:boolean,seenHeroes:number[]};
export type RecordEntry={clears:number,optional:boolean,bestSeconds:number};
export type Save={schema:2,records:Partial<Record<StageId,RecordEntry>>,active:Resume|null,options:{muted:boolean,reduced:boolean}};
export const fresh=():Save=>({schema:2,records:{},active:null,options:{muted:true,reduced:false}});
const finite=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
export function validateResume(raw:any):Resume|null{if(!raw||!IMPLEMENTED.includes(raw.stage))return null;const stage=STAGES[raw.stage as StageId];
if(!Number.isInteger(raw.checkpoint)||raw.checkpoint<0||raw.checkpoint>stage.checkpointFlags.length||![0,1,2].includes(raw.hero)||!Array.isArray(raw.flags)||!Array.isArray(raw.cleared)||!finite(raw.elapsed,0,7200))return null;
const allowed=stage.landmarks.map(x=>x.id),spawns=stage.spawns.map(x=>x.id);if(raw.checkpoint>0&&!raw.flags.includes(stage.checkpointFlags[raw.checkpoint-1]))return null;
if(raw.flags.some((x:unknown)=>typeof x!=='string'||!allowed.includes(x))||raw.cleared.some((x:unknown)=>typeof x!=='string'||!spawns.includes(x)))return null;
return {stage:stage.id,checkpoint:raw.checkpoint,hero:raw.hero,flags:[...new Set<string>(raw.flags)],cleared:[...new Set<string>(raw.cleared)],snacks:Array.isArray(raw.snacks)&&raw.snacks.length===2&&raw.snacks.every((x:unknown)=>typeof x==='boolean')?raw.snacks:[true,true],elapsed:raw.elapsed,optionalDodge:raw.optionalDodge===true,seenHeroes:Array.isArray(raw.seenHeroes)?[...new Set<number>(raw.seenHeroes.filter((h:unknown)=>h===0||h===1||h===2))]:[raw.hero]};}
export function decode(raw:string|null):{save:Save,status:string}{if(!raw)return {save:fresh(),status:'새 원정 · 이 브라우저에만 저장'};
try{const x=JSON.parse(raw);if(x.schema===1&&Array.isArray(x.completed)){const n=fresh();for(const id of IMPLEMENTED){if(x.completed.includes(id)||id==='P-01'&&x.completed.includes('P-1'))n.records[id]={clears:1,optional:false,bestSeconds:0};else break;}return {save:n,status:'v1 진행을 v2로 복구했어요'};}
if(x.schema!==2||!x.records||typeof x.records!=='object')throw Error('version');
const s=fresh();let locked=false;for(const id of IMPLEMENTED){const r=x.records[id];if(!r){locked=true;continue;}if(locked||!Number.isInteger(r.clears)||r.clears<1||r.clears>999||!finite(r.bestSeconds,0,7200)||typeof r.optional!=='boolean')throw Error('record');s.records[id]={clears:r.clears,optional:r.optional,bestSeconds:r.bestSeconds};}
s.options={muted:x.options?.muted!==false,reduced:x.options?.reduced===true};
if(x.active!==null&&x.active!==undefined){const a=validateResume(x.active);if(!a||!isUnlocked(s,a.stage))throw Error('resume');s.active=a;}
return {save:s,status:'v2 저장 복구 · 마지막 쉼터에서 계속'};}catch{return {save:fresh(),status:'손상되었거나 지원하지 않는 저장 · 새 원정으로 복구'};}}
export function isUnlocked(save:Save,id:StageId){const i=IMPLEMENTED.indexOf(id);return i===0||i>0&&!!save.records[IMPLEMENTED[i-1]];}
export function seedCount(save:Save){return IMPLEMENTED.reduce((sum,id)=>sum+(save.records[id]?STAGES[id].reward:0),0);}
export function rewards(save:Save){return {seeds:seedCount(save),courageFire:!!save.records['1-3'],hodamShout:!!save.records['1-3'],firstRecord:save.records['P-01']?.optional===true,courierLetter:save.records['1-1']?.optional===true,mountainFlag:save.records['1-2']?.optional===true,muralRecord:save.records['1-3']?.optional===true};}
export class ProgressStore{
 save:Save;status:string;available=true;
 constructor(public storage:Pick<Storage,'getItem'|'setItem'>|null){let raw=null;if(!storage)this.available=false;try{raw=storage?.getItem(SAVE_KEY)||null;}catch{this.available=false;}const result=decode(raw);this.save=result.save;this.status=this.available?result.status:'저장 접근 불가 · 이번 창에서만 진행';}
 persist(){try{if(!this.storage)throw Error('unavailable');this.storage.setItem(SAVE_KEY,JSON.stringify(this.save));this.status='저장됨 · 같은 주소의 이 브라우저에서 계속';return true;}catch{this.available=false;this.status='저장 실패 · 이번 창의 진행은 유지';return false;}}
 checkpoint(snapshot:Resume){const v=validateResume(snapshot);if(!v||!isUnlocked(this.save,v.stage))throw Error('Invalid checkpoint');this.save.active=v;this.persist();}
 complete(id:StageId,optional:boolean,seconds:number){if(!isUnlocked(this.save,id)||!finite(seconds,0,7200))throw Error('Locked stage');const old=this.save.records[id];this.save.records[id]={clears:Math.min(999,(old?.clears||0)+1),optional:!!old?.optional||optional,bestSeconds:old?Math.min(old.bestSeconds||seconds,seconds):seconds};this.save.active=null;this.persist();return {first:!old,awardedSeeds:old?0:STAGES[id].reward,rewards:rewards(this.save)};}
 options(muted:boolean,reduced:boolean){this.save.options={muted,reduced};this.persist();}
}
