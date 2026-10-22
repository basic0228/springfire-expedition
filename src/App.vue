<script setup lang="ts">
import { ref, reactive, onMounted, onBeforeUnmount, computed, nextTick } from 'vue';
import Phaser from 'phaser';
import { Arena, type Snapshot } from './game/scene';
import { Combat } from './game/combat';
import {FocusGuard} from './game/focus-guard';
import {assetUrl,type AssetId} from './game/asset-manifest';
import {PresentationFlow} from './ui/presentation-flow';
import KeyVisual from './ui/KeyVisual.vue';
import {viewCues} from './ui/view-cues';
import {fitFrame} from './ui/frame-fit';
const host=ref<HTMLElement>();const screen=ref<'title'|'guide'|'intro'|'game'>('title');
const presentation=reactive(new PresentationFlow());const keyArtFailed=ref(false);
const initial=new Combat();const state=ref<Snapshot>({...initial.snapshot(),view:viewCues(initial)});const paused=ref(false);const muted=ref(false);
const frameSlot=ref<HTMLElement>(),panel=ref<HTMLElement>(),arenaFrame=ref<HTMLElement>();const frameWidth=ref<number>();
let fitObserver:ResizeObserver|undefined,fitRequest=0,disposed=false;
function scheduleFit(){if(disposed||fitRequest)return;fitRequest=requestAnimationFrame(()=>{fitRequest=0;const slot=frameSlot.value,p=panel.value,a=arenaFrame.value;if(!slot||!p||!a)return;const next=fitFrame(slot.clientWidth,window.innerHeight,p.getBoundingClientRect().top,p.offsetHeight-a.offsetHeight).width;if(frameWidth.value!==next){frameWidth.value=next;void nextTick(()=>{if(!disposed)game?.scale.refresh();});}});}
const graphicsOnly=ref(false);
const engineReady=ref(false);
const failedHudAssets=ref<Partial<Record<AssetId,boolean>>>({});
function hudAsset(id:AssetId){return graphicsOnly.value||failedHudAssets.value[id]?undefined:assetUrl(id);}
function hudFailed(id:AssetId){failedHudAssets.value[id]=true;}
let game:Phaser.Game|undefined;let arena:Arena|undefined;let presentationFrame=0,lastPresentationTime=0;
const clock=computed(()=>{const t=Math.floor(state.value.elapsed);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');});
const result=computed(()=>state.value.phase==='victory'||state.value.phase==='defeat');
const bondReady=computed(()=>state.value.view.skill.ready);
const uiPaused=computed(()=>screen.value==='intro'?presentation.introPaused:paused.value);
function enterCombat(){screen.value='game';arena?.start();}
function start(){
  if(!arena||!engineReady.value)return;
  arena.soundFx.unlock();const action=presentation.requestStart();
  if(action==='intro'){screen.value='intro';arena.clearInput();lastPresentationTime=performance.now();}
  else if(action==='combat')enterCombat();
}
function skipIntro(){if(presentation.skipIntro(!document.hidden))enterCombat();}
function presentationTick(time:number){
  const delta=lastPresentationTime?Math.max(0,(time-lastPresentationTime)/1000):0;lastPresentationTime=time;
  if(presentation.tick(delta))enterCombat();
  presentationFrame=requestAnimationFrame(presentationTick);
}
function introKey(event:KeyboardEvent){
  if(screen.value!=='intro'||event.repeat)return;
  if(event.code==='Enter'||event.code==='Escape'){
    event.preventDefault();event.stopImmediatePropagation();
    if(event.code==='Enter')skipIntro();else pause();
  }
}
function mute(){muted.value=!muted.value;if(arena){arena.soundFx.muted=muted.value;arena.soundFx.unlock();}}
function pause(){if(screen.value==='intro'){presentation.toggleIntroPause();lastPresentationTime=performance.now();arena?.clearInput();}else{presentation.cutinRemaining=0;presentation.cheerRemaining=0;arena?.pause();}}
function toggleSkin(){graphicsOnly.value=!graphicsOnly.value;if(arena){arena.graphicsOnly=graphicsOnly.value;if(arena.presenter)arena.presenter.forceGraphics=graphicsOnly.value;}}
onMounted(()=>{
  arena=new Arena();arena.onSnapshot=(s,p)=>{state.value=s;paused.value=p;engineReady.value=!!arena?.presenter;presentation.observe(s,p);};
  arena.onSuspend=()=>{presentation.suspend();lastPresentationTime=0;};
  game=new Phaser.Game({type:Phaser.AUTO,parent:host.value,width:960,height:580,backgroundColor:'#151b31',scene:[arena],scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true},audio:{noAudio:true},banner:false});
  // Read-only diagnostics for reproducible local QA. No skip, damage or god mode.
  Object.defineProperty(window,'__DEMO_STATE__',{configurable:true,get:()=>arena?{...arena.model.snapshot(),view:viewCues(arena.model,arena.attackFeedback.read(arena.model)),attackCue:arena.attackFeedback.read(arena.model),paused:arena.paused,x:arena.model.x,y:arena.model.y,invulnerable:arena.model.invulnerable,dodging:arena.model.dodging,pattern:arena.model.pattern,enemies:arena.model.enemies.map(e=>({...e})),hazards:arena.model.hazards.map(h=>({...h})),canvasCount:document.querySelectorAll('canvas').length,presentation:arena.presenter?.diagnostics(),activeFocusGuards:FocusGuard.active,liveScenes:Arena.liveScenes,lastSuspendReason:arena.lastSuspendReason,hookPresentation:{screen:screen.value,mode:presentation.mode,introPlayed:presentation.introPlayed,introElapsed:presentation.introElapsed,cutinRemaining:presentation.cutinRemaining,firstSkillSeen:presentation.firstSkillSeen,cheerRemaining:presentation.cheerRemaining,firstKillSeen:presentation.firstKillSeen,keyArtFailed:keyArtFailed.value},blockedInputCodes:arena.releaseGate.blockedCodes}:null});
  window.addEventListener('keydown',introKey,true);presentationFrame=requestAnimationFrame(presentationTick);
  fitObserver=new ResizeObserver(scheduleFit);if(frameSlot.value)fitObserver.observe(frameSlot.value);if(panel.value)fitObserver.observe(panel.value);window.addEventListener('resize',scheduleFit);scheduleFit();
});
onBeforeUnmount(()=>{disposed=true;fitObserver?.disconnect();cancelAnimationFrame(fitRequest);window.removeEventListener('resize',scheduleFit);cancelAnimationFrame(presentationFrame);window.removeEventListener('keydown',introKey,true);presentation.dispose();if(arena){arena.onSnapshot=()=>{};arena.onSuspend=()=>{};}game?.destroy(true);delete (window as unknown as Record<string,unknown>).__DEMO_STATE__;});
</script>
<template>
<main class="shell">
  <header class="mast"><div><p class="eyebrow">MAGICAL ACTION · INTERNAL PROTOTYPE</p><h1>작은 결계의 마지막 대치</h1></div><div class="header-actions"><button @click="toggleSkin" :aria-pressed="graphicsOnly">{{graphicsOnly?'표현: 기본 도형':'표현: 임시 스킨'}}</button><button @click="mute" :aria-pressed="muted">{{ muted?'소리 켜기':'소리 끄기' }}</button><button v-if="screen==='intro'||screen==='game'&&!result" @click="pause">{{ uiPaused?'계속하기':'일시정지' }}</button><a href="/docs/proposal-draft.html" target="_blank">기획보고 ↗</a></div></header>
  <div class="layout">
  <div ref="frameSlot" class="play-frame-slot"><section ref="panel" class="play-panel" :style="frameWidth?{width:frameWidth+'px'}:undefined" aria-label="마지카루 전투 데모">
    <div class="hud" v-if="screen==='game'"><div><span class="hud-label">치이카와 · 임시 표현</span><strong class="hearts" :aria-label="'체력 '+state.hp+' / 6'"><template v-if="hudAsset('icon-heart')"><img v-for="heart in state.hp" :key="heart" :src="hudAsset('icon-heart')" @error="hudFailed('icon-heart')" class="heart-icon" alt=""></template><template v-else>{{ '♥'.repeat(state.hp) }}</template><span>{{ '♡'.repeat(6-state.hp) }}</span></strong></div><div class="stage"><span class="hud-label">{{ result?'토벌 결과':state.phase==='boss'?'최종 대치':'잔상 토벌' }}</span><strong>{{ state.phase==='boss'?'BOSS':state.kills+' / 12' }}</strong></div><div class="time"><span class="hud-label">RUN {{ state.runId }}</span><strong>{{ clock }}</strong></div></div>
    <div class="bossbar" v-if="screen==='game'&&state.phase==='boss'"><span>결계의 잔향 · 창작 임시 보스</span><div><i :style="{width:Math.max(0,state.bossHp/state.bossMax*100)+'%'}"></i></div></div>
    <div ref="arenaFrame" class="arena-wrap"><div ref="host" class="canvas-host"></div>
      <div v-if="screen==='title'" class="overlay"><div class="dialog title-dialog keyart-dialog"><KeyVisual variant="title" :fallback="keyArtFailed" @failed="keyArtFailed=true"/><div class="menu-copy"><span class="chip">ONE ARENA / THREE LIGHTS</span><h2>리본 아래,<br>떨리는 용기.</h2><p>다가오는 예고를 피하고<br>스틱을 들어 함께 맞서세요.</p><button class="primary" :disabled="!engineReady" @click="screen='guide'">{{engineReady?'결계에 들어가기 →':'표현 준비 중…'}}</button><small>PC 키보드 · 목표 3–5분 · 시작 후 소리 재생</small></div></div></div>
      <div v-else-if="screen==='guide'" class="overlay"><div class="dialog guide-dialog"><span class="chip">HOW TO PLAY</span><h2>피할 때, 맞설 때.</h2><div class="instructions"><p><kbd>WASD</kbd> / <kbd>↑←↓→</kbd><b>이동</b></p><p><kbd>J</kbd> / 클릭 유지<b>스틱 공격</b><small>가까운 적을 자동으로 향합니다.</small></p><p><kbd>Space</kbd><b>짧은 무적 회피</b><small>방향 입력이 없으면 바라보는 쪽으로.</small></p><p><kbd>K</kbd><b>유대 마법</b><small>게이지 100 · 넓은 타격 + 체력 최대 1 회복</small></p></div><p class="tip">붉은 예고 → 주황 사선은 공격 진행 중.<br>노란 마름모는 스틱 피해 증가 · 위험 영역은 계속 피하세요.</p><button class="primary" @click="start">준비됐어요 · 출격</button></div></div>
      <div v-else-if="screen==='intro'" class="overlay intro-overlay" :class="{'intro-paused':presentation.introPaused}" data-intro>
        <div class="dialog intro-dialog"><span class="chip">THREE LIGHTS / READY</span><h2>{{presentation.introPaused?'잠깐 숨 고르기':'함께, 준비 완료.'}}</h2>
          <div class="intro-trio" aria-hidden="true"><span class="intro-ribbon"></span><img :src="assetUrl('support-hachiware')" alt=""><img :src="assetUrl('player-idle')" alt=""><img :src="assetUrl('support-usagi')" alt=""><span class="intro-star">✦</span></div>
          <p>{{presentation.introPaused?'화면을 벗어나 연출을 멈췄어요. 준비되면 계속하거나 건너뛰세요.':'세 빛이 반짝이면, 결계 안으로.'}}</p><small>기존 SVG 단일 포즈 · 최대 2초의 임시 변신 연출</small>
          <div class="intro-actions"><button v-if="presentation.introPaused" @click="pause">연출 계속하기</button><button class="primary" @click="skipIntro">건너뛰고 시작 · Enter</button></div>
        </div>
      </div>
      <div v-else-if="result" class="overlay result-overlay"><div class="dialog" :class="{'keyart-dialog':state.phase==='victory'}" role="status"><KeyVisual v-if="state.phase==='victory'" variant="victory" :fallback="keyArtFailed" @failed="keyArtFailed=true"/><div class="menu-copy"><span class="chip">{{state.phase==='victory'?'TOGETHER, WE DID IT':'TAKE A BREATH'}}</span><h2>{{state.phase==='victory'?'함께, 토벌 성공!':'잠깐 쉬어도 괜찮아.'}}</h2><p>{{state.phase==='victory'?'세 빛이 결계의 잔향을 잠재웠습니다.':'예고 바깥으로 피한 다음 다시 맞서봐요.'}}</p><div class="stats"><div><small>플레이 시간</small><strong>{{clock}}</strong></div><div><small>피격 / 회피</small><strong>{{state.hits}} / {{state.dodges}}</strong></div><div><small>유대 사용</small><strong>{{state.skills}}</strong></div></div><button class="primary" @click="start">다시 도전하기 ↻</button><button class="text-button" @click="screen='guide'">조작 다시 보기</button></div></div></div>
      <div v-else-if="paused" class="overlay"><div class="dialog"><span class="chip">PAUSED</span><h2>잠시 숨 고르기</h2><p>화면을 벗어나면 전투와 입력을 멈춥니다.<br>준비되면 계속하세요.</p><button class="primary" @click="pause">계속하기</button></div></div>
    </div>
    <div class="bottom-hud" v-if="screen==='game'"><div class="support-slot" :class="{'is-active':presentation.cutinVisible||presentation.cheerVisible}" :data-cutin="presentation.cutinVisible?'active':'idle'" :data-first-clear="presentation.cheerVisible?'active':'idle'" aria-live="polite">
      <template v-if="presentation.cutinVisible||presentation.cheerVisible"><div class="support-portraits"><img v-if="hudAsset('support-hachiware')" :src="hudAsset('support-hachiware')" alt="하치와레" @error="hudFailed('support-hachiware')"><span v-else>✦</span><img v-if="hudAsset('support-usagi')" :src="hudAsset('support-usagi')" alt="우사기" @error="hudFailed('support-usagi')"><span v-else>✧</span></div><b>{{presentation.cutinVisible?'함께!':'첫 토벌, 해냈어!'}}</b></template><span v-else class="support-idle">두 친구의 응원</span>
      </div><div class="bond"><div><b><img v-if="hudAsset('icon-bond')" :src="hudAsset('icon-bond')" @error="hudFailed('icon-bond')" class="bond-icon" alt="">유대</b><span>{{Math.floor(state.bond)}} / 100</span></div><div class="meter"><i :style="{width:state.bond+'%'}"></i></div><p class="essential-keys"><b>WASD / 방향키</b> 이동 · <b>J</b> 스틱 · <b>Esc</b> 정지</p></div><div class="cooldowns"><span :class="{ready:state.dodgeCd<=0}"><kbd>Space</kbd> {{state.dodgeCd>0?(Math.ceil(state.dodgeCd*10)/10).toFixed(1)+'초':'회피 준비'}}</span><div class="skill-state" :class="{ready:bondReady}" :data-k-state="state.view.skill.state"><b><kbd>K</kbd> {{bondReady?'유대 사용 가능':'유대 마법'}}</b><span>{{state.view.skill.resource}} · {{state.view.skill.reuse}}</span><small>필요 100 · 재사용 12초</small></div></div></div>
  </section></div>
  <aside><span class="eyebrow">BATTLE NOTES</span><h2>예고를 읽고<br>빈틈을 잡아요.</h2><ol class="loop"><li><span>01</span><div><b>보고, 피하기</b><p>붉은 원과 십자 띠 바깥으로.<br>Space 회피 중에는 짧은 무적.</p></div></li><li><span>02</span><div><b>가까이, 반격</b><p>J를 누르면 스틱 공격.<br>노란 마름모는 스틱 피해 증가.<br>주황 사선 안은 공격 진행 중.</p></div></li><li><span>03</span><div><b>함께, 토벌</b><p>유대를 채워 K.<br>동료 두 빛이 타격과 회복을 지원.</p></div></li></ol><div class="status-note" aria-live="polite">{{ screen==='game'?state.view.message:'첫 토벌에서 회피와 공격을 익혀보세요.' }}</div><p class="controls"><kbd>Esc</kbd> 일시정지<br><kbd>J</kbd> 누름 유지 가능<br>스틱 사거리 110 · 근접 공략</p><div class="internal"><strong>내부 제안·검토용</strong><p>콜라보는 작업 가정입니다.<br>공식 계약·IP 승인을 뜻하지 않습니다.<br>캐릭터는 도형으로 만든 임시 표현,<br>능력·적은 게임용 창작 제안입니다.</p></div></aside>
  </div><footer><span>Vue 3 · TypeScript · Phaser 3.90.0</span><span>공식 이미지·MV·음원 재사용 없음 · 로컬 시연</span></footer>
</main>
</template>

