import {STAGES,IMPLEMENTED,type StageId,type Landmark} from './stages';
export const FOOD_POINTS=[{x:150,y:495},{x:810,y:490}] as const;
export const SUPPLY_RULES={mushroomHeal:20,useCooldown:.6,pickupRadius:44,maxLeafSources:384} as const;
export type LeafDrop={x:number,y:number,collected:boolean};
export type Supplies={version:1,mushrooms:number,usedMushrooms:number,leaves:number,harvested:string[],drops:Record<string,LeafDrop>,burned:Record<string,0|1>,mushroomGuide:boolean,leafGuide:boolean};
export const freshSupplies=():Supplies=>({version:1,mushrooms:0,usedMushrooms:0,leaves:0,harvested:[],drops:{},burned:{},mushroomGuide:false,leafGuide:false});
export const isFire=(l:Landmark)=>['ember','lamp','beacon','riverlamp','star','restlamp','villagelamp'].includes(l.kind);
export const fireKey=(stage:StageId,id:string)=>stage+'/fire/'+id;
export const mushroomKey=(stage:StageId,index:number)=>stage+'/mushroom/'+index;
const integer=(n:unknown,max:number):n is number=>Number.isInteger(n)&&Number(n)>=0&&Number(n)<=max;
function split(key:string){const [stage,kind,id,...extra]=key.split('/');if(extra.length||!IMPLEMENTED.includes(stage as StageId))return null;return{stage:stage as StageId,kind,id};}
export function validateSupplies(raw:any):Supplies|null{try{
 if(!raw||raw.version!==1||!integer(raw.mushrooms,24)||!integer(raw.usedMushrooms,24)||!integer(raw.leaves,SUPPLY_RULES.maxLeafSources)||!Array.isArray(raw.harvested)||new Set(raw.harvested).size!==raw.harvested.length||raw.harvested.length>24||!raw.drops||typeof raw.drops!=='object'||Array.isArray(raw.drops)||!raw.burned||typeof raw.burned!=='object'||Array.isArray(raw.burned)||typeof raw.mushroomGuide!=='boolean'||typeof raw.leafGuide!=='boolean')return null;
 for(const key of raw.harvested){if(typeof key!=='string')return null;const p=split(key);if(!p||p.kind!=='mushroom'||!['0','1'].includes(p.id))return null;}
 const entries=Object.entries(raw.drops) as [string,any][];if(entries.length>SUPPLY_RULES.maxLeafSources)return null;let picked=0;
 for(const [key,d] of entries){const p=split(key);if(!p||!['enemy','tinder'].includes(p.kind)||!d||!Number.isFinite(d.x)||!Number.isFinite(d.y)||d.x<65||d.x>895||d.y<175||d.y>545||typeof d.collected!=='boolean')return null;
  if(p.kind==='tinder'){if(!/^[a-z0-9-]+~(?:0|[1-9]\d?)$/.test(p.id)||Number(p.id.split('~')[1])>64)return null;if(!STAGES[p.stage].landmarks.some(l=>l.id===p.id.split('~')[0]&&isFire(l)))return null;}else if(!STAGES[p.stage].spawns.some(s=>s.id===p.id)&&!/^serial-(?:0|[1-9]\d{0,2})$/.test(p.id))return null;if(d.collected)picked++;}
 let spent=0;for(const [key,cost] of Object.entries(raw.burned)){const p=split(key);if(!p||p.kind!=='fire'||!STAGES[p.stage].landmarks.some(l=>l.id===p.id&&isFire(l))||![0,1].includes(cost as number))return null;spent+=cost as number;}
 if(raw.mushrooms+raw.usedMushrooms!==raw.harvested.length||raw.leaves!==picked-spent)return null;return structuredClone(raw);
 }catch{return null;}}
export function migrateSupplies(records:Partial<Record<StageId,unknown>>,active:{stage:StageId,flags:string[],snacks:boolean[]}|null){const s=freshSupplies();for(const id of IMPLEMENTED){if(!records[id]&&active?.stage!==id)continue;for(const l of STAGES[id].landmarks)if(isFire(l)&&(records[id]||active?.flags.includes(l.id)))s.burned[fireKey(id,l.id)]=0;for(let i=0;i<2;i++)if(records[id]||active?.snacks[i]===false){s.harvested.push(mushroomKey(id,i));s.usedMushrooms++;}}return s;}
