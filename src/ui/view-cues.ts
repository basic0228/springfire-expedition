import type {Combat,Hazard} from '../game/combat';
export const DANGER_COLORS={warning:0xff7952,active:0xffb54a,opening:0xd1b16d} as const;
export type AttackCue={kind:'hit'|'miss';x:number;y:number;targetId?:number;expires:number};
export type SkillCue={state:'ready'|'bond'|'cooldown'|'both';ready:boolean;resource:string;reuse:string;label:string};
export function skillCue(bond:number,cooldown:number):SkillCue{
 const enough=bond>=100,reused=cooldown<=0;
 const state=enough?(reused?'ready':'cooldown'):(reused?'bond':'both');
 const resource=enough?'전의 100 / 100':`전의 부족 ${Math.floor(bond)} / 100`;
 const reuse=reused?'재사용 준비':`재사용 ${(Math.ceil(cooldown*10)/10).toFixed(1)}초`;
 return {state,ready:state==='ready',resource,reuse,label:state==='ready'?'K · 전의 사용 가능':state==='bond'?resource:state==='cooldown'?reuse:resource+' · '+reuse};
}
/** Consumes existing attack Effects, not a new nearest-target selector. */
export class AttackFeedback {
 private run=-1;private attacks=0;private lastMiss=-Infinity;private cue:AttackCue|null=null;
 observe(m:Combat){
  if(m.runId!==this.run){this.run=m.runId;this.attacks=0;this.lastMiss=-Infinity;this.cue=null;}
  if(!m.active){this.cue=null;return;}
  if(m.attacks===this.attacks)return;
  this.attacks=m.attacks;
  const effect=[...m.effects].reverse().find(e=>e.kind==='attack');
  if(!effect||effect.targetX===undefined||effect.targetY===undefined)return;
  // Existing Combat.attack writes this color only from its successful inRange branch.
  // Keep the legacy record interpretation here; changing rendered colors is independent.
  const hit=effect.color===0xffe1a0;
  if(hit)this.cue={kind:'hit',x:effect.targetX,y:effect.targetY,targetId:m.lastAttackTarget,expires:m.elapsed+.24};
  else if(m.enemies.length&&m.elapsed-this.lastMiss>=1.5){this.lastMiss=m.elapsed;this.cue={kind:'miss',x:effect.targetX,y:effect.targetY,expires:m.elapsed+.65};}
 }
 read(m:Combat){return m.active&&this.cue&&m.elapsed<this.cue.expires?{...this.cue}:null;}
 reset(){this.run=-1;this.attacks=0;this.lastMiss=-Infinity;this.cue=null;}
}
export function viewCues(m:Combat,attack:AttackCue|null=null){
 const active=m.hazards.some(h=>h.warn<=0&&h.active>0),warning=m.hazards.some(h=>h.warn>0&&h.active>0),bossOpen=!!m.boss&&m.boss.vulnerable>0;
 const danger=active?'active':warning?'warning':'none';
 const attackHint=attack?.kind==='miss'&&m.enemies.length&&danger==='none'?'닿는 적 없음 · 가까이 이동':'';
 const opening=m.firstEncounter,firstAlive=m.phase==='battle'&&opening.enemyId>0&&opening.clearedAt===null;
 const provenAvoidance=opening.lastAvoidedAt!==null&&m.elapsed-opening.lastAvoidedAt<1.5;
 const firstHint=!m.active?'':firstAlive?(attackHint||provenAvoidance?'':attack?.kind==='hit'?'기력 베기 적중 · J로 마무리해요':opening.warningCount>0?'다음 예고를 살펴보세요 · 가까이서 J':'첫 적 선봉 한 명 · 예고를 보고 피한 뒤 J'):opening.firstKillAt!==null&&m.elapsed-opening.firstKillAt<1.2?'첫 토벌 · 다음 예고도 살펴봐요':'';
 const avoidanceHint=firstAlive&&provenAvoidance?'위험을 피했어요 · 가까이서 J로 반격':'';
 const message=m.phase==='victory'?'토벌 완료':m.phase==='defeat'?'재도전 준비':active?'공격 진행 중 · 위험 영역 밖으로':warning?'공격 예고 · 표시된 영역에서 벗어나세요':bossOpen?'기력 베기 피해 증가 · 닿는 거리에서 반격':m.active&&m.enemies.length===0&&m.kills>=12?'보스 대기 · 다음 대치를 준비하세요':attackHint||avoidanceHint||firstHint||'근거리 기력 베기 · 가까운 적을 자동으로 향해요';
 return {danger,bossOpen,message,firstHint,avoidanceHint,shortMessage:active?'공격 진행 중':warning?'공격 예고':bossOpen?'기력 베기 피해 증가':attackHint,attackHint,skill:skillCue(m.bond,m.skillCd)};
}
export type ViewCues=ReturnType<typeof viewCues>;
/** Lines y=x+c clipped analytically to the unchanged logical hazard. */
export function hatchSegments(h:Hazard,spacing=18){
 const segments:Array<[number,number,number,number]>=[];
 if(h.kind==='circle'){
  const bound=Math.SQRT2*h.size,offset=h.y-h.x;
  for(let c=Math.ceil((offset-bound)/spacing)*spacing;c<offset+bound;c+=spacing){const d=c-offset,root=Math.sqrt(Math.max(0,2*h.size*h.size-d*d)),a=(-d-root)/2,b=(-d+root)/2;segments.push([h.x+a,h.y+a+d,h.x+b,h.y+b+d]);}
 }else{
  const left=h.kind==='column'?Math.max(0,h.x-h.size):0,right=h.kind==='column'?Math.min(960,h.x+h.size):960;
  const top=h.kind==='row'?Math.max(0,h.y-h.size):0,bottom=h.kind==='row'?Math.min(580,h.y+h.size):580;
  for(let c=Math.ceil((top-right)/spacing)*spacing;c<bottom-left;c+=spacing){const a=Math.max(left,top-c),b=Math.min(right,bottom-c);if(b>a)segments.push([a,a+c,b,b+c]);}
 }
 return segments;
}
