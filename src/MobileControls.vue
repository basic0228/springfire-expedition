<script setup lang="ts">
import {ref,computed,watch,nextTick,onMounted,onBeforeUnmount} from 'vue';
import InventoryBar from './InventoryBar.vue';import Wallet from './Wallet.vue';
import {HEROES,type Point} from './game/expedition';
import {TouchInput,unit,type TouchState,type TouchAction,type AimPreview,type TouchPreferences} from './game/touch-input';
const props=defineProps<{compact:boolean;portraits:string;active:boolean;resetVersion:number;state:any;stick:TouchPreferences['stick'];extraUnlocked:boolean;extraCd:number;extraName:string;ultimates:boolean;mushrooms:number;leaves:number;twigs:number;reduced:boolean;interaction:string}>();
const emit=defineEmits<{input:[TouchState];action:[TouchAction];preview:[AimPreview|undefined];itemStart:[slot:1|2|3];itemEnd:[slot:1|2|3]}>();
const input=new TouchInput(),revision=ref(0),root=ref<HTMLElement>(),cancelZone=ref<HTMLElement>();
const captured=new Map<number,HTMLElement>();let interactOwner:number|null=null;
const interactionLabel=computed(()=>props.state.channel?(props.state.channel.fuel?'연료 넣기':'조사 중'):props.interaction.includes('가까이')?'접근':props.interaction.includes('기록 완료')?'완료':props.interaction.includes('단서 필요')?'단서 필요':props.interaction.includes('다시 읽기')?'다시 읽기':props.interaction.includes('이야기')?'이야기':props.interaction.includes('줍기')?'줍기':props.interaction.includes('채집')?'채집':'조사');
const interactionHelp=computed(()=>props.state.channel?Math.max(0,props.state.channel.total-props.state.channel.time).toFixed(1)+'초':interactionLabel.value==='접근'?'더 가까이':interactionLabel.value==='완료'?'이미 기록':interactionLabel.value==='단서 필요'?'산 · 물 · 별':['줍기','채집'].includes(interactionLabel.value)?'한 번 누르기':props.compact?'길게':'길게 누르기');
const target=ref<{id:number;kind:AimPreview['kind'];origin:Point;direction:Point;canceled:boolean}|null>(null);
const touch=computed(()=>{revision.value;return input.snapshot();});
function localPoint(x:number,y:number):Point{const el=root.value,r=el?.getBoundingClientRect();return r&&r.width&&r.height?{x:(x-r.left)*el!.clientWidth/r.width,y:(y-r.top)*el!.clientHeight/r.height}:{x,y};}
function localRect(el:HTMLElement|undefined|null){if(!el)return undefined;const r=el.getBoundingClientRect(),a=localPoint(r.left,r.top),b=localPoint(r.right,r.bottom);return {left:a.x,top:a.y,right:b.x,bottom:b.y,width:b.x-a.x,height:b.y-a.y};}
const stickStyle=computed(()=>{revision.value;const element=localRect(root.value?.querySelector<HTMLElement>('.touch-stick')),left=element?.left||0,top=element?.top||0;
 const down=input.moveOwner!==null,origin=down?input.origin:{x:left+(element?.width||112)/2,y:top+(element?.height||112)/2};
 const delta=down?{x:input.position.x-origin.x,y:input.position.y-origin.y}:{x:0,y:0},length=Math.hypot(delta.x,delta.y),scale=length>40?40/length:1;
 return {'--stick-x':(origin.x-left)+'px','--stick-y':(origin.y-top)+'px','--knob-x':delta.x*scale+'px','--knob-y':delta.y*scale+'px'};});
const point=(e:PointerEvent):Point=>localPoint(e.clientX,e.clientY);
function publish(){revision.value++;emit('input',input.snapshot());}
function capture(e:PointerEvent){const el=e.currentTarget as HTMLElement;captured.set(e.pointerId,el);el.setPointerCapture(e.pointerId);}
function releaseCapture(id:number){const el=captured.get(id);captured.delete(id);if(el?.hasPointerCapture(id))el.releasePointerCapture(id);}
function reset(){input.reset();interactOwner=null;target.value=null;emit('preview',undefined);emit('action',{kind:'interact-end'});const ids=[...captured.keys()];publish();ids.forEach(releaseCapture);}
watch(()=>[props.active,props.resetVersion,props.stick],reset,{flush:'sync'});
watch(()=>props.compact,()=>void nextTick(reset),{flush:'post'});
function startMove(e:PointerEvent){if(!props.active||e.button!==0)return;const r=localRect(e.currentTarget as HTMLElement)!;if(input.startMove(e.pointerId,point(e),{x:r.left+r.width/2,y:r.top+r.height/2},props.stick)){capture(e);publish();}}
function startAttack(e:PointerEvent){if(props.active&&e.button===0&&input.startAttack(e.pointerId,point(e),props.state.face)){capture(e);publish();}}
function move(e:PointerEvent){if(!props.active)return;if(target.value?.id===e.pointerId){const t=target.value,p=point(e),v={x:p.x-t.origin.x,y:p.y-t.origin.y},n=Math.hypot(v.x,v.y);if(n>=12){const d=unit(v),strength=Math.min(1,n/48);t.direction={x:d.x*strength,y:d.y*strength};}
  const r=localRect(cancelZone.value);t.canceled=!!r&&p.x>=r.left&&p.x<=r.right&&p.y>=r.top&&p.y<=r.bottom;emit('preview',t.canceled?undefined:{kind:t.kind,direction:t.direction});return;}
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
<div ref="root" class="mobile-controls" :class="{compact}" data-result="mobile-controls" aria-label="터치 전투 조작" @pointermove="move" @pointerup="finish($event)" @pointercancel="finish($event,true)" @lostpointercapture="finish($event,true)">
  <section class="touch-left" aria-label="이동과 소지품"><p v-if="interaction!=='줍기 / 조사'" class="touch-context">{{interaction}}</p>
    <p class="touch-caption">{{stick==='floating'?'왼쪽을 누르고 끌어 이동':'이동 스틱'}} · 손을 떼면 멈춤</p>
    <button class="touch-stick" data-touch="move" aria-label="이동 조이스틱" :disabled="!active" :style="stickStyle" @pointerdown.prevent="startMove"><span class="stick-base"><span class="stick-knob"></span></span><span class="stick-label" aria-hidden="true">이동</span></button>
    <InventoryBar touch :compact="compact" :active="active" :reset-version="resetVersion" :selected="state.activeItem||1" :mushrooms="mushrooms" :twigs="twigs" :leaves="leaves" :hp="state.hp" :item-cd="state.itemCd||0" @start="emit('itemStart',$event)" @end="emit('itemEnd',$event)"><template #interaction><button :aria-label="interaction+' · '+interactionHelp" class="touch-interact" data-touch="interact" :disabled="!active" @pointerdown.prevent="startInteract" @keydown.enter.stop.prevent="action('interact-start')" @keyup.enter.stop.prevent="action('interact-end')" @keydown.space.stop.prevent="action('interact-start')" @keyup.space.stop.prevent="action('interact-end')" @blur="action('interact-end')">{{interactionLabel}}<small>{{interactionHelp}}</small></button></template></InventoryBar>
    <Wallet class="touch-inventory" :money="state.supplies?.money||0" :notice="state.moneyNotice" :reduced="reduced"/>
  </section>
  <section class="touch-right" aria-label="공격과 기술">
    <div ref="cancelZone" class="touch-aim-status" :class="{'cancel-visible':!!target,'is-canceled':target?.canceled}" data-touch="cancel" aria-live="polite">{{target?(target.canceled?'놓으면 취소':'여기로 끌면 취소'):'공격을 누르고 끌어 조준'}}</div>
    <div class="touch-heroes"><button v-for="(h,n) in HEROES" :key="h.name" :data-touch="'hero-'+n" :aria-label="h.name+'로 교대'" :aria-pressed="state.hero===n" :disabled="!active||state.hero===n||state.switchCd>0" @pointerdown.prevent="action('hero',n as 0|1|2)" @click="keyboard($event,'hero',n as 0|1|2)"><span class="touch-portrait" aria-hidden="true" :style="{backgroundImage:'url('+portraits+')',backgroundPosition:'0% '+n*100/3+'%'}"></span>{{h.name}}<small>{{state.hero===n?'현재':state.switchCd>0?state.switchCd.toFixed(1):'교대'}}</small></button></div>
    <div class="touch-actions" :class="{advanced:extraUnlocked||ultimates}">
      <button class="touch-attack" data-touch="attack" :class="{pressed:touch.attack}" :disabled="!active" @pointerdown.prevent="startAttack" @click="keyboard($event,'attack')" aria-label="기본 공격과 방향 조준">공격<small>끌어 조준</small></button>
      <button class="touch-dodge" :class="{cooling:state.dodgeCd>0}" data-touch="dodge" :disabled="!active||state.dodgeCd>0" @pointerdown.prevent="action('dodge')" @click="keyboard($event,'dodge')">회피<small>{{state.dodgeCd>0?state.dodgeCd.toFixed(1)+'초':'이동 방향'}}</small></button>
      <button :aria-label="HEROES[state.hero as 0|1|2].skill+' · 끌어 조준해 놓기'" :class="{cooling:state.skillCd[state.hero]>0}" data-touch="skill" :disabled="!active||state.skillCd[state.hero]>0" @pointerdown.prevent="startAim($event,'skill')" @click="keyboard($event,'skill')">{{compact?'기술':HEROES[state.hero as 0|1|2].skill}}<small>{{state.skillCd[state.hero]>0?state.skillCd[state.hero].toFixed(1)+'초':state.hero===1?'놓아 사용':'끌어 조준'}}</small></button>
      <button v-if="extraUnlocked" :aria-label="extraName+' · 끌어 조준해 놓기'" :class="{cooling:extraCd>0}" data-touch="extra" :disabled="!active||!extraUnlocked||extraCd>0" @pointerdown.prevent="startAim($event,'extra')" @click="keyboard($event,'extra')">{{compact?'추가':'추가 기술'}}<small>{{!extraUnlocked?'이야기에서 해금':extraCd>0?extraCd.toFixed(1)+'초':'끌어 조준'}}</small></button>
      <button v-if="ultimates" :aria-label="['봄볕 돌진','한숨 돌릴 자리','별비 신호'][state.hero as 0|1|2]" class="touch-ultimate" data-touch="ultimate" :disabled="!active||!ultimates||state.will<100" @pointerdown.prevent="startAim($event,'ultimate')" @click="keyboard($event,'ultimate')">{{compact?'큰기술':'큰 기술'}}<small>{{compact?Math.floor(state.will)+'%':'의지 '+Math.floor(state.will)+'/100'}}</small></button>
    </div>
    <p v-if="target" class="touch-target-note" role="status">{{target.canceled?'취소할 수 있어요':'방향을 정하고 놓으면 기술 사용'}}</p>
  </section>
</div>
</template>
<style scoped>
.mobile-controls{position:absolute;inset:0;z-index:10;pointer-events:none;user-select:none;-webkit-user-select:none;color:#fff4d8}
.mobile-controls button{pointer-events:auto;touch-action:none;min-width:0;min-height:48px;margin:0;padding:6px 4px;line-height:1.4;font-size:13px;word-break:keep-all;overflow-wrap:normal;color:#fff4d8;background:#19382ee8;border:1px solid #cbb176a6;border-radius:12px;backdrop-filter:blur(8px);box-shadow:0 3px 12px #10271f50}
.mobile-controls button small{display:block;font-size:10px;line-height:1.4;margin-top:2px;font-weight:400;word-break:keep-all}
.mobile-controls button:focus-visible{outline:3px solid var(--ui-dialogue-focus);outline-offset:3px}
.touch-left,.touch-right{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));min-width:0;pointer-events:none}
.touch-left{left:max(12px,env(safe-area-inset-left));width:144px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:'items items' 'stick stick' 'inventory inventory';gap:8px}
.touch-right{right:max(12px,env(safe-area-inset-right));width:156px;display:grid;gap:8px}
.touch-caption,.touch-target-note{display:none}
.touch-context{position:absolute;bottom:calc(100% + 8px);left:0;width:max-content;max-width:min(240px,calc(var(--game-width,100vw) - 24px));margin:0;padding:6px 8px;background:#19382ee8;border:1px solid #cbb17680;border-radius:8px;font-size:12px;line-height:1.5;word-break:keep-all;overflow-wrap:anywhere;box-shadow:0 3px 10px #10271f40}
.mobile-controls .touch-stick{grid-area:stick;justify-self:center;position:relative;width:112px;height:112px;min-height:0;overflow:hidden;border:0;background:transparent;padding:0;box-shadow:none;backdrop-filter:none}
.stick-base{position:absolute;left:var(--stick-x);top:var(--stick-y);width:100px;height:100px;transform:translate(-50%,-50%);border:2px solid #e2ca91b0;border-radius:50%;background:#19382e91;pointer-events:none;box-shadow:0 3px 16px #10271f50}
.stick-knob{position:absolute;left:50%;top:50%;width:42px;height:42px;margin:-21px;border-radius:50%;background:#c9b17e;transform:translate(var(--knob-x),var(--knob-y));box-shadow:0 2px 8px #10271f66}
.stick-label{position:absolute;left:0;right:0;bottom:6px;pointer-events:none;font-size:10px;color:#fff4d8}
.touch-left>.inventory-bar{grid-area:items}.touch-interact{grid-area:auto}
.touch-interact small{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
[data-touch=mushroom]{grid-area:mushroom}
.touch-inventory{grid-area:inventory;justify-self:center;font-size:11px;line-height:16px;padding:2px 8px;border-radius:12px;background:#19382ec9}
.touch-aim-status{position:absolute;inset:0 0 auto;z-index:5;min-height:48px;visibility:hidden;display:grid;place-items:center;padding:4px;font-size:12px;text-align:center;pointer-events:none;border-radius:8px}
.touch-aim-status.cancel-visible{visibility:visible;pointer-events:auto;border:2px dashed var(--ui-dialogue-focus);background:#19382ef5}
.touch-aim-status.is-canceled{background:#d4bd88;color:#19382e}
.touch-heroes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
.touch-heroes button{display:grid;place-items:center;align-content:center;gap:2px;padding:4px;font-size:11px}
.touch-heroes button small{display:none}
.touch-portrait{display:block;width:20px;height:20px;background-size:400% 400%;background-repeat:no-repeat}
.touch-heroes button[aria-pressed=true]{border-color:#efd59b;background:#385643ed;box-shadow:inset 0 0 0 1px #efd59b;opacity:1}
.touch-actions{display:grid;grid-template-columns:64px 84px;grid-template-areas:'skill dodge' '. attack';gap:8px;align-items:center;justify-items:center}
.mobile-controls .touch-attack{grid-area:attack;width:80px;height:80px;border-radius:50%;background:#3d7063f5;border:2px solid #efd59b;font-size:17px;font-weight:700}
.touch-dodge small{font-size:9px}
.touch-attack small{max-width:62px;margin-inline:auto;font-size:10px}
.touch-attack.pressed{background:#537f65;box-shadow:0 0 0 4px #efd59b70}
.mobile-controls .touch-dodge{grid-area:dodge;width:56px;height:56px;border-radius:50%;font-weight:700}
.mobile-controls [data-touch=skill]{grid-area:skill;width:64px;min-height:56px;font-size:12px}
.mobile-controls [data-touch=extra]{grid-area:extra;width:64px;min-height:56px;font-size:12px}
.mobile-controls [data-touch=ultimate]{grid-area:ultimate;width:84px;min-height:56px}
.touch-actions.advanced{grid-template-areas:'extra ultimate' 'skill dodge' '. attack'}
@media(max-width:359px){
 .touch-left{width:124px}
}
@media(orientation:landscape) and (max-height:430px){
 .touch-context{display:none}
 .touch-left{width:124px;gap:4px}
 .touch-right{gap:4px}
 .mobile-controls button{min-height:44px;font-size:12px;padding:4px}
 .mobile-controls .touch-stick{width:100px;height:100px}
 .stick-base{width:90px;height:90px}
 .touch-actions{gap:4px}
 .mobile-controls .touch-attack{width:64px;height:64px;font-size:15px}
 .mobile-controls .touch-dodge{width:48px;height:48px}
 [data-touch=skill],[data-touch=extra],[data-touch=ultimate]{min-height:48px}
 .touch-aim-status{min-height:44px}
}
.mobile-controls.compact .touch-left{width:124px;gap:4px}
.mobile-controls.compact .touch-right{gap:4px}
.mobile-controls.compact button{min-height:44px;padding:4px;font-size:12px}
.mobile-controls.compact .touch-stick{width:96px;height:96px}
.mobile-controls.compact .stick-base{width:88px;height:88px}
.mobile-controls.compact .touch-portrait{display:none}
.mobile-controls.compact .touch-heroes button{height:44px}
.mobile-controls.compact .touch-actions{grid-template-columns:repeat(3,48px);grid-template-areas:'skill extra ultimate' 'dodge attack attack';gap:4px}
.mobile-controls.compact .touch-attack{width:64px;height:64px;justify-self:end;font-size:15px}
.mobile-controls.compact .touch-dodge{width:48px;height:48px}
.mobile-controls.compact [data-touch=skill],.mobile-controls.compact [data-touch=extra],.mobile-controls.compact [data-touch=ultimate]{width:48px;min-height:48px;font-size:12px}
.mobile-controls.compact [data-touch=skill]:not(.cooling) small,.mobile-controls.compact [data-touch=extra]:not(.cooling) small{display:none}
.mobile-controls.compact .touch-aim-status{min-height:44px}
.mobile-controls.compact .touch-dodge:not(.cooling) small,.mobile-controls.compact .touch-attack small{display:none}
.mobile-controls.compact .touch-context{max-width:124px;font-size:11px;padding:4px 6px}
</style>
