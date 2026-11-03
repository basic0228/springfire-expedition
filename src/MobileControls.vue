<script setup lang="ts">
import {ref,computed,watch,onMounted,onBeforeUnmount} from 'vue';
import {HEROES,type Point} from './game/expedition';
import {TouchInput,unit,type TouchState,type TouchAction,type AimPreview,type TouchPreferences} from './game/touch-input';
const props=defineProps<{active:boolean;resetVersion:number;state:any;stick:TouchPreferences['stick'];extraUnlocked:boolean;extraCd:number;extraName:string;ultimates:boolean;mushrooms:number;leaves:number;interaction:string}>();
const emit=defineEmits<{input:[TouchState];action:[TouchAction];preview:[AimPreview|undefined]}>();
const input=new TouchInput(),revision=ref(0),root=ref<HTMLElement>(),cancelZone=ref<HTMLElement>();
const captured=new Map<number,HTMLElement>();let interactOwner:number|null=null;
const target=ref<{id:number;kind:AimPreview['kind'];origin:Point;direction:Point;canceled:boolean}|null>(null);
const touch=computed(()=>{revision.value;return input.snapshot();});
const stickStyle=computed(()=>{revision.value;const element=root.value?.querySelector('.touch-stick')?.getBoundingClientRect();const left=element?.left||0,top=element?.top||0;
  const down=input.moveOwner!==null,origin=down?input.origin:{x:left+(element?.width||136)/2,y:top+(element?.height||136)/2};
  const delta=down?{x:input.position.x-origin.x,y:input.position.y-origin.y}:{x:0,y:0},length=Math.hypot(delta.x,delta.y),scale=length>40?40/length:1;
  return {'--stick-x':(origin.x-left)+'px','--stick-y':(origin.y-top)+'px','--knob-x':delta.x*scale+'px','--knob-y':delta.y*scale+'px'};});
const point=(e:PointerEvent):Point=>({x:e.clientX,y:e.clientY});
function publish(){revision.value++;emit('input',input.snapshot());}
function capture(e:PointerEvent){const el=e.currentTarget as HTMLElement;captured.set(e.pointerId,el);el.setPointerCapture(e.pointerId);}
function releaseCapture(id:number){const el=captured.get(id);captured.delete(id);if(el?.hasPointerCapture(id))el.releasePointerCapture(id);}
function reset(){input.reset();interactOwner=null;target.value=null;emit('preview',undefined);emit('action',{kind:'interact-end'});const ids=[...captured.keys()];publish();ids.forEach(releaseCapture);}
watch(()=>[props.active,props.resetVersion,props.stick],reset,{flush:'sync'});
function startMove(e:PointerEvent){if(!props.active||e.button!==0)return;const r=(e.currentTarget as HTMLElement).getBoundingClientRect();if(input.startMove(e.pointerId,point(e),{x:r.left+r.width/2,y:r.top+r.height/2},props.stick)){capture(e);publish();}}
function startAttack(e:PointerEvent){if(props.active&&e.button===0&&input.startAttack(e.pointerId,point(e),props.state.face)){capture(e);publish();}}
function move(e:PointerEvent){if(!props.active)return;if(target.value?.id===e.pointerId){const t=target.value,p=point(e),v={x:p.x-t.origin.x,y:p.y-t.origin.y},n=Math.hypot(v.x,v.y);if(n>=12){const d=unit(v),strength=Math.min(1,n/48);t.direction={x:d.x*strength,y:d.y*strength};}
  const r=cancelZone.value?.getBoundingClientRect();t.canceled=!!r&&p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom;emit('preview',t.canceled?undefined:{kind:t.kind,direction:t.direction});return;}
  if(input.update(e.pointerId,point(e)))publish();}
function finish(e:PointerEvent,canceled=false){const id=e.pointerId;if(target.value?.id===id){const t=target.value;target.value=null;emit('preview',undefined);if(!canceled&&!t.canceled&&props.active)emit('action',{kind:t.kind,direction:t.direction});}
  if(interactOwner===id){interactOwner=null;emit('action',{kind:'interact-end'});}if(input.release(id))publish();releaseCapture(id);}
function startAim(e:PointerEvent,kind:AimPreview['kind']){if(!props.active||e.button!==0||target.value)return;capture(e);target.value={id:e.pointerId,kind,origin:point(e),direction:unit(props.state.face),canceled:false};emit('preview',{kind,direction:target.value.direction});}
function startInteract(e:PointerEvent){if(!props.active||e.button!==0||interactOwner!==null)return;interactOwner=e.pointerId;capture(e);emit('action',{kind:'interact-start'});}
function action(kind:TouchAction['kind'],hero?:0|1|2){if(props.active)emit('action',{kind,hero});}
function keyboard(e:MouseEvent,kind:TouchAction['kind'],hero?:0|1|2){if(e.detail===0)action(kind,hero);}
onMounted(()=>{window.addEventListener('resize',reset);revision.value++;});
onBeforeUnmount(()=>{window.removeEventListener('resize',reset);reset();});
</script>
<template>
<div ref="root" class="mobile-controls" data-result="mobile-controls" aria-label="터치 전투 조작" @pointermove="move" @pointerup="finish($event)" @pointercancel="finish($event,true)" @lostpointercapture="finish($event,true)">
  <section class="touch-left" aria-label="이동과 소지품">
    <p class="touch-caption">{{stick==='floating'?'왼쪽을 누르고 끌어 이동':'이동 스틱'}} · 손을 떼면 멈춤</p>
    <button class="touch-stick" data-touch="move" aria-label="이동 조이스틱" :disabled="!active" :style="stickStyle" @pointerdown.prevent="startMove"><span class="stick-base"><span class="stick-knob"></span></span><span class="stick-label" aria-hidden="true">이동</span></button>
    <button data-touch="interact" :disabled="!active" @pointerdown.prevent="startInteract" @keydown.enter.stop.prevent="action('interact-start')" @keyup.enter.stop.prevent="action('interact-end')" @keydown.space.stop.prevent="action('interact-start')" @keyup.space.stop.prevent="action('interact-end')" @blur="action('interact-end')">{{interaction}}<small>{{state.channel?'조사 중 '+Math.max(0,state.channel.total-state.channel.time).toFixed(1)+'초':'길게 눌러 조사'}}</small></button>
    <button data-touch="mushroom" :disabled="!active||mushrooms===0||state.hp>=120||state.itemCd>0" @pointerdown.prevent="action('mushroom')" @click="keyboard($event,'mushroom')">버섯 {{mushrooms}}<small>먹기 · 체력20</small></button>
    <span class="touch-inventory">마른 잎 {{leaves}}</span>
  </section>
  <section class="touch-right" aria-label="공격과 기술">
    <div ref="cancelZone" class="touch-aim-status" :class="{'cancel-visible':!!target,'is-canceled':target?.canceled}" data-touch="cancel" aria-live="polite">{{target?(target.canceled?'놓으면 취소':'여기로 끌면 취소'):'공격을 누르고 끌어 조준'}}</div>
    <div class="touch-heroes"><button v-for="(h,n) in HEROES" :key="h.name" :data-touch="'hero-'+n" :aria-label="h.name+'로 교대'" :aria-pressed="state.hero===n" :disabled="!active||state.hero===n||state.switchCd>0" @pointerdown.prevent="action('hero',n as 0|1|2)" @click="keyboard($event,'hero',n as 0|1|2)">{{h.name}}<small>{{state.hero===n?'현재':state.switchCd>0?state.switchCd.toFixed(1):'교대'}}</small></button></div>
    <div class="touch-actions">
      <button class="touch-attack" data-touch="attack" :class="{pressed:touch.attack}" :disabled="!active" @pointerdown.prevent="startAttack" @click="keyboard($event,'attack')" aria-label="기본 공격과 방향 조준">공격<small>누르기 · 끌어 조준</small></button>
      <button class="touch-dodge" data-touch="dodge" :disabled="!active||state.dodgeCd>0" @pointerdown.prevent="action('dodge')" @click="keyboard($event,'dodge')">회피<small>{{state.dodgeCd>0?state.dodgeCd.toFixed(1)+'초':'이동 방향으로'}}</small></button>
      <button data-touch="skill" :disabled="!active||state.skillCd[state.hero]>0" @pointerdown.prevent="startAim($event,'skill')" @click="keyboard($event,'skill')">{{HEROES[state.hero as 0|1|2].skill}}<small>{{state.skillCd[state.hero]>0?state.skillCd[state.hero].toFixed(1)+'초':state.hero===1?'누르고 놓기':'끌어 조준 · 놓기'}}</small></button>
      <button data-touch="extra" :disabled="!active||!extraUnlocked||extraCd>0" @pointerdown.prevent="startAim($event,'extra')" @click="keyboard($event,'extra')">{{extraUnlocked?extraName:'추가 기술'}}<small>{{!extraUnlocked?'이야기에서 해금':extraCd>0?extraCd.toFixed(1)+'초':'끌어 조준 · 놓기'}}</small></button>
      <button class="touch-ultimate" data-touch="ultimate" :disabled="!active||!ultimates||state.will<100" @pointerdown.prevent="startAim($event,'ultimate')" @click="keyboard($event,'ultimate')">{{ultimates?['봄볕 돌진','한숨 돌릴 자리','별비 신호'][state.hero as 0|1|2]:'합동 기술'}}<small>{{ultimates?'의지 '+Math.floor(state.will)+'/100':'3장 완료 후 해금'}}</small></button>
    </div>
    <p v-if="target" class="touch-target-note" role="status">{{target.canceled?'취소할 수 있어요':'방향을 정하고 놓으면 기술 사용'}}</p>
  </section>
</div>
</template>
<style scoped>
.mobile-controls{display:grid;grid-template-columns:minmax(120px,1fr) minmax(164px,1fr);gap:12px;padding:8px;user-select:none;-webkit-user-select:none;color:var(--ui-ink)}
.mobile-controls button{touch-action:none;min-height:var(--ui-control-primary);font-size:14px;padding:6px 4px;line-height:1.4;word-break:keep-all;overflow-wrap:normal}
.mobile-controls button small{display:block;font-size:var(--ui-caption-size);margin-top:3px;font-weight:400;word-break:keep-all}
.touch-left,.touch-right{min-width:0;display:flex;flex-direction:column;gap:6px}
.touch-caption,.touch-target-note{font-size:11px;line-height:1.5;margin:0;min-height:18px}
.mobile-controls .touch-stick{position:relative;width:136px;height:136px;align-self:center;overflow:hidden;border:0;background:transparent;padding:0;flex-shrink:0}
.stick-base{position:absolute;left:var(--stick-x);top:var(--stick-y);width:92px;height:92px;transform:translate(-50%,-50%);border:2px solid var(--ui-border);border-radius:50%;background:var(--ui-feedback-paper);pointer-events:none}
.stick-knob{position:absolute;left:50%;top:50%;width:42px;height:42px;margin:-21px;border-radius:50%;background:var(--ui-ready);transform:translate(var(--knob-x),var(--knob-y));opacity:.8}
.stick-label{position:absolute;left:0;right:0;bottom:2px;pointer-events:none;font-size:11px}
.touch-inventory{font-size:11px;text-align:center}
.touch-aim-status{min-height:28px;padding:4px;font-size:11px;text-align:center;border:1px solid transparent}
.touch-aim-status.cancel-visible{border:2px dashed var(--ui-focus);background:var(--ui-feedback-paper)}
.touch-aim-status.is-canceled{background:var(--ui-ink);color:var(--ui-paper)}
.touch-heroes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
.touch-heroes button[aria-pressed=true]{background:var(--ui-feedback-paper);border-color:var(--ui-ready);opacity:1}
.touch-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;align-items:stretch}
.mobile-controls .touch-attack{min-height:72px;background:var(--ui-ready);color:var(--ui-paper);font-weight:bold}
.mobile-controls .touch-attack.pressed{box-shadow:inset 0 0 0 3px var(--ui-focus)}
.touch-ultimate{grid-column:1/-1}
.touch-dodge{font-weight:bold}
@media(orientation:landscape){
.mobile-controls{display:contents}
.touch-left{grid-column:1;grid-row:1;align-self:center;padding:4px}
.touch-right{grid-column:3;grid-row:1;align-self:center;padding:4px}
.mobile-controls .touch-stick{width:112px;height:112px}
.mobile-controls .touch-attack{min-height:64px}
.mobile-controls button{min-height:var(--ui-control-min);font-size:13px}
.mobile-controls button small{font-size:var(--ui-caption-size)}
.touch-caption{font-size:10px}
.touch-target-note{font-size:10px}
}

@media(orientation:portrait) and (max-height:700px){
.mobile-controls{padding:4px;gap:8px}
.touch-left,.touch-right{gap:4px}
.touch-left .touch-caption{display:none}
.mobile-controls .touch-stick{width:96px;height:96px}
.mobile-controls button{min-height:var(--ui-control-min);font-size:13px;padding:4px}
.mobile-controls .touch-attack{min-height:64px}
.touch-aim-status{min-height:24px;font-size:10px;padding:2px}
.touch-actions{gap:4px}
}
@media(orientation:landscape) and (max-height:350px){
.touch-left .touch-caption,.touch-target-note{display:none}
.mobile-controls .touch-stick{width:96px;height:96px}
.touch-right{position:relative}
.touch-aim-status{position:absolute;inset:4px 4px auto;min-height:44px;display:grid;place-items:center;z-index:5;visibility:hidden}
.touch-aim-status.cancel-visible{visibility:visible}
}
</style>
