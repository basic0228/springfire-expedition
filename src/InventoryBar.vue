<script setup lang="ts">
import {watch,onBeforeUnmount} from 'vue';
const props=defineProps<{touch?:boolean;compact?:boolean;active:boolean;resetVersion:number;selected:number;mushrooms:number;twigs:number;leaves:number;hp:number;itemCd:number}>();
const emit=defineEmits<{start:[slot:1|2|3];end:[slot:1|2|3]}>();
const items=[{slot:1,name:'버섯',use:'체력20 회복'},{slot:2,name:'나뭇가지',use:'화로 곁에서 길게 눌러 연료 사용'},{slot:3,name:'마른 잎',use:'화로 곁에서 길게 눌러 연료 사용'}] as const;
let owner:{id:number,slot:1|2|3,el:HTMLElement}|undefined;
function count(slot:1|2|3){return slot===1?props.mushrooms:slot===2?props.twigs:props.leaves;}
function disabled(slot:1|2|3){return !props.active||count(slot)===0||slot===1&&(props.hp>=120||props.itemCd>0);}
function reset(){if(!owner)return;const old=owner;owner=undefined;emit('end',old.slot);if(old.el.hasPointerCapture(old.id))old.el.releasePointerCapture(old.id);}
function start(e:PointerEvent,slot:1|2|3){if(e.button!==0||owner||disabled(slot))return;const el=e.currentTarget as HTMLElement;owner={id:e.pointerId,slot,el};el.setPointerCapture(e.pointerId);emit('start',slot);}
function finish(e:PointerEvent){if(owner?.id===e.pointerId)reset();}
function key(e:KeyboardEvent,slot:1|2|3){if(!e.repeat&&!disabled(slot))emit('start',slot);}
watch(()=>[props.active,props.resetVersion],reset,{flush:'sync'});onBeforeUnmount(reset);
</script>
<template>
 <div class="inventory-bar" :class="{'touch-items':touch,'compact-items':compact}" data-result="inventory-bar" aria-label="아이템 · 버섯, 나뭇가지, 마른 잎">
  <slot name="interaction"/>
  <button v-for="item in items" :key="item.slot" class="inventory-item item-slot" :data-item="item.slot" :data-action="item.slot===1?'mushroom':undefined" :data-touch="touch?(item.slot===1?'mushroom':item.slot===2?'twig':'leaf'):undefined" :class="{selected:selected===item.slot}" :disabled="disabled(item.slot)" :title="item.slot+' · '+item.name+' '+count(item.slot)+'개 · '+item.use" :aria-label="item.name+' '+count(item.slot)+'개 · '+item.use" @pointerdown.prevent="start($event,item.slot)" @pointerup="finish" @pointercancel="finish" @lostpointercapture="finish" @keydown.enter.stop.prevent="key($event,item.slot)" @keyup.enter.stop.prevent="emit('end',item.slot)" @keydown.space.stop.prevent="key($event,item.slot)" @keyup.space.stop.prevent="emit('end',item.slot)" @blur="emit('end',item.slot)" @click="($event.detail===0&&$event.isTrusted)?(emit('start',item.slot),emit('end',item.slot)):undefined">
   <kbd v-if="!touch" aria-hidden="true">{{item.slot}}</kbd><span class="item-count" aria-hidden="true">{{count(item.slot)}}</span>
   <svg viewBox="0 0 32 32" aria-hidden="true"><template v-if="item.slot===1"><path d="M12 18h8l2 11H10z" fill="#eed7a5" stroke="#9d734b" stroke-width="1.5"/><path d="M3 18C3 1 29 1 29 18Z" fill="#ba7953" stroke="#e5b880" stroke-width="1.5"/><g fill="#f6dfaa"><circle cx="10" cy="13" r="2"/><circle cx="19" cy="8" r="2.5"/><circle cx="24" cy="15" r="1.5"/></g></template><template v-else-if="item.slot===2"><path d="m6 27 20-22M14 18l-4-8M19 12l9 2" fill="none" stroke="#d6a36c" stroke-width="5" stroke-linecap="round"/><path d="m6 27 20-22M14 18l-4-8" fill="none" stroke="#805333" stroke-width="1.5"/></template><template v-else><path d="M5 26C2 6 20 3 28 5c1 17-9 25-23 21Z" fill="#c6a15c" stroke="#f0cf88" stroke-width="1.5"/><path d="m5 27 17-17M11 20l-1-7m5 3 8 1" fill="none" stroke="#805c38" stroke-width="1.5"/></template></svg>
   <span class="item-name">{{item.name}}</span>
  </button>
 </div>
</template>
<style scoped>
.inventory-bar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;min-width:0}
.inventory-bar .inventory-item.item-slot{position:relative;display:grid;place-items:center;align-content:center;min-width:44px;min-height:64px;height:64px;padding:6px 3px 19px;pointer-events:auto;touch-action:none;user-select:none;color:#fff4d8;background:#29493ce8;border:1px solid #cbb17680;border-radius:6px;line-height:1.2;font:inherit}
.inventory-bar .inventory-item.item-slot.selected{border-color:#efd59b;box-shadow:inset 0 0 0 1px #efd59b;background:#3b5c48}
.inventory-bar .inventory-item.item-slot:disabled{opacity:1;background:#203e32e8;color:#c2c6ab;border-color:#b4a57560;box-shadow:none}
.inventory-item:disabled svg{opacity:.55}
.inventory-item svg{position:absolute;top:18px;left:50%;transform:translateX(-50%);width:24px;height:24px}.inventory-item kbd{position:absolute;left:4px;top:3px;padding:0;border:0;background:none;color:#efd59b;font:700 10px/1.2 sans-serif}
.item-count{position:absolute;right:4px;top:3px;font-size:11px;font-weight:700;font-variant-numeric:tabular-nums}
.item-name{position:absolute;left:2px;right:2px;bottom:4px;text-align:center;white-space:nowrap;word-break:keep-all;font-size:11px}
.inventory-item:focus-visible{outline:3px solid var(--ui-dialogue-focus);outline-offset:2px}
.touch-items{grid-template-columns:repeat(2,minmax(0,1fr))}.touch-items .inventory-item.item-slot{height:48px;min-height:48px;padding-top:2px;padding-bottom:16px;border-radius:10px;background:#19382ee8;backdrop-filter:blur(8px)}
.touch-items .inventory-item svg{width:22px;height:22px;left:6px;top:5px;transform:none}.touch-items .item-name{bottom:3px}.touch-items .item-count{top:7px;font-size:11px}
.compact-items .inventory-item.item-slot{height:44px;min-height:44px}
@media(max-width:800px),(max-height:500px){.inventory-bar:not(.touch-items) .inventory-item.item-slot{height:48px;min-height:48px;padding-top:2px;padding-bottom:16px}.inventory-bar:not(.touch-items) .inventory-item svg{width:18px;height:18px;top:14px}.inventory-bar:not(.touch-items) .item-name{bottom:2px}}
</style>
