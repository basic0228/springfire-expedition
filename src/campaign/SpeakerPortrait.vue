<script setup lang="ts">
import {computed} from 'vue';import {resolveSpeakerPortrait,PORTRAIT_ART,portraitStyle,atlasPortraitStyle} from './speaker-portraits';
const props=defineProps<{speaker:string,portraits:string,hero?:number,portrait?:'mukwoon'}>();
const match=computed(()=>resolveSpeakerPortrait(props.speaker,props.hero,props.portrait)),art=computed(()=>PORTRAIT_ART[match.value.id]);
const label=computed(()=>props.speaker+(match.value.role==='guide'||match.value.role==='unknown'?'의 등불 표식':match.value.role==='record'?'의 기록 표식':' 초상화'));
</script>
<template>
 <span class="story-speaker-image" :class="{'portrait-group':art.kind==='group'}" role="img" :aria-label="label" :data-portrait="match.id" :data-portrait-role="match.role" :style="portraitStyle(art,portraits)">
  <template v-if="art.kind==='group'"><span v-for="hero in art.heroes" :key="hero" class="portrait-member" aria-hidden="true" :style="atlasPortraitStyle(portraits,hero*4)"></span></template>
 </span>
</template>
<style scoped>
.story-speaker-image{display:block;position:absolute;inset:0;width:100%;height:100%;background-repeat:no-repeat}
.story-speaker-image.portrait-group{display:flex;align-items:center;justify-content:center;gap:0}.portrait-member{display:block;flex:1 1 0;min-width:0;aspect-ratio:1;background-repeat:no-repeat}
</style>
