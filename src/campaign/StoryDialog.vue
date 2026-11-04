<script setup lang="ts">
import {onMounted,onBeforeUnmount,ref,nextTick,computed,watch} from 'vue';import type {StoryLine,StoryMode} from './story';
import PromisePuzzle from './PromisePuzzle.vue';import StoryVignette from './StoryVignette.vue';import {controlCopy} from '../game/control-copy';import {paginateStoryLine,type StoryPage} from './story-pages';
const props=defineProps<{lines:StoryLine[],index:number,mode:StoryMode,title:string,portraits:string,reduced:boolean,sceneImage:string,scenic:boolean,touch:boolean,puzzleIndex:number,puzzleFeedback:string,clues:{motif:string,sound:string,found:boolean}[],puzzleSolved:boolean}>();const emit=defineEmits<{next:[],back:[],dismiss:[],finish:[],answer:[number],enterPuzzle:[]}>();
const box=ref<HTMLElement>(),readingArea=ref<HTMLElement>();let previous:Element|null=null,observer:ResizeObserver|undefined,measuring=false,enterAtEnd=false;
const line=computed(()=>props.lines[props.index]),showScenery=computed(()=>props.scenic||!!line.value.beat),puzzleActive=computed(()=>props.mode==='puzzle'&&props.index===props.lines.length-1),sceneEnding=computed(()=>['farewell','together'].includes(line.value.kind||''));
const pages=ref<StoryPage[]>([]),pageIndex=ref(0),paginationReady=ref(false);
const initialPage=computed<StoryPage>(()=>line.value.mission?{anchor:line.value.mission.notice?-1000000:0,notice:line.value.mission.notice?controlCopy(line.value.mission.notice,props.touch):undefined,steps:line.value.mission.steps.map((step,index)=>({...step,detail:controlCopy(step.detail,props.touch),index}))}:{text:controlCopy(line.value.text,props.touch),anchor:0});
const page=computed(()=>pages.value[pageIndex.value]||initialPage.value),pageCount=computed(()=>Math.max(1,pages.value.length)),lastPage=computed(()=>pageIndex.value>=pageCount.value-1),hasNext=computed(()=>!lastPage.value||props.index<props.lines.length-1),lineText=computed(()=>page.value.text??controlCopy(line.value.text,props.touch));
const category=computed(()=>puzzleActive.value?'세 고향의 신호':line.value.kind==='mission'?'이번에 할 일':line.value.beat?.theme==='home'?'고향에서 온 불빛':line.value.beat?.theme==='world'?'봄을 나누던 세 나라':line.value.kind==='memory'?'고향의 기억':sceneEnding.value?'마을의 끝인사':'원정 이야기');
function rebuild(where:'start'|'end'|'preserve'='preserve'){if(measuring||!readingArea.value||!box.value)return;measuring=true;try{const anchor=page.value.anchor,next=paginateStoryLine(line.value,props.touch,readingArea.value,box.value,puzzleActive.value);let index=where==='end'?next.length-1:where==='start'?0:Math.max(0,next.findIndex((p,i)=>p.anchor<=anchor&&(!next[i+1]||next[i+1].anchor>anchor)));if(JSON.stringify(next)!==JSON.stringify(pages.value))pages.value=next;pageIndex.value=index;paginationReady.value=true;}finally{measuring=false;}}
function nextPage(){if(!lastPage.value){pageIndex.value++;return;}if(props.index<props.lines.length-1)emit('next');else if(!puzzleActive.value||props.puzzleSolved)emit('finish');}
function previousPage(){if(pageIndex.value>0){pageIndex.value--;return;}if(props.index>0){enterAtEnd=true;emit('back');}}
function key(e:KeyboardEvent){if(e.code==='Tab'){const b=box.value?.querySelectorAll<HTMLElement>('button:not(:disabled),summary,[tabindex="0"]');if(!b?.length)return;const first=b[0],last=b[b.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}return;}if(!['Enter','Space','ArrowLeft','ArrowRight','Escape'].includes(e.code))return;e.stopImmediatePropagation();if(['Enter','Space'].includes(e.code)&&document.activeElement?.tagName==='SUMMARY')return;if(e.code==='Space'&&document.activeElement===box.value?.querySelector('[data-puzzle-content]'))return;e.preventDefault();if(e.repeat)return;if(e.code==='Escape')emit('dismiss');else if(e.code==='ArrowLeft')previousPage();else if(['Enter','Space'].includes(e.code)&&document.activeElement instanceof HTMLButtonElement&&box.value?.contains(document.activeElement)){document.activeElement.click();return;}else if(puzzleActive.value&&!props.puzzleSolved)return;else nextPage();}
async function focusContent(){await nextTick();const focusTarget=puzzleActive.value?box.value?.querySelector<HTMLElement>('[data-puzzle-content]'):box.value?.querySelector<HTMLElement>('button[data-story-next],button[data-story-finish]');(focusTarget||box.value?.querySelector<HTMLElement>('button'))?.focus({preventScroll:true});}
watch(puzzleActive,()=>void focusContent());
watch(()=>props.index,()=>{const atEnd=enterAtEnd;enterAtEnd=false;pages.value=[];pageIndex.value=0;paginationReady.value=false;void nextTick(()=>rebuild(atEnd?'end':'start'));},{flush:'sync'});
watch(()=>props.touch,()=>void nextTick(()=>rebuild()));
onMounted(async()=>{previous=document.activeElement;window.addEventListener('keydown',key,true);await focusContent();rebuild('start');observer=new ResizeObserver(()=>rebuild());if(readingArea.value)observer.observe(readingArea.value);if(box.value)observer.observe(box.value);});
onBeforeUnmount(()=>{observer?.disconnect();window.removeEventListener('keydown',key,true);void nextTick(()=>{const target=previous instanceof HTMLElement&&previous.isConnected&&previous!==document.body?previous:document.querySelector<HTMLElement>('.canvas-host');if(target){if(!target.hasAttribute('tabindex')&&target.classList.contains('canvas-host'))target.tabIndex=-1;target.focus({preventScroll:true});}});});
</script>
<template>
  <div class="story-overlay" :class="{'less-motion':reduced,'has-scenery':showScenery,'has-farewell':sceneEnding,'has-beat':!!line.beat,'has-mission':!!line.mission}" :data-beat-theme="line.beat?.theme">
    <div v-if="showScenery" :key="line.beat?.id||'stage'" class="story-scenery" :style="{backgroundImage:'url('+sceneImage+')'}" aria-hidden="true"></div>
    <div v-if="showScenery&&!line.beat" class="story-location" aria-hidden="true"><small>봄불 원정대</small><span>{{title}}</span></div>
    <div v-if="sceneEnding" class="story-vignette">
      <div class="farewell-scene" :class="['scene-tone-'+(line.hero??'guide'),{'scene-together':line.kind==='together'}]" :key="index" data-result="farewell-scene" aria-label="마을의 끝인사 장면">
        <div class="scene-lights"><i v-for="i in 3" :key="i"></i></div>
        <span v-for="hero in [0,1,2]" :key="hero" class="scene-friend" :class="{'scene-speaker':line.hero===hero}" :style="{backgroundImage:'url('+portraits+')',backgroundPosition:'0% '+hero*100/3+'%'}"></span>
        <span class="scene-guide" :style="{backgroundImage:'url('+portraits+')'}" role="img" aria-label="재콩의 등불 표식"></span>
        <b>{{line.kind==='together'?'다시, 함께 걷는 길':'전투를 마치고 · '+line.speaker+'의 인사'}}</b>
      </div>
    </div>
    <div class="story-stack" :class="{'has-beat':!!line.beat}">
    <StoryVignette v-if="line.beat" :key="line.beat.id" class="story-cinematic" :beat="line.beat" :portraits="portraits" :reduced="reduced"/>
    <section ref="box" class="conversation story-window" :class="{'story-puzzle':puzzleActive,'story-mission':!!line.mission}" role="dialog" aria-modal="true" aria-labelledby="conversation-title" aria-describedby="conversation-text" data-result="conversation" :data-mode="mode" :data-story-kind="line.kind||'story'" :data-story-page="pageIndex+1" :data-story-pages="pageCount" :data-pagination-ready="paginationReady" :data-puzzle-phase="mode==='puzzle'?(puzzleActive?(puzzleSolved?'solved':'choose'):'story'):undefined">
      <div class="story-speaker" :data-speaker="line.hero??'guide'">
        <div class="story-portrait-frame">
          <span class="story-speaker-image" :class="{'story-guide-image':line.hero===undefined}" role="img" :aria-label="line.speaker+(line.hero===undefined?'의 등불 표식':' 초상화')" :style="{backgroundImage:'url('+portraits+')',backgroundPosition:line.hero===undefined?'100% 100%':'0% '+line.hero*100/3+'%'}"></span>
        </div>
        <h2 id="conversation-title" class="story-nameplate">{{line.speaker}}</h2>
      </div>
      <div class="story-meta"><span>{{category}}<i aria-hidden="true"> · </i><small>{{title}}</small></span><button data-story-close aria-label="이야기 닫기" @click="emit('dismiss')">×</button></div>
      <div v-if="line.mission" class="mission-heading"><span>이번 목표</span><h3>{{line.mission.objective}}</h3><p>{{line.mission.reason}}</p></div>
      <div ref="readingArea" class="story-scroll" :tabindex="puzzleActive?-1:0" aria-label="대화 내용">
        <div v-if="line.mission" id="conversation-text" class="story-mission-copy" aria-live="polite" data-result="story-text"><p v-if="page.notice" class="mission-notice">{{page.notice}}</p><ol v-if="page.steps?.length" class="mission-steps" role="list" :start="page.steps[0].index+1" :style="{'--mission-cols':page.steps.length,'--mission-offset':page.steps[0].index}"><li v-for="step in page.steps" :key="step.index"><strong>{{step.title}}</strong><span>{{step.detail}}</span></li></ol></div>
        <p v-else id="conversation-text" class="story-line" :class="{'instruction-copy':line.kind==='mission'}" aria-live="polite" data-result="story-text">{{lineText}}</p>
      </div>
      <PromisePuzzle v-if="puzzleActive" :clues="clues" :index="puzzleIndex" :feedback="puzzleFeedback" :solved="puzzleSolved" @answer="emit('answer',$event)" @finish="emit('finish')"/>
      <div v-if="!puzzleActive" class="story-actions">
        <button data-story-back @click="previousPage" :disabled="index===0&&pageIndex===0">← 뒤로</button>
        <small>{{index+1}} / {{lines.length}}<span v-if="pageCount>1" class="story-page-part">{{line.mission?'안내':'대화'}} {{pageIndex+1}}/{{pageCount}}</span></small>
        <button v-if="hasNext" data-story-next class="primary" @click="nextPage">{{mode==='puzzle'&&index===lines.length-2&&lastPage?'신호 이어 보기':'다음'}} <span aria-hidden="true">▸</span></button>
        <button v-else-if="mode!=='puzzle'||puzzleSolved" data-story-finish class="primary" @click="emit('finish')">{{mode==='intro'?'원정 시작':mode==='resume'?'쉼터에서 계속':mode==='retry'?'다시 도전':mode==='clear'?'이야기 마침':mode==='puzzle'?'문을 지나가요':'계속하기'}} <span aria-hidden="true">▸</span></button>
      </div>
      <div class="story-utility"><small>읽고 고르는 동안 전투는 멈춰 있어요.</small><button v-if="mode==='puzzle'&&!puzzleActive" data-story-skip @click="emit('enterPuzzle')">바로 신호 이어 보기</button><button v-else-if="puzzleActive&&!puzzleSolved" data-story-back @click="previousPage">문 앞 대화 다시 듣기</button><button v-else-if="mode!=='puzzle'" data-story-skip @click="emit('finish')">{{['intro','resume','retry'].includes(mode)?'건너뛰고 시작':'이야기 건너뛰기'}}</button></div>
    </section>
    </div>
  </div>
</template>
<style scoped src="./story-dialog.css"></style>
