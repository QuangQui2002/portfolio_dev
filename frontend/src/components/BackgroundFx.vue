<script setup>
/* Nền: mạng hạt, lưới, quầng sáng theo chuột, thanh tiến độ cuộn */
import { ref, computed, onMounted } from 'vue';
import { particleNetwork, cursorGlow, spotlight } from '@/lib/effects.js';
import { useScrollY } from '@/composables/useScrollY.js';

const canvas = ref(null);
const glow = ref(null);
const scrollY = useScrollY();

const progress = computed(() => {
  void scrollY.value;
  const max = document.documentElement.scrollHeight - innerHeight;
  return max > 0 ? scrollY.value / max : 0;
});

onMounted(() => {
  particleNetwork(canvas.value);
  cursorGlow(glow.value);
  spotlight();
});
</script>

<template>
  <div class="scroll-progress" :style="{ transform: `scaleX(${progress})` }"></div>
  <div ref="glow" class="cursor-glow"></div>
  <canvas id="bgCanvas" ref="canvas" aria-hidden="true"></canvas>
  <div class="bg-grid" aria-hidden="true"></div>
</template>
