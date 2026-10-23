<script setup lang="ts">
import {KEY_VISUAL} from './key-visual';
import {assetUrl} from '../game/asset-manifest';
defineProps<{variant:'title'|'victory';fallback:boolean}>();
const emit=defineEmits<{failed:[]}>();
function hideMissing(event:Event){(event.target as HTMLImageElement).style.visibility='hidden';}
</script>
<template>
<div class="menu-art" :class="'menu-art-'+variant" :data-keyart="fallback?'fallback':'concept'">
  <img v-if="!fallback" class="key-art" :src="KEY_VISUAL.url" :alt="KEY_VISUAL.alt" @error="emit('failed')">
  <div v-else class="key-art-fallback"><div><img v-for="id in ['support-archer','player-idle','support-standard'] as const" :key="id" :src="assetUrl(id)" alt="" @error="hideMissing"></div><b>성문 앞, 전열을 갖춰라.</b><small>오리지널 SVG 대체 표시</small></div>
  <span class="key-art-status">{{fallback?'임시 SVG 대체 표시':KEY_VISUAL.status}}</span>
</div>
</template>
