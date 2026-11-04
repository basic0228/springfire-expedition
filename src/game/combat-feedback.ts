import type {Effect} from './expedition';
export const FEEDBACK_LIMITS={effects:64,labels:12} as const;
export const HERO_FEEDBACK_COLORS=[0xffd37b,0x84e2e1,0xe2c4ff] as const;
const castSounds:Record<string,string>={'볕가르기':'skill-hodam','방울막 · 보호20':'skill-yeoul','별점 화살':'skill-solgit','산마루 함성':'extra-hodam','물결 밀기':'extra-yeoul','갈래깃 사격':'extra-solgit','봄볕 돌진':'ultimate','한숨 돌릴 자리':'ultimate','별비 신호':'ultimate'};
export const effectDuration=(kind:Effect['kind'],text?:string)=>kind==='purify'?1.2:(text&&castSounds[text] ? .7 : .45);
export function effectSound(effect:Effect){if(effect.blocked||effect.kind==='hit'&&effect.damage===0)return 'blocked';if(effect.kind==='hit')return effect.skill?'skill-hit':'hit';if(effect.kind==='hurt'&&effect.absorbed&&effect.damage===0)return 'absorb';return castSounds[effect.text||'']||effect.kind;}
export function feedbackLabel(effect:Effect):{text:string,color:number}|null{
 if(effect.blocked||effect.kind==='hit'&&effect.damage===0)return {text:'막힘',color:0xd7d8cf};
 if(effect.kind==='hit'&&effect.damage!==undefined&&effect.damage>0)return {text:(effect.skill?'기술 ':'')+'−'+effect.damage,color:effect.skill?HERO_FEEDBACK_COLORS[effect.hero??0]:0xfff3d1};
 if(effect.kind==='hurt'&&effect.absorbed)return {text:'보호 '+effect.absorbed+(effect.damage?' · 피해 '+effect.damage:''),color:0x84e2e1};
 if(effect.kind==='hurt'&&effect.damage)return {text:'−'+effect.damage,color:0xffb59c};
 if(effect.text&&(castSounds[effect.text]||effect.text.startsWith('별비 ')))return {text:effect.text,color:HERO_FEEDBACK_COLORS[effect.hero??0]};
 return null;
}
/** One result per target. A simultaneous basic attack must not erase a confirmed skill. */
export function visibleFeedback(effects:Effect[]){const chosen=new Map<string,Effect>();for(let i=effects.length-1;i>=0;i--){const e=effects[i];if(!feedbackLabel(e))continue;const key=e.targetId!==undefined?'target-'+e.targetId:e.kind==='hurt'?'player-hurt':'cast-'+e.hero,latest=chosen.get(key);if(!latest||e.targetId!==undefined&&latest.kind==='hit'&&!latest.skill&&!latest.blocked&&e.skill&&(e.damage||0)>0)chosen.set(key,e);}return [...chosen.values()].sort((a,b)=>a.id-b.id).slice(-FEEDBACK_LIMITS.labels);}
