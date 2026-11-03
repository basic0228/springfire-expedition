<script setup lang="ts">
import {controlCopy} from '../game/control-copy';
defineProps<{state:any;image:string}>();defineEmits<{done:[]}>();
</script>
<template>
 <div class="field-map">
  <p>파란 점이 지금 위치예요. 숫자로 표식을 찾아보세요. 지도를 읽는 동안 전투는 멈춰 있어요.</p>
  <svg viewBox="0 0 960 600" role="img" aria-label="현재 지역 전체 지도와 원정대 위치" data-result="field-map">
   <image :href="image" width="960" height="600" preserveAspectRatio="xMidYMid slice"/>
   <rect v-for="(r,i) in state.map.solids" :key="'s'+i" :x="r.x" :y="r.y" :width="r.w" :height="r.h" fill="#485b44" fill-opacity=".45" stroke="#253a2b"/>
   <rect v-for="(r,i) in state.map.hazards" :key="'h'+i" :x="r.x" :y="r.y" :width="r.w" :height="r.h" :fill="r.kind==='water'?'#3d8795':'#4b3a38'" fill-opacity=".8"/>
   <g v-for="(mark,i) in state.map.landmarks" :key="mark.id">
    <circle :cx="mark.x" :cy="mark.y" r="32" :fill="state.flags.includes(mark.id)?'#3d7063':'#8e572e'" stroke="#fff2cb" stroke-width="3"/>
    <text :x="mark.x" :y="mark.y+14" text-anchor="middle" font-size="42" font-weight="bold" fill="#fff8e3">{{i+1}}</text>
   </g>
   <circle :cx="state.x" :cy="state.y" r="21" fill="#2786a2" stroke="white" stroke-width="5"/>
   <circle :cx="state.x" :cy="state.y" r="6" fill="white"/>
  </svg>
  <ol class="field-map-legend"><li v-for="(mark,i) in state.map.landmarks" :key="mark.id"><b>{{i+1}}</b><span>{{controlCopy(mark.label,true)}}<small v-if="state.flags.includes(mark.id)">확인한 표식</small></span></li></ol>
  <button class="primary" data-action="field-map-done" @click="$emit('done')">전투로 돌아가기</button>
 </div>
</template>
