<script setup lang="ts">
defineProps<{touch:boolean}>();defineEmits<{done:[]}>();
</script>
<template>
 <p>{{touch?'왼손으로 이동하고 오른손으로 공격·기술을 사용해요. 가로 화면을 권장해요.':'WASD 또는 방향키로 이동해요. 전장에 초점을 두고 키보드나 마우스로 조작할 수 있어요.'}} 대화와 메뉴를 읽는 동안 적과 시간은 멈춰 있어요.</p>
 <div class="howto-grid" data-result="input-help">
  <template v-if="touch">
   <div><b>이동 스틱</b><span>왼쪽 스틱을 누르고 끌어 이동해요.<br>손을 떼면 멈춰요.</span></div>
   <div><b>공격과 조준</b><span>공격을 누르면 반복 공격해요.<br>누른 채 끌면 이동과 별개로 겨냥해요.</span></div>
   <div><b>기술과 취소</b><span>기술 버튼을 끌어 조준하고 놓아요.<br>위쪽 취소 영역에 놓으면 자원을 쓰지 않아요.</span></div>
   <div><b>회피와 교대</b><span>회피 버튼은 이동 방향으로 피해요.<br>장수 이름을 누르면 교대해요.</span></div>
   <div><b>채집과 조사</b><span>표식 곁에서 조사 버튼을 길게 눌러요.<br>새 쉼터를 켜면 체력·기술이 회복돼요.</span></div>
   <div><b>잠깐 쉬기</b><span>상단 메뉴로 멈출 수 있어요.<br>화면 회전·앱 전환 뒤에는 계속하기로 재개해요.</span></div>
  </template>
  <template v-else>
   <div><b>움직이기</b><span><kbd>W A S D</kbd> 또는 <kbd>방향키</kbd><br>움직인 방향을 바라봐요.</span></div>
   <div><b>공격과 기술</b><span><kbd>J</kbd> 공격 · <kbd>K</kbd> 기술<br>전장을 누른 채 끌면 커서 쪽을 겨냥해요.</span></div>
   <div><b>위험 피하기</b><span>이동 방향 + <kbd>Space</kbd><br>붉은 예고 바깥으로 피하세요.</span></div>
   <div><b>장수 바꾸기</b><span><kbd>1</kbd> 호담 · <kbd>2</kbd> 여울 · <kbd>3</kbd> 솔깃<br><kbd>Q</kbd> 다음 장수</span></div>
   <div><b>도움과 조사</b><span>표식 곁에서 <kbd>E</kbd> 길게<br>새 쉼터를 켜면 체력·기술이 회복돼요.</span></div>
   <div><b>잠깐 쉬기</b><span><kbd>Esc</kbd> 또는 메뉴<br>대화·메뉴를 읽는 동안 전투가 멈춰요.</span></div>
  </template>
 </div>
 <h3>채집과 작은 불</h3>
 <p>버섯을 채집해 보관하고, 다쳤을 때 {{touch?'버섯 버튼':'H 또는 버섯 버튼'}}으로 체력20을 회복해요. 가득 찼을 때는 쓰지 않아요. 적이 남긴 마른 잎을 주워 화로에 한 장씩 넣어요. 재료가 없으면 화로 곁의 작은 잎을 먼저 주울 수 있어요.</p>
 <p>죽거나 새로 시작해도 먹은 버섯은 돌아오지 않아요. 이미 채집한 버섯이나 같은 적의 잎이 다시 늘어나지 않고, 같은 불을 켤 때 재료를 또 쓰지도 않아요.</p>
 <h3>세 장수의 약속</h3><p>체력과 기술 대기시간은 교대해도 이어져요. 나무와 바위는 돌아가고, 강물은 둑과 다리로 건너세요. 추가 기술과 큰 기술은 이야기 속에서 차례로 열려요.</p>
 <details class="alternate-controls"><summary>{{touch?'키보드·마우스 조작도 보기':'터치 조작도 보기'}}</summary>
  <p v-if="touch">WASD·방향키 이동, J 공격, K 기술, Space 회피, E 조사, H 회복. 1·2·3 또는 Q로 교대해요. 추가 기술 L과 큰 기술 U는 해금 후 사용해요.</p>
  <p v-else>환경설정의 화면 조작 표시를 켜면 이동 스틱과 공격·기술 버튼을 사용할 수 있어요. 공격을 끌어 조준하고 기술을 놓아 사용해요. 왼쪽 조사 버튼은 표식 곁에서 길게 눌러요.</p>
 </details>
 <p v-if="touch">스틱의 고정형/터치 지점 기준과 화면 조작 표시는 환경설정에서 바꿀 수 있어요.</p>
 <button class="primary" data-action="help-done" @click="$emit('done')">알겠어요 · 돌아가기</button>
</template>
