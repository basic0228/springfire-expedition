import {freshSupplies,validateSupplies,migrateSupplies,type Supplies} from './supplies';
import {IMPLEMENTED,STAGES,type StageId} from './stages';
export const BACKUP_KEY='springfire.campaign.before-new-game';
export const MAX_PROGRESS_BYTES=262144;
export const SAVE_KEY='springfire.campaign.v6';
export const V5_KEY='springfire.campaign.v5';
export const LEGACY_KEY='springfire.campaign.v4';
export const CH2_KEY='springfire.campaign.v3';
export const CH1_KEY='springfire.campaign.v2';
const CH1=['P-01','1-1','1-2','1-3'];const CH2=[...CH1,'2-1','2-2','2-3'];const CH3=[...CH2,'3-1','3-2','3-3'];
export type BoatResume={leg:number,hp:number,arrivals:number[]};
export type Resume={stage:StageId,checkpoint:number,hero:0|1|2,flags:string[],cleared:string[],snacks:boolean[],elapsed:number,optionalDodge:boolean,seenHeroes:number[],river?:{boat:BoatResume}};
export type RecordEntry={clears:number,optional:boolean,bestSeconds:number};
export type Save={schema:6,supplies:Supplies,records:Partial<Record<StageId,RecordEntry>>,active:Resume|null,will:number,options:{muted:boolean,reduced:boolean}};
export const fresh=():Save=>({schema:6,supplies:freshSupplies(),records:{},active:null,will:0,options:{muted:false,reduced:false}});
const finite=(v:unknown,min:number,max:number):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
export function validateResume(raw:any):Resume|null{
 if(!raw||!IMPLEMENTED.includes(raw.stage))return null;const stage=STAGES[raw.stage as StageId];
 if(!Number.isInteger(raw.checkpoint)||raw.checkpoint<0||raw.checkpoint>stage.checkpointFlags.length||![0,1,2].includes(raw.hero)||!Array.isArray(raw.flags)||!Array.isArray(raw.cleared)||!finite(raw.elapsed,0,7200))return null;
 const allowed=stage.landmarks.map(x=>x.id),spawns=stage.spawns.map(x=>x.id);
 if(raw.checkpoint>0&&!raw.flags.includes(stage.checkpointFlags[raw.checkpoint-1]))return null;
 if(raw.flags.some((x:unknown)=>typeof x!=='string'||!allowed.includes(x))||raw.cleared.some((x:unknown)=>typeof x!=='string'||!spawns.includes(x)))return null;
 const result:Resume={stage:stage.id,checkpoint:raw.checkpoint,hero:raw.hero,flags:[...new Set<string>(raw.flags)],cleared:[...new Set<string>(raw.cleared)],snacks:Array.isArray(raw.snacks)&&raw.snacks.length===2&&raw.snacks.every((x:unknown)=>typeof x==='boolean')?[...raw.snacks]:[true,true],elapsed:raw.elapsed,optionalDodge:raw.optionalDodge===true,seenHeroes:Array.isArray(raw.seenHeroes)?[...new Set<number>(raw.seenHeroes.filter((h:unknown)=>h===0||h===1||h===2))]:[raw.hero]};
 if(raw.stage==='2-2'&&raw.checkpoint>0){const b=raw.river?.boat;if(!b||!Number.isInteger(b.leg)||b.leg!==raw.checkpoint-1||!finite(b.hp,1,100)||!Array.isArray(b.arrivals)||JSON.stringify(b.arrivals)!==JSON.stringify(Array.from({length:b.leg+1},(_,i)=>i)))return null;result.river={boat:{leg:b.leg,hp:b.hp,arrivals:[...b.arrivals]}};}
 else if(raw.river!==undefined)return null;
 return result;
}
export function decode(raw:string|null):{save:Save,status:string,valid:boolean}{
 if(!raw)return {save:fresh(),status:'새 원정 · 이 브라우저에 저장',valid:true};
 try{const x=JSON.parse(raw);if(x.schema===1&&Array.isArray(x.completed)){const n=fresh();for(const id of CH1){if(x.completed.includes(id)||id==='P-01'&&x.completed.includes('P-1'))n.records[id as StageId]={clears:1,optional:false,bestSeconds:0};else break;}n.supplies=migrateSupplies(n.records,null);return {save:n,status:'v1 기록을 v6로 옮겼어요',valid:true};}
  if(![2,3,4,5,6].includes(x.schema)||!x.records||typeof x.records!=='object'||Array.isArray(x.records))throw Error('version');
  const allowed=x.schema===2?CH1:x.schema===3?CH2:x.schema===4?CH3:IMPLEMENTED;if(Object.keys(x.records).some(id=>!allowed.includes(id)))throw Error('unknown stage');
  const s=fresh();let locked=false;for(const id of IMPLEMENTED){const r=x.records[id];if(!r){locked=true;continue;}if(locked||!Number.isInteger(r.clears)||r.clears<1||r.clears>999||!finite(r.bestSeconds,0,7200)||typeof r.optional!=='boolean')throw Error('record');s.records[id]={clears:r.clears,optional:r.optional,bestSeconds:r.bestSeconds};}
  s.options={muted:x.options?.muted!==false,reduced:x.options?.reduced===true};
  if(x.schema>=4){if(!finite(x.will,0,100)||!s.records['3-3']&&x.will!==0)throw Error('will');s.will=x.will;}
  if(x.active!==null&&x.active!==undefined){if(!allowed.includes(x.active.stage))throw Error('legacy resume');const a=validateResume(x.active);if(!a||!isUnlocked(s,a.stage))throw Error('resume');s.active=a;}
  s.supplies=x.schema===6?validateSupplies(x.supplies)!:migrateSupplies(s.records,s.active);if(!s.supplies)throw Error('supplies');
  return {save:s,status:x.schema<6?`v${x.schema} 기록을 v6로 옮겼어요 · 이전 저장은 보존`:'v6 저장 복구 · 마지막 쉼터에서 계속',valid:true};
 }catch{return {save:fresh(),status:'손상되었거나 지원하지 않는 저장 · 새 원정으로 시작',valid:false};}
}
export function isUnlocked(save:Save,id:StageId){const i=IMPLEMENTED.indexOf(id);return i===0||i>0&&!!save.records[IMPLEMENTED[i-1]];}
export function seedCount(save:Save){return IMPLEMENTED.reduce((sum,id)=>sum+(save.records[id]?STAGES[id].reward:0),0);}
export function rewards(save:Save){return {seeds:seedCount(save),courageFire:!!save.records['1-3'],careFire:!!save.records['2-3'],promiseFire:!!save.records['3-3'],hodamShout:!!save.records['1-3'],otterWave:!!save.records['2-3'],solgitFan:!!save.records['3-2'],ultimates:!!save.records['3-3'],firstRecord:save.records['P-01']?.optional===true,courierLetter:save.records['1-1']?.optional===true,mountainFlag:save.records['1-2']?.optional===true,muralRecord:save.records['1-3']?.optional===true,artisanLetter:save.records['2-1']?.optional===true,lotusRibbon:save.records['2-2']?.optional===true,sluiceRecord:save.records['2-3']?.optional===true,starRecord:save.records['3-1']?.optional===true,threeSongs:save.records['3-2']?.optional===true,campaignComplete:!!save.records['4-2'],lastFlag:save.records['4-1']?.optional===true,teamPortrait:save.records['4-2']?.optional===true,firstLantern:save.records['3-3']?.optional===true};}
export class ProgressStore{
 save:Save;status:string;available=true;
 constructor(public storage:Pick<Storage,'getItem'|'setItem'>|null){let raw=null;if(!storage)this.available=false;try{raw=storage?.getItem(SAVE_KEY)??storage?.getItem(V5_KEY)??storage?.getItem(LEGACY_KEY)??storage?.getItem(CH2_KEY)??storage?.getItem(CH1_KEY)??null;}catch{this.available=false;}const result=decode(raw);this.save=result.save;this.status=this.available?result.status:'로컬 저장 불가 · 이번 창에서만 진행';}
 persist(){try{if(!this.storage)throw Error('unavailable');this.storage.setItem(SAVE_KEY,JSON.stringify(this.save));this.status='v6 저장됨 · 같은 주소의 이 브라우저에서 계속';return true;}catch{this.available=false;this.status='저장 실패 · 이번 창의 진행은 유지';return false;}}
 checkpoint(snapshot:Resume){const v=validateResume(snapshot);if(!v||!isUnlocked(this.save,v.stage))throw Error('Invalid checkpoint');this.save.active=v;this.persist();}
 complete(id:StageId,optional:boolean,seconds:number){if(!isUnlocked(this.save,id)||!finite(seconds,0,7200))throw Error('Locked stage');const old=this.save.records[id];this.save.records[id]={clears:Math.min(999,(old?.clears||0)+1),optional:!!old?.optional||optional,bestSeconds:old?Math.min(old.bestSeconds||seconds,seconds):seconds};this.save.active=null;this.persist();return {first:!old,awardedSeeds:old?0:STAGES[id].reward,rewards:rewards(this.save)};}
 setWill(n:number){if(!finite(n,0,100)||!this.save.records['3-3'])return false;this.save.will=n;return this.persist();}
 newGame(){const previous=this.save,next=fresh();next.options={...previous.options};try{if(!this.storage)throw Error('unavailable');this.storage.setItem(BACKUP_KEY,JSON.stringify(previous));this.storage.setItem(SAVE_KEY,JSON.stringify(next));this.save=next;this.status='새 원정 저장 · 직전 원정은 보관됨';return true;}catch{this.status='새 원정을 저장하지 못했어요 · 현재 기록 유지';return false;}}
 backup(){try{const raw=this.storage?.getItem(BACKUP_KEY);return raw&&decode(raw).valid?raw:null;}catch{return null;}}
 setSupplies(raw:Supplies){const valid=validateSupplies(raw);if(!valid)throw Error('Invalid supplies');this.save.supplies=valid;return this.persist();}
 options(muted:boolean,reduced:boolean){this.save.options={muted,reduced};this.persist();}
 importProgress(raw:string){if(!raw.trim()||raw.length>MAX_PROGRESS_BYTES)return false;const r=decode(raw);if(!r.valid)return false;this.save=r.save;this.persist();return true;}
}
