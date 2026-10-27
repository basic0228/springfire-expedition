<script setup lang="ts">
import {ref,computed,onMounted,onBeforeUnmount} from 'vue';
import Phaser from 'phaser';
import {Field,ATLAS,BG} from './game/field';
import {HEROES,Expedition,type Hero} from './game/expedition';
import './style.css';
const host=ref<HTMLElement>();const scene=new Field();const state=ref<any>({...new Expedition().snapshot(),paused:true,ready:false});
const portraits=ref(ATLAS);const title=ref(true),muted=ref(true),reduced=ref(false);let game:Phaser.Game|undefined;
const phaseNames:any={approach:'01 · 성문으로 가는 길',defense:'02 · 성문 앞 등불',boss:'03 · 문지기 돌장군',purify:'마지막 매듭',ending:'봄불이 돌아왔다',failed:'잠깐 숨을 고르자'};
const hero=computed(()=>HEROES[state.value.hero as Hero]);const boss=computed(()=>state.value.enemies.find((e:any)=>e.type==='boss'));
const clock=computed(()=>Math.floor(state.value.elapsed/60)+':'+String(Math.floor(state.value.elapsed%60)).padStart(2,'0'));
const mission=computed(()=>state.value.phase==='approach'?'그을음 정화 '+(state.value.round+1)+'/3 · 남은 적 '+state.value.enemies.length:state.value.phase==='defense'?state.value.defenseStarted?'등불 수비 '+Math.ceil(60-state.value.defenseTime)+'초 · 남은 적 '+state.value.enemies.length:'등불 곁에서 E를 눌러 수비 시작':state.value.phase==='boss'?'붉은 예고를 피하고 열린 매듭을 공격해요':state.value.phase==='purify'?'성문 앞 빛나는 매듭으로 가서 E':'작은 용기를 나누면, 길은 다시 열려요');
function start(){title.value=false;scene.start();}
function switchHero(n:Hero){scene.model.switchTo(n);scene.emit();}
function setMute(){muted.value=!muted.value;scene.muted=muted.value;}
function retry(all=false){title.value=false;scene.lastUI=-1;scene.restart(all);}
onMounted(()=>{scene.onSnapshot=s=>state.value=s;scene.onReady=()=>portraits.value=scene.atlasUrl;game=new Phaser.Game({type:Phaser.AUTO,parent:host.value,width:960,height:600,scene:[scene],backgroundColor:'#f3dfb6',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},render:{antialias:true},audio:{noAudio:true},banner:false});
Object.defineProperty(window,'__SPRINGFIRE_STATE__',{configurable:true,get:()=>({...scene.model.snapshot(),paused:scene.paused,title:title.value,ready:scene.ready,muted:scene.muted,canvasCount:document.querySelectorAll('canvas').length})});});
onBeforeUnmount(()=>{game?.destroy(true);delete (window as any).__SPRINGFIRE_STATE__;});
</script>
<template>
<div class="page">
<header><div><div class="eyebrow">A LITTLE COURAGE, A LITTLE SPRING</div><h1>작은 장수들 <span>봄불 원정대</span></h1></div><div class="options"><button @click="setMute" :aria-pressed="muted">{{muted?'소리 켜기':'소리 끄기'}}</button><button @click="reduced=!reduced;scene.reduced=reduced" :aria-pressed="reduced">동작 줄이기</button><button v-if="!title&&scene.model.playing" @click="scene.pause()">{{state.paused?'계속하기':'잠깐 쉬기'}}</button></div></header>
<main>
<section class="playbook" aria-label="봄불 원정대 게임">
<div class="topline"><span>{{phaseNames[state.phase]}}</span><span>{{clock}} <small>· 첫 플레이</small></span></div>
<div class="team"><b>원정대 체력 <span>{{Math.ceil(state.hp)}} / 120</span></b><div class="meter"><i :style="{width:state.hp/120*100+'%'}"></i></div><small>{{state.shield>0?'방울막 '+Math.ceil(state.shield)+' · '+state.shieldTime.toFixed(1)+'초':'세 친구가 나누는 하나의 체력'}} · 회피 {{state.dodgeCd>0?state.dodgeCd.toFixed(1)+'초':'준비'}}</small></div>
<div class="arena" :style="{'--field':'url('+BG+')'}">
<div ref="host" class="canvas-host" aria-label="WASD로 움직이는 성문 전장"></div>
<div v-if="!title&&!['ending','failed'].includes(state.phase)" class="mission"><b>{{mission}}</b><small v-if="state.phase==='defense'">등불 {{state.lantern}} / 100 <span class="lampbar"><i :style="{width:state.lantern+'%'}"></i></span></small><small v-if="boss">돌장군 {{Math.ceil(boss.hp)}} / 500 · {{boss.mode==='open'?'매듭 열림':'갑옷 닫힘 (피해 50%)'}} <span class="lampbar bossbar"><i :style="{width:boss.hp/5+'%'}"></i></span></small></div>
<div class="toast" v-if="!title&&state.toast&&!state.paused">{{state.toast}}</div>
<div v-if="title" class="overlay"><div class="story title-card"><span class="badge">첫 번째 원정 · 성문 앞 등불</span><div class="trio"><div v-for="n in [0,1,2]" class="hero-art" :style="{backgroundImage:'url('+portraits+')',backgroundPosition:'0% '+n*100/3+'%'}"></div></div><h2>꺼진 등불에<br>작은 용기 셋을 보태요.</h2><p>봄맞이 전날, 다온들의 등불이 꺼졌어요.<br>호담·여울·솔깃은 마지막 잔불을 들고<br>그을음에 묶인 성문으로 향합니다.</p><button class="primary" @click="start" :disabled="!state.ready">{{state.ready?'전장으로 →':'그림책을 펼치는 중…'}}</button><small>PC 키보드 · 한 번에 한 장수 · 자동 저장 없음</small></div></div>
<div v-else-if="state.phase==='failed'" class="overlay"><div class="story"><span class="badge">다시 함께 가면 돼요</span><h2>{{state.failedReason}}</h2><p>이전 구간의 정화는 기억해 둘게요.<br>체력과 기술을 회복하고 {{state.checkpoint===0?'성문 접근':state.checkpoint===1?'등불 수비':'돌장군'}}부터 다시 시작해요.</p><button class="primary" @click="retry()">체크포인트에서 다시</button></div></div>
<div v-else-if="state.phase==='ending'" class="overlay ending"><div class="story"><span class="badge">용기의 본불 · 첫 번째 빛</span><h2>작은 불씨가<br>봄을 깨웠어요.</h2><p>돌장군은 방패를 내려놓고 성문을 열어 주었어요.<br>호담이 창을 낮추자, 여울이 호롱을 들고<br>솔깃은 물길로 이어지는 다음 길을 가리킵니다.</p><blockquote>“무서운 건 안 없어졌어.<br>그런데 이제 혼자 무섭지는 않아.”</blockquote><small>{{clock}} · 정화 {{state.kills}} · 교대 {{state.switches}} · 재도전 {{state.retries}}</small><button class="primary" @click="retry(true)">처음부터 다시 원정</button></div></div>
<div v-else-if="state.paused" class="overlay"><div class="story"><span class="badge">HOLD THE LITTLE LIGHT</span><h2>잠깐 숨을 골라요.</h2><p>시간과 모든 입력이 멈춰 있어요.<br>다시 돌아오면 새로운 마음으로 움직여요.</p><button class="primary" @click="scene.pause(false)">계속하기</button><button @click="retry()">현재 체크포인트 다시</button></div></div>
</div>
<div class="hero-row"><button v-for="(h,n) in HEROES" :key="h.name" :aria-pressed="state.hero===n" :disabled="title||state.paused||!scene.model.playing||state.hero===n||state.switchCd>0" @click="switchHero(n as Hero)" :class="{selected:state.hero===n}"><span class="portrait" :style="{backgroundImage:'url('+portraits+')',backgroundPosition:'0% '+n*100/3+'%'}"></span><span><small>{{n+1}} · {{h.animal}}</small><b>{{h.name}}</b><small>{{h.role}}</small></span><em>{{state.skillCd[n]>0?state.skillCd[n].toFixed(1)+'초':h.skill+' 준비'}}</em></button></div>
<div class="skill-strip"><p><b>{{hero.skill}}</b> <span>{{hero.passive}}</span></p><button @click="scene.model.skill(scene.aimPoint);scene.emit()" :disabled="title||state.paused||!scene.model.playing||state.skillCd[state.hero]>0">K · {{state.skillCd[state.hero]>0?state.skillCd[state.hero].toFixed(1)+'초':'기술 쓰기'}}</button><small>교대 {{state.switchCd>0?state.switchCd.toFixed(1)+'초':'준비'}} · 교대에는 무적이 없어요</small></div>
</section>
<aside>
<span class="eyebrow">CHAPTER ONE / DAON FIELDS</span><h2>작아서 더<br>또렷한 용기.</h2><p>세 깃발이 달라도<br>지키려는 작은 빛은 같아요.</p>
<ol class="chapters"><li :class="{current:state.phase==='approach'}"><b>성문으로 가는 길</b><small>그을음 매듭 세 곳 정화 · 표식 곁 E</small></li><li :class="{current:state.phase==='defense'}"><b>등불 하나를 지켜요</b><small>60초 수비 + 남은 적 정리 · 쉼터 1</small></li><li :class="{current:['boss','purify'].includes(state.phase)}"><b>돌장군의 매듭</b><small>예고 → 회피 → 반격 → E 정화 · 쉼터 2</small></li></ol>
<div class="controls"><h3>작은 장수 수첩</h3><p><kbd>WASD</kbd> / 방향키 <b>이동</b></p><p><kbd>J</kbd> / 클릭 <b>기본 공격</b></p><p><kbd>K</kbd> <b>장수 기술</b></p><p><kbd>Space</kbd> <b>3칸 회피</b></p><p><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> / Q <b>교대</b></p><p><kbd>E</kbd> <b>표식 · 정화 · 주먹밥</b></p><p><kbd>Esc</kbd> <b>일시정지</b></p><small>키보드 공격은 가까운 적 방향을 도와줘요. 마우스를 전장 안에서 움직이면 그 방향으로 조준해요.</small></div>
<div class="note"><b>예고를 읽으면, 틈이 보여요.</b><p>붉은 테두리·빗금은 적의 공격.<br>금빛 궤적은 내 공격.<br>교대해도 체력·회피·기술 대기시간은 그대로 이어져요.</p></div>
<small class="fine">삼국시대 유물에서 영감을 받은 창작 동화입니다. 역사 재현이 아닙니다. 첫 원정만 담은 로컬 프로토타입 · 외부 수집 없음.</small>
</aside>
</main><footer>SPRINGFIRE EXPEDITION <span>함께라서 용감하다 · 첫 플레이 v0.1</span></footer>
</div>
</template>
