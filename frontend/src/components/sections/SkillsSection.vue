<script setup>
import { computed } from 'vue';
import { state } from '@/store.js';
import SectionHead from '@/components/SectionHead.vue';

// Dải chữ chạy: lặp 2 lần để cuộn liền mạch
const marquee = computed(() => {
  const all = state.data.skills.flatMap((s) => s.items);
  return [...all, ...all];
});
</script>

<template>
  <section id="skills" class="section">
    <div class="container">
      <SectionHead index="03" title="Kỹ năng chuyên môn" code="tech_stack" />
      <div class="skills-grid">
        <div
          v-for="(s, i) in state.data.skills"
          :key="s.group"
          v-reveal
          class="skill-card card"
          :data-delay="(i % 2) + 1"
          :title="s.desc || undefined"
        >
          <div class="skill-head">
            <span class="skill-icon"><i :class="s.icon"></i></span>
            <h3>{{ s.group }}</h3>
          </div>
          <div class="tags">
            <span v-for="t in s.items" :key="t" class="tag">{{ t }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="marquee" aria-hidden="true">
      <div class="marquee-track">
        <span v-for="(t, i) in marquee" :key="i">{{ t }}</span>
      </div>
    </div>
  </section>
</template>
