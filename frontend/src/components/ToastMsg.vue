<script setup>
import { toastState } from '@/store.js';
</script>

<template>
  <div class="toast" :class="{ show: toastState.show }" role="status">{{ toastState.msg }}</div>
</template>
