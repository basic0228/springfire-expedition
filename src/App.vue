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
  game=new Phaser.Game({type:Phaser.AUTO,parent:host.value,width:960,height:580,backgroundColor:'#29323B',scene:[arena],scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true},audio:{noAudio:true},banner:false});
  // Read-only diagnostics for reproducible local QA. No skip, damage or god mode.
  Object.defineProperty(window,'__DEMO_STATE__',{configurable:true,get:()=>arena?{...arena.model.snapshot(),view:viewCues(arena.model,arena.attackFeedback.read(arena.model)),attackCue:arena.attackFeedback.read(arena.model),paused:arena.paused,x:arena.model.x,y:arena.model.y,invulnerable:arena.model.invulnerable,dodging:arena.model.dodging,pattern:arena.model.pattern,enemies:arena.model.enemies.map(e=>({...e})),hazards:arena.model.hazards.map(h=>({...h})),canvasCount:document.querySelectorAll('canvas').length,presentation:arena.presenter?.diagnostics(),activeFocusGuards:FocusGuard.active,liveScenes:Arena.liveScenes,lastSuspendReason:arena.lastSuspendReason,hookPresentation:{screen:screen.value,mode:presentation.mode,introPlayed:presentation.introPlayed,introElapsed:presentation.introElapsed,cutinRemaining:presentation.cutinRemaining,firstSkillSeen:presentation.firstSkillSeen,cheerRemaining:presentation.cheerRemaining,firstKillSeen:presentation.firstKillSeen,keyArtFailed:keyArtFailed.value},blockedInputCodes:arena.releaseGate.blockedCodes}:null});
  window.addEventListener('keydown',introKey,true);presentationFrame=requestAnimationFrame(presentationTick);
  fitObserver=new ResizeObserver(scheduleFit);if(frameSlot.value)fitObserver.observe(frameSlot.value);if(panel.value)fitObserver.observe(panel.value);window.addEventListener('resize',scheduleFit);scheduleFit();
});
onBeforeUnmount(()=>{disposed=true;fitObserver?.disconnect();cancelAnimationFrame(fitRequest);window.removeEventListener('resize',scheduleFit);cancelAnimationFrame(presentationFrame);window.removeEventListener('keydown',introKey,true);presentation.dispose();if(arena){arena.onSnapshot=()=>{};arena.onSuspend=()=>{};}game?.destroy(true);delete (window as unknown as Record<string,unknown>).__DEMO_STATE__;});
</script>
<template>
<main class="shell">
<header class="mast"><div><p class="eyebrow">IRON OATH / ORIGINAL ACTION PROTOTYPE</p><h1>철령의 맹세</h1></div><div class="header-actions"><button @click="toggleSkin" :aria-pressed="graphicsOnly">{{graphicsOnly?'표현: 대체 도형':'표현: 철갑 전위대'}}</button><button @click="mute" :aria-pressed="muted">{{muted?'소리 켜기':'소리 끄기'}}</button><button v-if="screen==='intro'||screen==='game'&&!result" @click="pause">{{uiPaused?'계속하기':'일시정지'}}</button></div></header>
<div class="layout"><div ref="frameSlot" class="play-frame-slot"><section ref="panel" class="play-panel" :style="frameWidth?{width:frameWidth+'px'}:undefined" aria-label="철령의 맹세 전투 데모">
<div class="hud" v-if="screen==='game'"><div><span class="hud-label">전위대장 / 체력</span><strong class="hearts" :aria-label="'체력 '+state.hp+' / 6'"><template v-if="hudAsset('icon-guard')"><img v-for="heart in state.hp" :key="heart" :src="hudAsset('icon-guard')" @error="hudFailed('icon-guard')" class="heart-icon" alt=""></template><template v-else>{{'◆'.repeat(state.hp)}}</template><span>{{'◇'.repeat(6-state.hp)}}</span></strong></div><div class="stage"><span class="hud-label">{{result?'전투 결과':state.phase==='boss'?'철갑 장군':'선봉대 격퇴'}}</span><strong>{{state.phase==='boss'?'COMMANDER':state.kills+' / 12'}}</strong></div><div class="time"><span class="hud-label">출격 {{state.runId}}</span><strong>{{clock}}</strong></div></div>
<div class="bossbar" v-if="screen==='game'&&state.phase==='boss'"><span>철갑 장군</span><div><i :style="{width:Math.max(0,state.bossHp/state.bossMax*100)+'%'}"></i></div></div>
<div ref="arenaFrame" class="arena-wrap"><div ref="host" class="canvas-host"></div>
<div v-if="screen==='title'" class="overlay"><div class="dialog title-dialog keyart-dialog"><KeyVisual variant="title" :fallback="keyArtFailed" @failed="keyArtFailed=true"/><div class="menu-copy"><span class="chip">TWILIGHT GATE / VANGUARD</span><h2>철령의 맹세</h2><p>황혼이 내린 성문 앞.<br>전위대장과 두 동료가 철갑 장군에 맞선다.</p><button class="primary" :disabled="!engineReady" @click="screen='guide'">{{engineReady?'전장으로 →':'전열 준비 중…'}}</button><small>PC 키보드 · 한 전장 · 성문은 배경입니다</small></div></div></div>
<div v-else-if="screen==='guide'" class="overlay"><div class="dialog guide-dialog"><span class="chip">FIELD ORDERS</span><h2>예고를 피하고, 창끝으로 반격.</h2><div class="instructions"><p><kbd>WASD</kbd> / <kbd>↑←↓→</kbd><b>이동</b></p><p><kbd>J</kbd> / 클릭 유지<b>기력 베기</b><small>근접 사거리 110 · 가까운 적 자동 조준</small></p><p><kbd>Space</kbd><b>짧은 무적 회피</b><small>방향이 없으면 바라보는 쪽으로</small></p><p><kbd>K</kbd><b>군기 집결</b><small>전의 100 · 전장 타격 + 체력 최대 1 회복</small></p></div><p class="tip">붉은 예고를 벗어나세요. 주황 사선은 공격 진행 중.<br>금빛 마름모는 적장의 반격 빈틈입니다.</p><button class="primary" @click="start">출격 준비 · 시작</button></div></div>
<div v-else-if="screen==='intro'" class="overlay intro-overlay" :class="{'intro-paused':presentation.introPaused}" data-intro><div class="dialog intro-dialog"><span class="chip">FORM THE LINE</span><h2>{{presentation.introPaused?'전열 대기':'전열을 갖춰라'}}</h2><div class="intro-trio" aria-hidden="true"><span class="intro-banner"></span><img :src="assetUrl('support-archer')" alt=""><img :src="assetUrl('player-idle')" alt=""><img :src="assetUrl('support-standard')" alt=""></div><p>{{presentation.introPaused?'준비되면 계속하거나 건너뛰세요.':'척후궁수와 군기수가 출격을 지원합니다.'}}</p><small>최대 2초의 출격 연출 · 새 능력을 부여하지 않습니다</small><div class="intro-actions"><button v-if="presentation.introPaused" @click="pause">연출 계속하기</button><button class="primary" @click="skipIntro">건너뛰고 시작 · Enter</button></div></div></div>
<div v-else-if="result" class="overlay result-overlay"><div class="dialog" :class="{'keyart-dialog':state.phase==='victory'}" role="status"><KeyVisual v-if="state.phase==='victory'" variant="victory" :fallback="keyArtFailed" @failed="keyArtFailed=true"/><div class="menu-copy"><span class="chip">{{state.phase==='victory'?'OATH KEPT':'REGROUP'}}</span><h2>{{state.phase==='victory'?'맹세를 지켰다':'전열이 무너졌다'}}</h2><p>{{state.phase==='victory'?'철갑 장군을 격퇴했습니다.':'예고 바깥으로 회피한 뒤 가까이서 반격하세요.'}}</p><div class="stats"><div><small>전투 시간</small><strong>{{clock}}</strong></div><div><small>피격 / 회피</small><strong>{{state.hits}} / {{state.dodges}}</strong></div><div><small>군기 집결</small><strong>{{state.skills}}</strong></div></div><button class="primary" @click="start">다시 도전</button><button class="text-button" @click="screen='guide'">조작 다시 보기</button></div></div></div>
<div v-else-if="paused" class="overlay"><div class="dialog"><span class="chip">HOLD POSITION</span><h2>전열 대기</h2><p>화면을 벗어나면 전투와 입력을 멈춥니다.</p><button class="primary" @click="pause">계속하기</button></div></div>
</div><div class="bottom-hud" v-if="screen==='game'"><div class="support-slot" :class="{'is-active':presentation.cutinVisible||presentation.cheerVisible}" :data-cutin="presentation.cutinVisible?'active':'idle'" :data-first-clear="presentation.cheerVisible?'active':'idle'" aria-live="polite"><template v-if="presentation.cutinVisible||presentation.cheerVisible"><div class="support-portraits"><img v-if="hudAsset('support-archer')" :src="hudAsset('support-archer')" alt="척후궁수" @error="hudFailed('support-archer')"><span v-else>궁수</span><img v-if="hudAsset('support-standard')" :src="hudAsset('support-standard')" alt="군기수" @error="hudFailed('support-standard')"><span v-else>군기수</span></div><b>{{presentation.cutinVisible?'군기 집결':'첫 격퇴, 전열 유지'}}</b></template><span v-else class="support-idle">척후궁수 · 군기수</span></div><div class="bond"><div><b><img v-if="hudAsset('icon-standard')" :src="hudAsset('icon-standard')" @error="hudFailed('icon-standard')" class="bond-icon" alt="">전의</b><span>{{Math.floor(state.bond)}} / 100</span></div><div class="meter"><i :style="{width:state.bond+'%'}"></i></div><p class="essential-keys"><b>WASD</b> 이동 · <b>J</b> 기력 베기 · <b>Esc</b> 정지</p></div><div class="cooldowns"><span :class="{ready:state.dodgeCd<=0}"><kbd>Space</kbd> {{state.dodgeCd>0?(Math.ceil(state.dodgeCd*10)/10).toFixed(1)+'초':'회피 준비'}}</span><div class="skill-state" :class="{ready:bondReady}" :data-k-state="state.view.skill.state"><b><kbd>K</kbd> {{bondReady?'군기 집결 가능':'군기 집결'}}</b><span>{{state.view.skill.resource}} · {{state.view.skill.reuse}}</span><small>필요 100 · 재사용 12초</small></div></div></div>
</section></div><aside><span class="eyebrow">VANGUARD DOCTRINE</span><h2>움직여 피하고,<br>빈틈에 반격한다.</h2><ol class="loop"><li><span>01</span><div><b>예고 이탈</b><p>원과 십자 띠 밖으로 이동.<br>Space는 짧은 무적 회피입니다.</p></div></li><li><span>02</span><div><b>창끝 반격</b><p>J / 클릭으로 근접 기력 베기.<br>금빛 표식에서 적장 피해 증가.</p></div></li><li><span>03</span><div><b>전열 집결</b><p>전의 100과 재사용 준비 후 K.<br>화살·군기·북소리는 기존 지원 타격의 표현입니다.</p></div></li></ol><div class="status-note" aria-live="polite">{{screen==='game'?state.view.message:'첫 격퇴에서 회피와 반격을 익히세요.'}}</div><p class="controls">기본 사거리 110 · 가장 가까운 적 조준<br>장식과 성문에는 별도 판정이 없습니다.</p><div class="internal"><strong>가상 북방 왕국 / 내부 시연</strong><p>역사 인물이나 실재 국가를 재현하지 않습니다.<br>코드로 만든 오리지널 임시 아트입니다.<br>역사 고증·인간 조작감 검수는 미완료입니다.</p></div></aside></div><footer><span>IRON OATH DEMO · Vue / Phaser</span><span>오리지널 코드 아트 · 외부 수집 없음 · 로컬 전용</span></footer>
</main>
</template>
