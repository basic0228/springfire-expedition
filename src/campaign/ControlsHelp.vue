<script setup lang="ts">
defineProps<{touch:boolean}>();defineEmits<{done:[]}>();
</script>
<template>
 <p class="help-intro"><strong>{{touch?'왼손은 이동 · 오른손은 공격과 조사':'WASD로 이동 · J로 공격'}}</strong>{{touch?'공격을 끌어 따로 겨냥할 수 있어요. 가로 화면을 권장해요.':'방향키와 마우스도 사용할 수 있어요. 전장에 초점을 두고 조작해요.'}} <b>대화·메뉴를 읽을 때 전투는 멈춰요.</b></p>
 <div class="howto-grid" data-result="input-help">
  <template v-if="touch">
   <div><b>이동 스틱</b><span>왼쪽 스틱을 <strong>누르고 끌어 이동</strong>해요.<br>손을 떼면 멈춰요.</span></div>
   <div><b>공격과 조준</b><span>공격을 누르면 <strong>반복 공격</strong>해요.<br><strong>누른 채 끌면 조준</strong>할 수 있어요.</span></div>
   <div><b>기술과 취소</b><span>기술 버튼을 <strong>끌어 조준하고 놓아요.</strong><br>위쪽 취소 영역에 놓으면 자원을 쓰지 않아요.</span></div>
   <div><b>회피와 교대</b><span><strong>이동 방향으로 회피</strong>해요.<br>왼쪽 장수 이름을 누르면 교대해요.</span></div>
   <div><b>채집과 조사</b><span>표식 곁에서 <strong>오른쪽 조사 버튼을 길게</strong> 눌러요.<br>새 쉼터를 켜면 체력·기술이 회복돼요.</span></div>
   <div><b>잠깐 쉬기</b><span>상단 메뉴로 멈출 수 있어요.<br>화면 회전·앱 전환 뒤에는 계속하기로 재개해요.</span></div>
  </template>
  <template v-else>
   <div><b>움직이기</b><span><kbd>W A S D</kbd> 또는 <kbd>방향키</kbd><br>움직인 방향을 바라봐요.</span></div>
   <div><b>공격과 기술</b><span><kbd>J</kbd> 공격 · <kbd>K</kbd> 기술<br>전장을 누른 채 끌면 커서 쪽을 겨냥해요.</span></div>
   <div><b>위험 피하기</b><span>이동 방향 + <kbd>Space</kbd><br><strong>붉은 예고 바깥으로</strong> 피하세요.</span></div>
   <div><b>장수 바꾸기</b><span><kbd>Q</kbd> 다음 장수<br><kbd>Shift + Q</kbd> 이전 장수</span></div>
   <div><b>도움과 조사</b><span>표식 곁에서 <strong><kbd>E</kbd> 길게</strong><br>새 쉼터를 켜면 체력·기술이 회복돼요.</span></div>
   <div><b>잠깐 쉬기</b><span><kbd>Esc</kbd> 또는 메뉴<br>대화·메뉴를 읽는 동안 전투가 멈춰요.</span></div>
  </template>
 </div>
 <h3>아이템 · 회복과 작은 불</h3>
 <ul class="help-items" role="list"><li><b><kbd v-if="!touch">1</kbd> 버섯</b><span><strong>한 번 눌러 체력20 회복.</strong> 채집해 보관했다가 다쳤을 때 사용해요. 체력이 가득하면 쓰지 않아요.</span></li><li><b><kbd v-if="!touch">2</kbd> 나뭇가지</b><span><strong>화로 곁에서 길게 누르기.</strong> 불을 밝히는 연료예요.</span></li><li><b><kbd v-if="!touch">3</kbd> 마른 잎</b><span><strong>나뭇가지처럼 연료로 사용.</strong> 재료가 없으면 화로 곁의 작은 잎을 먼저 주울 수 있어요.</span></li></ul>
 <p class="help-note"><strong>연료는 길게 누르기를 마치면 한 개 사용해요.</strong> 손을 떼거나 피격되면 취소돼요. 먹은 버섯은 재도전해도 돌아오지 않고 같은 적의 연료·돈도 중복 지급되지 않아요.</p>
 <h3>코인과 돈주머니</h3><p>적을 정화하면 무작위로 나와요. <strong>가까이 가면 자동으로 줍고</strong> 상단 소지금에 쌓여요.</p>
 <h3>세 장수의 약속</h3><p>체력과 기술 대기시간은 교대해도 이어져요. 나무와 바위는 돌아가고, 강물은 둑과 다리로 건너세요. 추가 기술과 큰 기술은 이야기 속에서 차례로 열려요.</p>
 <details class="alternate-controls"><summary>{{touch?'키보드·마우스 조작도 보기':'터치 조작도 보기'}}</summary>
  <p v-if="touch">WASD·방향키 이동, J 공격, K 기술, Space 회피, E 조사, 1번 키로 버섯 사용, 화로 곁에서 2번 나뭇가지 또는 3번 마른 잎을 길게 눌러 연료 사용. Q는 다음 장수, Shift+Q는 이전 장수예요. 추가 기술 L과 큰 기술 U는 해금 후 사용해요.</p>
  <p v-else>환경설정의 화면 조작 표시를 켜면 이동 스틱과 공격·기술 버튼을 사용할 수 있어요. 공격을 끌어 조준하고 기술을 놓아 사용해요. 오른쪽 조사 버튼은 표식 곁에서 길게 눌러요. 왼쪽에서 장수 교대와 아이템을 사용할 수 있어요.</p>
 </details>
 <p v-if="touch">스틱의 고정형/터치 지점 기준과 화면 조작 표시는 환경설정에서 바꿀 수 있어요.</p>
 <button class="primary" data-action="help-done" @click="$emit('done')">알겠어요 · 돌아가기</button>
</template>
