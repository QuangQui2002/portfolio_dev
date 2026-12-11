<script setup>
/* Logo tròn của 1 công nghệ, đúng màu thương hiệu. Xem danh sách ở src/lib/tech-logos.js */
import { computed } from 'vue';
import { techLogos } from '@/lib/tech-logos.js';

const props = defineProps({ name: { type: String, required: true } });
const logos = computed(() => techLogos(props.name));
</script>

<template>
  <span v-if="logos.length" class="tech-logos" aria-hidden="true">
    <span v-for="(l, i) in logos" :key="i" class="tech-logo" :style="l.path && { background: l.bg, color: l.fg }">
      <svg v-if="l.path" viewBox="0 0 24 24" fill="currentColor" :style="l.size && { width: `${l.size}%`, height: `${l.size}%` }"><path :d="l.path" /></svg>
      <i v-else :class="l.icon"></i>
    </span>
  </span>
</template>
