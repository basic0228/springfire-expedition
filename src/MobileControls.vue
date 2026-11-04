<script setup lang="ts">
import {ref,computed,watch,nextTick,onMounted,onBeforeUnmount} from 'vue';
import HeroPortrait from './HeroPortrait.vue';import InventoryBar from './InventoryBar.vue';
import {HEROES,type Point} from './game/expedition';
import {TouchInput,unit,type TouchState,type TouchAction,type AimPreview,type TouchPreferences} from './game/touch-input';
const props=defineProps<{compact:boolean;portraits:string;active:boolean;resetVersion:number;state:any;stick:TouchPreferences['stick'];extraUnlocked:boolean;extraCd:number;extraName:string;ultimates:boolean;mushrooms:number;leaves:number;twigs:number;interaction:string}>();
const emit=defineEmits<{input:[TouchState];action:[TouchAction];preview:[AimPreview|undefined];itemStart:[slot:1|2|3];itemEnd:[slot:1|2|3]}>();
const input=new TouchInput(),revision=ref(0),root=ref<HTMLElement>(),cancelZone=ref<HTMLElement>();
const captured=new Map<number,HTMLElement>();let interactOwner:number|null=null;
const interactionLabel=computed(()=>props.state.channel?(props.state.channel.fuel?'연료':'조사'):props.interaction.includes('가까이')?'접근':props.interaction.includes('기록 완료')?'완료':props.interaction.includes('단서 필요')?'단서':props.interaction.includes('다시 읽기')?'읽기':props.interaction.includes('이야기')?'이야기':props.interaction.includes('줍기')?'줍기':props.interaction.includes('채집')?'채집':'조사');
const interactionHelp=computed(()=>props.state.channel?Math.max(0,props.state.channel.total-props.state.channel.time).toFixed(1)+'초':interactionLabel.value==='접근'?'가까이':interactionLabel.value==='완료'?'기록됨':interactionLabel.value==='단서'?'산물별':['줍기','채집'].includes(interactionLabel.value)?'한 번':'길게');
const target=ref<{id:number;kind:AimPreview['kind'];origin:Point;direction:Point;canceled:boolean}|null>(null);
const touch=computed(()=>{revision.value;return input.snapshot();});
function localPoint(x:number,y:number):Point{const el=root.value,r=el?.getBoundingClientRect();return r&&r.width&&r.height?{x:(x-r.left)*el!.clientWidth/r.width,y:(y-r.top)*el!.clientHeight/r.height}:{x,y};}
function localRect(el:HTMLElement|undefined|null){if(!el)return undefined;const r=el.getBoundingClientRect(),a=localPoint(r.left,r.top),b=localPoint(r.right,r.bottom);return {left:a.x,top:a.y,right:b.x,bottom:b.y,width:b.x-a.x,height:b.y-a.y};}
const stickStyle=computed(()=>{revision.value;const element=localRect(root.value?.querySelector<HTMLElement>('.touch-stick')),left=element?.left||0,top=element?.top||0;
 const down=input.moveOwner!==null,width=element?.width||156,height=element?.height||112,radius=height<110?44:50,desired=down?input.origin:{x:left+width/2,y:top+height/2};
 const origin={x:Math.max(left+radius,Math.min(left+width-radius,desired.x)),y:Math.max(top+radius,Math.min(top+height-radius,desired.y))};
 const delta=down?{x:input.position.x-input.origin.x,y:input.position.y-input.origin.y}:{x:0,y:0},length=Math.hypot(delta.x,delta.y),travel=radius-23,scale=length>travel?travel/length:1;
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
  <section class="touch-left" aria-label="이동, 아이템과 장수 교대">
    <p class="touch-caption">{{stick==='floating'?'왼쪽을 누르고 끌어 이동':'이동 스틱'}} · 손을 떼면 멈춤</p>
    <div class="touch-heroes" aria-label="장수 교대"><button v-for="(h,n) in HEROES" :key="h.name" :data-touch="'hero-'+n" :aria-label="h.name+'로 교대'" :aria-pressed="state.hero===n" :disabled="!active||state.hero===n||state.switchCd>0" @pointerdown.prevent="action('hero',n as 0|1|2)" @click="keyboard($event,'hero',n as 0|1|2)"><HeroPortrait class="touch-portrait" aria-hidden="true" :atlas="portraits" :hero="n"/>{{h.name}}<small>{{state.hero===n?'현재':state.switchCd>0?state.switchCd.toFixed(1):'교대'}}</small></button></div>
    <InventoryBar touch :compact="compact" :active="active" :reset-version="resetVersion" :selected="state.activeItem||1" :mushrooms="mushrooms" :twigs="twigs" :leaves="leaves" :hp="state.hp" :item-cd="state.itemCd||0" @start="emit('itemStart',$event)" @end="emit('itemEnd',$event)"/>
    <button class="touch-stick" data-touch="move" aria-label="이동 조이스틱" :disabled="!active" :style="stickStyle" @pointerdown.prevent="startMove"><span class="stick-base"><span class="stick-knob"></span></span><span class="stick-label" aria-hidden="true">이동</span></button>
  </section>
  <section class="touch-right" aria-label="공격, 회피, 조사와 기술">
    <p v-if="interaction!=='줍기 / 조사'&&!target" class="touch-context">{{interaction}}</p>
    <div ref="cancelZone" class="touch-aim-status" :class="{'cancel-visible':!!target,'is-canceled':target?.canceled}" data-touch="cancel" aria-live="polite">{{target?(target.canceled?'놓으면 취소':'여기로 끌면 취소'):'공격을 누르고 끌어 조준'}}</div>
    <div class="touch-actions">
      <button :aria-label="interaction+' · '+interactionHelp" :title="interaction" class="touch-interact" :class="{channeling:!!state.channel}" data-touch="interact" :disabled="!active" @pointerdown.prevent="startInteract" @keydown.enter.stop.prevent="action('interact-start')" @keyup.enter.stop.prevent="action('interact-end')" @keydown.space.stop.prevent="action('interact-start')" @keyup.space.stop.prevent="action('interact-end')" @blur="action('interact-end')">{{interactionLabel}}<small>{{interactionHelp}}</small></button>
      <button class="touch-attack" data-touch="attack" :class="{pressed:touch.attack}" :disabled="!active" @pointerdown.prevent="startAttack" @click="keyboard($event,'attack')" aria-label="기본 공격과 방향 조준">공격<small>끌어 조준</small></button>
      <button class="touch-dodge" aria-label="이동 방향으로 회피" :class="{cooling:state.dodgeCd>0}" data-touch="dodge" :disabled="!active||state.dodgeCd>0" @pointerdown.prevent="action('dodge')" @click="keyboard($event,'dodge')">회피<small>{{state.dodgeCd>0?state.dodgeCd.toFixed(1)+'초':'이동'}}</small></button>
      <button :aria-label="HEROES[state.hero as 0|1|2].skill+' · 끌어 조준해 놓기'" :title="HEROES[state.hero as 0|1|2].skill" :class="{cooling:state.skillCd[state.hero]>0}" data-touch="skill" :disabled="!active||state.skillCd[state.hero]>0" @pointerdown.prevent="startAim($event,'skill')" @click="keyboard($event,'skill')">기술<small>{{state.skillCd[state.hero]>0?state.skillCd[state.hero].toFixed(1)+'초':'조준'}}</small></button>
      <button v-if="extraUnlocked" :aria-label="extraName+' · 끌어 조준해 놓기'" :title="extraName" :class="{cooling:extraCd>0}" data-touch="extra" :disabled="!active||extraCd>0" @pointerdown.prevent="startAim($event,'extra')" @click="keyboard($event,'extra')">추가<small>{{extraCd>0?extraCd.toFixed(1)+'초':'조준'}}</small></button>
      <button v-if="ultimates" :aria-label="['봄볕 돌진','한숨 돌릴 자리','별비 신호'][state.hero as 0|1|2]+' · 의지 '+Math.floor(state.will)+'%'" class="touch-ultimate" data-touch="ultimate" :disabled="!active||state.will<100" @pointerdown.prevent="startAim($event,'ultimate')" @click="keyboard($event,'ultimate')">큰기술<small>{{Math.floor(state.will)}}%</small></button>
    </div>
    <p v-if="target" class="touch-target-note" role="status">{{target.canceled?'취소할 수 있어요':'방향을 정하고 놓으면 기술 사용'}}</p>
  </section>
</div>
</template>
<style scoped>
.mobile-controls{--action-cell:52px;--left-width:156px;--stick-size:112px;--stick-base:100px;--hero-height:48px;--touch-item-height:52px;position:absolute;inset:0;z-index:10;pointer-events:none;user-select:none;-webkit-user-select:none;color:#fff4d8}
.mobile-controls button{pointer-events:auto;touch-action:none;min-width:0;min-height:44px;margin:0;padding:4px;line-height:1.3;font-size:13px;word-break:keep-all;overflow-wrap:normal;color:#fff4d8;background:#19382ee8;border:1px solid #cbb176a6;border-radius:12px;backdrop-filter:blur(8px);box-shadow:0 3px 12px #10271f50}
.mobile-controls button small{display:block;font-size:10px;line-height:1.4;margin-top:2px;font-weight:400;word-break:keep-all}
.mobile-controls button:focus-visible{outline:3px solid var(--ui-dialogue-focus);outline-offset:3px}
.touch-left,.touch-right{position:absolute;bottom:max(12px,env(safe-area-inset-bottom));min-width:0;pointer-events:none}
.touch-left{left:max(12px,env(safe-area-inset-left));width:var(--left-width);display:grid;grid-template-columns:minmax(0,1fr);grid-template-areas:'heroes' 'items' 'stick';gap:8px}
.touch-right{right:max(12px,env(safe-area-inset-right));width:calc(3 * var(--action-cell) + 16px)}
.touch-caption,.touch-target-note{display:none}
.touch-context{position:absolute;bottom:calc(100% + 8px);left:0;right:0;margin:0;padding:6px 8px;background:#19382ee8;border:1px solid #cbb17680;border-radius:8px;font-size:12px;line-height:1.4;word-break:keep-all;overflow-wrap:anywhere;box-shadow:0 3px 10px #10271f40}
.mobile-controls .touch-stick{grid-area:stick;justify-self:stretch;position:relative;width:100%;height:var(--stick-size);min-height:0;overflow:visible;border:0;background:transparent;padding:0;box-shadow:none;backdrop-filter:none}
.stick-base{position:absolute;left:var(--stick-x);top:var(--stick-y);width:var(--stick-base);height:var(--stick-base);transform:translate(-50%,-50%);border:2px solid #e2ca91b0;border-radius:50%;background:#19382e91;pointer-events:none;box-shadow:0 3px 16px #10271f50}
.stick-knob{position:absolute;left:50%;top:50%;width:42px;height:42px;margin:-21px;border-radius:50%;background:#c9b17e;transform:translate(var(--knob-x),var(--knob-y));box-shadow:0 2px 8px #10271f66}
.stick-label{position:absolute;left:var(--stick-x);bottom:6px;transform:translateX(-50%);white-space:nowrap;pointer-events:none;font-size:10px;color:#fff4d8}
.touch-left>.inventory-bar{grid-area:items}
.touch-interact{grid-area:interact;border-color:#dfc68b!important;background:#2b5143f2!important;font-weight:700}
.touch-interact.channeling{box-shadow:inset 0 0 0 2px #efd59b,0 0 12px #efd59b50}
.touch-interact small{white-space:nowrap}
.touch-aim-status{position:absolute;inset:0 0 auto;z-index:5;min-height:48px;visibility:hidden;display:grid;place-items:center;padding:4px;font-size:12px;text-align:center;pointer-events:none;border-radius:8px}
.touch-aim-status.cancel-visible{visibility:visible;pointer-events:auto;border:2px dashed var(--ui-dialogue-focus);background:#19382ef5}
.touch-aim-status.is-canceled{background:#d4bd88;color:#19382e}
.touch-heroes{grid-area:heroes;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
.touch-heroes button{display:grid;place-items:center;align-content:center;gap:2px;padding:4px;font-size:11px;height:var(--hero-height);border-radius:8px}
.touch-heroes button small{display:none}
.touch-portrait{display:block;width:20px;height:20px;background-size:400% 400%;background-repeat:no-repeat}
.touch-heroes button[aria-pressed=true]{border-color:#efd59b;background:#385643ed;box-shadow:inset 0 0 0 1px #efd59b;opacity:1}
/* Explicit tracks reserve unlock slots; no existing control moves when one appears. */
.touch-actions{display:grid;grid-template-columns:repeat(3,var(--action-cell));grid-template-rows:repeat(3,var(--action-cell));grid-template-areas:'extra ultimate dodge' 'skill attack attack' 'interact attack attack';gap:8px;align-items:stretch;justify-items:stretch}
.touch-actions>button{width:var(--action-cell);height:var(--action-cell);font-size:12px}
.mobile-controls .touch-attack{grid-area:attack;width:calc(2 * var(--action-cell) + 8px);height:calc(2 * var(--action-cell) + 8px);border-radius:50%;background:#3d7063f5;border:2px solid #efd59b;font-size:19px;font-weight:700}
.touch-dodge small{font-size:9px}
.touch-attack small{max-width:62px;margin-inline:auto;font-size:10px}
.touch-attack.pressed{background:#537f65;box-shadow:0 0 0 4px #efd59b70}
.mobile-controls .touch-dodge{grid-area:dodge;border-radius:50%;font-weight:700}
.mobile-controls [data-touch=skill]{grid-area:skill}
.mobile-controls [data-touch=extra]{grid-area:extra}
.mobile-controls [data-touch=ultimate]{grid-area:ultimate;font-size:11px}
.mobile-controls.compact{--action-cell:44px;--left-width:140px;--stick-size:96px;--stick-base:88px;--hero-height:44px;--touch-item-height:44px}
.mobile-controls.compact .touch-portrait{display:none}
.mobile-controls.compact .touch-context{display:none}
.mobile-controls.compact .touch-dodge:not(.cooling) small{display:none}
@media(max-width:359px){
 .mobile-controls{--action-cell:44px;--left-width:140px;--stick-size:96px;--stick-base:88px;--hero-height:44px;--touch-item-height:44px}
 .touch-portrait{display:none}
}
</style>
