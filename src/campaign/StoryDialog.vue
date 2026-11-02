<script setup lang="ts">
import {onMounted,onBeforeUnmount,ref,nextTick,computed} from 'vue';import type {StoryLine,StoryMode} from './story';
const props=defineProps<{lines:StoryLine[],index:number,mode:StoryMode,title:string,portraits:string,reduced:boolean,sceneImage:string,scenic:boolean,touch:boolean,puzzleIndex:number,puzzleFeedback:string,clues:{motif:string,sound:string,found:boolean}[],puzzleSolved:boolean}>();const emit=defineEmits<{next:[],back:[],dismiss:[],finish:[],answer:[number]}>();const box=ref<HTMLElement>();let previous:Element|null=null;
const line=computed(()=>props.lines[props.index]);
const sceneEnding=computed(()=>['farewell','together'].includes(line.value.kind||''));
const lineText=computed(()=>props.touch?line.value.text.replace(/J나 클릭|J\/클릭/g,'공격 버튼').replace(/\bE를/g,'조사 버튼을').replace(/\bE로/g,'조사 버튼으로').replace(/\bE야/g,'조사 버튼이야').replace(/\bE(?=\d)/g,'조사 버튼 ').replace(/\bE/g,'조사 버튼').replace(/\bH나 버섯 버튼/g,'버섯 버튼').replace(/\bH/g,'버섯 버튼'):line.value.text);
const category=computed(()=>line.value.kind==='mission'?'이번에 할 일':line.value.kind==='memory'?'고향의 기억':sceneEnding.value?'마을의 끝인사':'원정 이야기');
function key(e:KeyboardEvent){if(e.code==='Tab'){const b=box.value?.querySelectorAll<HTMLElement>('button:not(:disabled)');if(!b?.length)return;const first=b[0],last=b[b.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}return;}if(!['Enter','Space','ArrowLeft','ArrowRight','Escape'].includes(e.code))return;e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;if(e.code==='Escape')emit('dismiss');else if(e.code==='ArrowLeft')emit('back');else if(['Enter','Space'].includes(e.code)&&document.activeElement instanceof HTMLButtonElement&&box.value?.contains(document.activeElement)){document.activeElement.click();return;}else if(props.mode==='puzzle'&&!props.puzzleSolved){if(['Enter','Space'].includes(e.code)&&document.activeElement instanceof HTMLElement&&document.activeElement.hasAttribute('data-answer'))document.activeElement.click();return;}else if(props.index<props.lines.length-1)emit('next');else emit('finish');}
onMounted(async()=>{previous=document.activeElement;window.addEventListener('keydown',key,true);await nextTick();(box.value?.querySelector<HTMLElement>('button[data-story-next],button[data-story-finish]')||box.value?.querySelector<HTMLElement>('button[data-answer],button'))?.focus();});onBeforeUnmount(()=>{window.removeEventListener('keydown',key,true);void nextTick(()=>{const target=previous instanceof HTMLElement&&previous.isConnected&&previous!==document.body?previous:document.querySelector<HTMLElement>('.canvas-host');if(target){if(!target.hasAttribute('tabindex')&&target.classList.contains('canvas-host'))target.tabIndex=-1;target.focus({preventScroll:true});}});});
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
    <section ref="box" class="conversation story-window" :class="{'story-puzzle':mode==='puzzle'}" role="dialog" aria-modal="true" aria-labelledby="conversation-title" aria-describedby="conversation-text" data-result="conversation" :data-mode="mode">
      <div class="story-speaker" :data-speaker="line.hero??'guide'">
        <div class="story-portrait-frame">
          <span class="story-speaker-image" :class="{'story-guide-image':line.hero===undefined}" role="img" :aria-label="line.speaker+(line.hero===undefined?'의 등불 표식':' 초상화')" :style="{backgroundImage:'url('+portraits+')',backgroundPosition:line.hero===undefined?'100% 100%':'0% '+line.hero*100/3+'%'}"></span>
        </div>
        <h2 id="conversation-title" class="story-nameplate">{{line.speaker}}</h2>
      </div>
      <div class="story-meta"><span>{{category}}<i aria-hidden="true"> · </i><small>{{title}}</small></span><button data-story-close aria-label="이야기 닫기" @click="emit('dismiss')">×</button></div>
      <div class="story-scroll" tabindex="0" aria-label="대화 내용">
        <p id="conversation-text" class="story-line" aria-live="polite" data-result="story-text">{{lineText}}</p>
        <template v-if="mode==='puzzle'">
          <div class="puzzle-order" aria-label="문에 새긴 순서"><b>문에 적힌 순서</b><span v-for="(c,i) in clues" :key="c.motif" :class="{chosen:i<puzzleIndex}">{{i+1}}. {{c.motif}} {{i<puzzleIndex?'✓':''}}</span></div>
          <div class="clue-cards"><div v-for="c in clues" :key="c.motif"><b>{{c.motif}} 무늬</b><span>{{c.found?c.sound:'기록석에서 읽어 보세요'}}</span></div></div>
          <p class="puzzle-feedback" role="status">{{puzzleFeedback||'먼저 산 무늬에 짝인 소리를 골라요.'}}</p>
          <div v-if="!puzzleSolved" class="answer-buttons"><button v-for="i in [1,2,0]" :key="i" :data-answer="i" @click="emit('answer',i)">{{clues[i].sound}}</button></div>
        </template>
      </div>
      <div class="story-actions">
        <button data-story-back @click="emit('back')" :disabled="index===0||mode==='puzzle'">← 뒤로</button>
        <small>{{index+1}} / {{lines.length}}<span v-if="!touch"> · Enter / Space</span></small>
        <button v-if="index<lines.length-1" data-story-next class="primary" @click="emit('next')">다음 <span aria-hidden="true">▸</span></button>
        <button v-else-if="mode!=='puzzle'||puzzleSolved" data-story-finish class="primary" @click="emit('finish')">{{mode==='intro'?'원정 시작':mode==='resume'?'쉼터에서 계속':mode==='retry'?'다시 도전':mode==='clear'?'이야기 마침':mode==='puzzle'?'문을 지나가요':'계속하기'}} <span aria-hidden="true">▸</span></button>
      </div>
      <div class="story-utility"><small>읽는 동안 전투는 멈춰 있어요.</small><button v-if="mode!=='puzzle'" data-story-skip @click="emit('finish')">{{['intro','resume','retry'].includes(mode)?'건너뛰고 시작':'이야기 건너뛰기'}}</button></div>
    </section>
  </div>
</template>
<style scoped src="./story-dialog.css"></style>
