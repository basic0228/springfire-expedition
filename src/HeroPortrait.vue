<script setup lang="ts">
import {computed} from 'vue';
const props=defineProps<{atlas:string;hero:number}>();
// Combat state must not make Vue re-assign the large packed image to CSS.
const style=computed(()=>({backgroundImage:'url('+props.atlas+')',backgroundPosition:'0% '+props.hero*100/3+'%'}));
</script>
<template><span :style="style"></span></template>
