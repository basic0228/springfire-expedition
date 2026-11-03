<script setup lang="ts">
import {computed,nextTick,ref,watch} from 'vue';
const props=defineProps<{clues:{motif:string,sound:string,found:boolean}[],index:number,feedback:string,solved:boolean}>();
const emit=defineEmits<{answer:[number],finish:[]}>();
const choices=ref<HTMLElement>();const notebook=ref<HTMLDetailsElement>();
const current=computed(()=>props.clues[Math.min(props.index,2)]);
const answers=computed(()=>[1,2,0].map(id=>({id,source:props.clues[id].sound.split(' ')[0],echo:props.clues[id].sound.split(' ').slice(1).join(' '),sound:props.clues[id].sound})));
async function revealNotes(){await nextTick();const note=notebook.value,board=note?.closest<HTMLElement>('.promise-board'),cards=note?.querySelector<HTMLElement>('.clue-cards');if(!note?.open||!board||!cards)return;const view=board.getBoundingClientRect();if(cards.getBoundingClientRect().bottom>view.bottom-4)board.scrollTop+=Math.max(0,note.getBoundingClientRect().top-view.top-4);}
watch(()=>props.index,async()=>{await nextTick();if(props.solved)choices.value?.querySelector<HTMLElement>('[data-story-finish]')?.focus({preventScroll:true});else if(document.activeElement instanceof HTMLButtonElement&&document.activeElement.disabled)choices.value?.querySelector<HTMLElement>('[data-puzzle-prompt]')?.focus({preventScroll:true});});
</script>
<template>
  <div class="promise-board" data-puzzle-content tabindex="0" aria-label="문에 새긴 순서와 모은 기록">
    <div class="promise-heading"><h3>문에 새긴 약속</h3><span>{{solved?'세 신호가 이어졌어요':index+' / 3 이어짐'}}</span></div>
    <div class="puzzle-order" aria-label="산, 물, 별의 순서">
      <span v-for="(c,i) in clues" :key="c.motif" :class="{chosen:i<index,current:i===index&&!solved}" :aria-current="i===index&&!solved?'step':undefined">
        <small>{{i+1}}</small><b>{{c.motif}}</b><em>{{i<index?'✓ 이어짐':i===index?'지금':'다음'}}</em>
      </span>
    </div>
    <details ref="notebook" class="promise-notebook" @toggle="revealNotes">
      <summary>모은 기록 다시 보기<span aria-hidden="true">⌄</span></summary>
      <div class="clue-cards">
        <div v-for="c in clues" :key="c.motif"><b>{{c.motif}}의 기록</b><span>{{c.found?c.sound:'기록석에서 찾아요'}}</span></div>
      </div>
    </details>
  </div>
  <div ref="choices" class="promise-choices" :class="{'promise-solved':solved}">
    <div class="promise-prompt" data-puzzle-prompt tabindex="-1"><b>{{solved?'약속문이 열렸어요':current.motif+'의 고리에 어떤 소리를 전할까요?'}}</b><small v-if="!solved">{{index+1}}번째 신호</small></div>
    <p class="puzzle-feedback" role="status" aria-live="polite">{{feedback||'기록 속 신호를 떠올려 보세요. 수첩은 언제든 다시 펼칠 수 있어요.'}}</p>
    <div v-if="!solved" class="answer-buttons" aria-label="전할 소리 선택">
      <button v-for="a in answers" :key="a.id" :data-answer="a.id" :disabled="a.id<index" :aria-label="a.sound+(a.id<index?' · 이어진 신호':'')" @click="emit('answer',a.id)"><span>{{a.source}}</span><strong>{{a.echo}}</strong><small v-if="a.id<index" aria-hidden="true">✓</small></button>
    </div>
    <button v-else class="promise-finish" data-story-finish @click="emit('finish')">문을 지나가요 <span aria-hidden="true">▸</span></button>
  </div>
</template>
<style scoped src="./promise-puzzle.css"></style>
