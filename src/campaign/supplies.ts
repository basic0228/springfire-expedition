import {STAGES,IMPLEMENTED,type StageId,type Landmark} from './stages';
export const FOOD_POINTS=[{x:150,y:495},{x:810,y:490}] as const;
export const SUPPLY_RULES={mushroomHeal:20,useCooldown:.6,pickupRadius:44,moneyRadius:28,maxLeafSources:384} as const;
export type FuelKind='twig'|'leaf';
export type LeafDrop={x:number,y:number,collected:boolean,twigs?:0|1};
export type MoneyDrop={x:number,y:number,kind:'coin'|'pouch'|'none',amount:number,collected:boolean};
export type Supplies={version:2,mushrooms:number,usedMushrooms:number,leaves:number,twigs:number,harvested:string[],drops:Record<string,LeafDrop>,burned:Record<string,0|1>,burnedFuel:Record<string,FuelKind>,money:number,moneyDrops:Record<string,MoneyDrop>,mushroomGuide:boolean,leafGuide:boolean};
export const freshSupplies=():Supplies=>({version:2,mushrooms:0,usedMushrooms:0,leaves:0,twigs:0,harvested:[],drops:{},burned:{},burnedFuel:{},money:0,moneyDrops:{},mushroomGuide:false,leafGuide:false});
export const isFire=(l:Landmark)=>['ember','lamp','beacon','riverlamp','star','restlamp','villagelamp'].includes(l.kind);
export const fireKey=(stage:StageId,id:string)=>stage+'/fire/'+id;
export const mushroomKey=(stage:StageId,index:number)=>stage+'/mushroom/'+index;
const integer=(n:unknown,max:number):n is number=>Number.isInteger(n)&&Number(n)>=0&&Number(n)<=max;
const record=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const position=(d:any)=>d&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&d.x>=65&&d.x<=895&&d.y>=175&&d.y<=545&&typeof d.collected==='boolean';
function split(key:string){const [stage,kind,id,...extra]=key.split('/');if(extra.length||!IMPLEMENTED.includes(stage as StageId))return null;return{stage:stage as StageId,kind,id};}
function enemySource(p:NonNullable<ReturnType<typeof split>>){return p.kind==='enemy'&&(STAGES[p.stage].spawns.some(s=>s.id===p.id)||/^serial-(?:0|[1-9]\d{0,2})$/.test(p.id));}
/** Validate the original ledger before migration; migration never invents items or money. */
export function validateSupplies(raw:any):Supplies|null{try{
 if(!raw||![1,2].includes(raw.version)||!integer(raw.mushrooms,24)||!integer(raw.usedMushrooms,24)||!integer(raw.leaves,SUPPLY_RULES.maxLeafSources)||!Array.isArray(raw.harvested)||new Set(raw.harvested).size!==raw.harvested.length||raw.harvested.length>24||!record(raw.drops)||!record(raw.burned)||typeof raw.mushroomGuide!=='boolean'||typeof raw.leafGuide!=='boolean')return null;
 for(const key of raw.harvested){if(typeof key!=='string')return null;const p=split(key);if(!p||p.kind!=='mushroom'||!['0','1'].includes(p.id))return null;}
 const entries=Object.entries(raw.drops) as [string,any][];if(entries.length>SUPPLY_RULES.maxLeafSources)return null;let picked=0,pickedTwigs=0;
 for(const [key,d] of entries){const p=split(key);if(!p||!position(d))return null;
  if(p.kind==='tinder'){if(!/^[a-z0-9-]+~(?:0|[1-9]\d?)$/.test(p.id)||Number(p.id.split('~')[1])>64||!STAGES[p.stage].landmarks.some(l=>l.id===p.id.split('~')[0]&&isFire(l))||d.twigs!==undefined&&d.twigs!==0)return null;}
  else if(!enemySource(p))return null;
  if(d.twigs!==undefined&&(raw.version===1||![0,1].includes(d.twigs)))return null;
  if(d.collected){picked++;pickedTwigs+=d.twigs||0;}}
 const current=raw.version===2;if(current&&(!integer(raw.twigs,SUPPLY_RULES.maxLeafSources)||!record(raw.burnedFuel)||!record(raw.moneyDrops)||!integer(raw.money,SUPPLY_RULES.maxLeafSources*12)))return null;
 let spentLeaves=0,spentTwigs=0;for(const [key,cost] of Object.entries(raw.burned)){const p=split(key);if(!p||p.kind!=='fire'||!STAGES[p.stage].landmarks.some(l=>l.id===p.id&&isFire(l))||![0,1].includes(cost as number))return null;
  if(cost===1){const fuel=current?raw.burnedFuel[key]:'leaf';if(fuel==='twig')spentTwigs++;else if(fuel==='leaf')spentLeaves++;else return null;}}
 if(current&&Object.keys(raw.burnedFuel).some(key=>raw.burned[key]!==1))return null;
 if(raw.mushrooms+raw.usedMushrooms!==raw.harvested.length||raw.leaves!==picked-spentLeaves||current&&raw.twigs!==pickedTwigs-spentTwigs)return null;
 if(!current){const s:Supplies={...structuredClone(raw),version:2,twigs:0,burnedFuel:{},money:0,moneyDrops:{}};for(const [key,cost] of Object.entries(s.burned))if(cost===1)s.burnedFuel[key]='leaf';for(const [key,d] of entries)if(split(key)?.kind==='enemy')s.moneyDrops[key]={x:d.x,y:d.y,kind:'none',amount:0,collected:true};return s;}
 let money=0;const moneyEntries=Object.entries(raw.moneyDrops) as [string,any][];if(moneyEntries.length>SUPPLY_RULES.maxLeafSources)return null;
 for(const [key,d] of moneyEntries){const p=split(key);if(!p||!enemySource(p)||!position(d)||!raw.drops[key]||!integer(d.amount,12))return null;
  if(d.kind==='coin'){if(d.amount<1||d.amount>3)return null;}else if(d.kind==='pouch'){if(d.amount<8)return null;}else if(d.kind!=='none'||d.amount!==0||!d.collected)return null;if(d.collected)money+=d.amount;}
 if(raw.money!==money)return null;return structuredClone(raw);
 }catch{return null;}}
export function migrateSupplies(records:Partial<Record<StageId,unknown>>,active:{stage:StageId,flags:string[],snacks:boolean[]}|null){const s=freshSupplies();for(const id of IMPLEMENTED){if(!records[id]&&active?.stage!==id)continue;for(const l of STAGES[id].landmarks)if(isFire(l)&&(records[id]||active?.flags.includes(l.id)))s.burned[fireKey(id,l.id)]=0;for(let i=0;i<2;i++)if(records[id]||active?.snacks[i]===false){s.harvested.push(mushroomKey(id,i));s.usedMushrooms++;}}return s;}
/** Roll once per defeated source; store the outcome before it can be collected. */
export function rollMoney(random:()=>number=Math.random):Pick<MoneyDrop,'kind'|'amount'>{const pouch=random()<.2;return {kind:pouch?'pouch':'coin',amount:(pouch?8:1)+Math.min(pouch?4:2,Math.floor(Math.max(0,random())*(pouch?5:3)))};}
