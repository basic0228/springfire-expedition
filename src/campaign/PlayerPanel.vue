<script setup lang="ts">
import {ref,onMounted,onBeforeUnmount,nextTick,watch} from 'vue';
const props=defineProps<{title:string}>();const emit=defineEmits<{close:[]}>();const box=ref<HTMLElement>();let previous:Element|null=null;
function focus(){void nextTick(()=>box.value?.querySelector<HTMLElement>('button:not(:disabled),input:not(:disabled):not([hidden])')?.focus());}
function key(e:KeyboardEvent){e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();if(!e.repeat)emit('close');return;}if(e.code!=='Tab')return;const buttons=box.value?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled):not([hidden]),a[href]');if(!buttons?.length)return;const first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
onMounted(()=>{previous=document.activeElement;window.addEventListener('keydown',key,true);focus();});watch(()=>props.title,focus);
onBeforeUnmount(()=>{window.removeEventListener('keydown',key,true);void nextTick(()=>{const target=previous instanceof HTMLElement&&previous.isConnected&&!previous.closest('[inert]')?previous:document.querySelector<HTMLElement>('[data-action="menu"],[data-action="start"],[data-action="resume"],[data-action="title"]');target?.focus({preventScroll:true});});});
</script>
<template><div class="player-backdrop"><section class="player-panel" ref="box" role="dialog" aria-modal="true" aria-labelledby="player-panel-title"><header><h2 id="player-panel-title">{{title}}</h2><button data-action="panel-close" aria-label="닫고 돌아가기" @click="emit('close')">닫기 ×</button></header><div class="player-panel-body"><slot /></div></section></div></template>
