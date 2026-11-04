<script setup lang="ts">
defineProps<{money:number;notice?:{amount:number,serial:number,time:number};reduced?:boolean}>();
</script>
<template>
 <div class="wallet" :class="{'wallet-reduced':reduced}" data-result="wallet" title="소지금 · 코인과 돈주머니 가까이 가면 주워요">
  <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#eac76a" stroke="#9b7335" stroke-width="2"/><circle cx="10" cy="10" r="4.5" fill="none" stroke="#fff0b5"/><path d="M10 7v6" stroke="#8b612e" stroke-width="1.5"/></svg>
  <span class="wallet-label">소지금</span><span class="wallet-value" role="status" aria-live="polite" aria-atomic="true"><span class="sr-only">소지금 </span>{{money.toLocaleString('ko-KR')}}<span class="sr-only">냥</span></span>
  <span v-if="notice&&notice.time>0" :key="notice.serial" class="wallet-gain" aria-hidden="true">+{{notice.amount}}</span>
 </div>
</template>
<style scoped>
.wallet{position:relative;display:flex;align-items:center;justify-content:center;gap:4px;min-width:0;line-height:18px;white-space:nowrap;color:#ffe5a0;font-size:11px;font-variant-numeric:tabular-nums}
.wallet svg{width:16px;height:16px;flex-shrink:0}.wallet-value{font-weight:700}.wallet-label{font-size:10px;color:#e0d5b6}
.wallet-gain{position:absolute;right:0;bottom:100%;padding:1px 5px;border-radius:6px;background:#19382ef0;font-size:12px;font-weight:700;animation:wallet-rise 1.2s ease-out both;pointer-events:none}
@keyframes wallet-rise{from{transform:translateY(4px);opacity:1}to{transform:translateY(-8px);opacity:0}}
.wallet-reduced .wallet-gain{animation:none}@media(prefers-reduced-motion:reduce){.wallet-gain{animation:none}}
</style>
