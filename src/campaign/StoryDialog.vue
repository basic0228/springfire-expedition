<script setup lang="ts">
import {onMounted,onBeforeUnmount,ref,nextTick,computed,watch} from 'vue';import type {StoryLine,StoryMode} from './story';
import PromisePuzzle from './PromisePuzzle.vue';
import {controlCopy} from '../game/control-copy';
const props=defineProps<{lines:StoryLine[],index:number,mode:StoryMode,title:string,portraits:string,reduced:boolean,sceneImage:string,scenic:boolean,touch:boolean,puzzleIndex:number,puzzleFeedback:string,clues:{motif:string,sound:string,found:boolean}[],puzzleSolved:boolean}>();const emit=defineEmits<{next:[],back:[],dismiss:[],finish:[],answer:[number],enterPuzzle:[]}>();const box=ref<HTMLElement>();let previous:Element|null=null;
const line=computed(()=>props.lines[props.index]);
const puzzleActive=computed(()=>props.mode==='puzzle'&&props.index===props.lines.length-1);
const sceneEnding=computed(()=>['farewell','together'].includes(line.value.kind||''));
const lineText=computed(()=>controlCopy(line.value.text,props.touch));
const category=computed(()=>puzzleActive.value?'세 고향의 신호':line.value.kind==='mission'?'이번에 할 일':line.value.kind==='memory'?'고향의 기억':sceneEnding.value?'마을의 끝인사':'원정 이야기');
function key(e:KeyboardEvent){if(e.code==='Tab'){const b=box.value?.querySelectorAll<HTMLElement>('button:not(:disabled),summary,[tabindex="0"]');if(!b?.length)return;const first=b[0],last=b[b.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}return;}if(!['Enter','Space','ArrowLeft','ArrowRight','Escape'].includes(e.code))return;e.stopImmediatePropagation();if(['Enter','Space'].includes(e.code)&&document.activeElement?.tagName==='SUMMARY')return;if(e.code==='Space'&&(document.activeElement===box.value?.querySelector('.story-scroll')||document.activeElement===box.value?.querySelector('[data-puzzle-content]')))return;e.preventDefault();if(e.repeat)return;if(e.code==='Escape')emit('dismiss');else if(e.code==='ArrowLeft')emit('back');else if(['Enter','Space'].includes(e.code)&&document.activeElement instanceof HTMLButtonElement&&box.value?.contains(document.activeElement)){document.activeElement.click();return;}else if(puzzleActive.value&&!props.puzzleSolved)return;else if(props.index<props.lines.length-1)emit('next');else emit('finish');}
async function focusContent(){await nextTick();const focusTarget=puzzleActive.value?box.value?.querySelector<HTMLElement>('[data-puzzle-content]'):box.value?.querySelector<HTMLElement>('button[data-story-next],button[data-story-finish]');(focusTarget||box.value?.querySelector<HTMLElement>('button'))?.focus({preventScroll:true});}
watch(puzzleActive,()=>void focusContent());
watch(()=>props.index,async()=>{await nextTick();const copy=box.value?.querySelector<HTMLElement>('.story-scroll');if(copy)copy.scrollTop=0;});
onMounted(async()=>{previous=document.activeElement;window.addEventListener('keydown',key,true);await focusContent();});onBeforeUnmount(()=>{window.removeEventListener('keydown',key,true);void nextTick(()=>{const target=previous instanceof HTMLElement&&previous.isConnected&&previous!==document.body?previous:document.querySelector<HTMLElement>('.canvas-host');if(target){if(!target.hasAttribute('tabindex')&&target.classList.contains('canvas-host'))target.tabIndex=-1;target.focus({preventScroll:true});}});});
</script>
<template>
  <div class="story-overlay" :class="{'less-motion':reduced,'has-scenery':scenic,'has-farewell':sceneEnding}">
    <div v-if="scenic" class="story-scenery" :style="{backgroundImage:'url('+sceneImage+')'}" aria-hidden="true"></div>
    <div v-if="scenic" class="story-location" aria-hidden="true"><small>봄불 원정대</small><span>{{title}}</span></div>
    <div v-if="sceneEnding" class="story-vignette">
      <div class="farewell-scene" :class="['scene-tone-'+(line.hero??'guide'),{'scene-together':line.kind==='together'}]" :key="index" data-result="farewell-scene" aria-label="마을의 끝인사 장면">
        <div class="scene-lights"><i v-for="i in 3" :key="i"></i></div>
        <span v-for="hero in [0,1,2]" :key="hero" class="scene-friend" :class="{'scene-speaker':line.hero===hero}" :style="{backgroundImage:'url('+portraits+')',backgroundPosition:'0% '+hero*100/3+'%'}"></span>
        <span class="scene-guide" :style="{backgroundImage:'url('+portraits+')'}" role="img" aria-label="재콩의 등불 표식"></span>
        <b>{{line.kind==='together'?'다시, 함께 걷는 길':'전투를 마치고 · '+line.speaker+'의 인사'}}</b>
      </div>
    </div>
    <section ref="box" class="conversation story-window" :class="{'story-puzzle':puzzleActive}" role="dialog" aria-modal="true" aria-labelledby="conversation-title" aria-describedby="conversation-text" data-result="conversation" :data-mode="mode" :data-puzzle-phase="mode==='puzzle'?(puzzleActive?(puzzleSolved?'solved':'choose'):'story'):undefined">
      <div class="story-speaker" :data-speaker="line.hero??'guide'">
        <div class="story-portrait-frame">
          <span class="story-speaker-image" :class="{'story-guide-image':line.hero===undefined}" role="img" :aria-label="line.speaker+(line.hero===undefined?'의 등불 표식':' 초상화')" :style="{backgroundImage:'url('+portraits+')',backgroundPosition:line.hero===undefined?'100% 100%':'0% '+line.hero*100/3+'%'}"></span>
        </div>
        <h2 id="conversation-title" class="story-nameplate">{{line.speaker}}</h2>
      </div>
      <div class="story-meta"><span>{{category}}<i aria-hidden="true"> · </i><small>{{title}}</small></span><button data-story-close aria-label="이야기 닫기" @click="emit('dismiss')">×</button></div>
      <div class="story-scroll" :tabindex="puzzleActive?-1:0" aria-label="대화 내용">
        <p id="conversation-text" class="story-line" aria-live="polite" data-result="story-text">{{lineText}}</p>
      </div>
      <PromisePuzzle v-if="puzzleActive" :clues="clues" :index="puzzleIndex" :feedback="puzzleFeedback" :solved="puzzleSolved" @answer="emit('answer',$event)" @finish="emit('finish')"/>
      <div v-if="!puzzleActive" class="story-actions">
        <button data-story-back @click="emit('back')" :disabled="index===0">← 뒤로</button>
        <small>{{index+1}} / {{lines.length}}<span v-if="!touch"> · Enter / Space</span></small>
        <button v-if="index<lines.length-1" data-story-next class="primary" @click="emit('next')">{{mode==='puzzle'&&index===lines.length-2?'신호 이어 보기':'다음'}} <span aria-hidden="true">▸</span></button>
        <button v-else-if="mode!=='puzzle'||puzzleSolved" data-story-finish class="primary" @click="emit('finish')">{{mode==='intro'?'원정 시작':mode==='resume'?'쉼터에서 계속':mode==='retry'?'다시 도전':mode==='clear'?'이야기 마침':mode==='puzzle'?'문을 지나가요':'계속하기'}} <span aria-hidden="true">▸</span></button>
      </div>
      <div class="story-utility"><small>읽고 고르는 동안 전투는 멈춰 있어요.</small><button v-if="mode==='puzzle'&&!puzzleActive" data-story-skip @click="emit('enterPuzzle')">바로 신호 이어 보기</button><button v-else-if="puzzleActive&&!puzzleSolved" data-story-back @click="emit('back')">문 앞 대화 다시 듣기</button><button v-else-if="mode!=='puzzle'" data-story-skip @click="emit('finish')">{{['intro','resume','retry'].includes(mode)?'건너뛰고 시작':'이야기 건너뛰기'}}</button></div>
    </section>
  </div>
</template>
<style scoped src="./story-dialog.css"></style>
