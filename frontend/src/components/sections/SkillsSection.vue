<script setup>
import { computed } from 'vue';
import { cv } from '@/store.js';
import { t } from '@/i18n/index.js';
import SectionHead from '@/components/SectionHead.vue';
import { sectionIndex } from '@/router/sections.js';
import TechLogo from '@/components/TechLogo.vue';

// 2 hàng logo chạy ngược chiều nhau. Mỗi hàng lặp 4 lần để luôn kín màn hình rộng và nối liền mạch
const rows = computed(() => {
  const all = cv.value.skills.flatMap((s) => s.items);
  const half = Math.ceil(all.length / 2);
  return [all.slice(0, half), all.slice(half)].map((r) => [...r, ...r, ...r, ...r]);
});
</script>

<template>
  <section id="skills" class="section">
    <div class="container">
      <SectionHead :index="sectionIndex('skills')" :title="t('skills.title')" code="tech_stack" />
      <div class="skills-grid">
        <div
          v-for="(s, i) in cv.skills"
          :key="i"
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
            <span v-for="name in s.items" :key="name" class="tag tag-tech"><TechLogo :name="name" />{{ name }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="marquee" aria-hidden="true">
      <div v-for="(row, r) in rows" :key="r" class="marquee-track" :class="{ back: r === 1 }">
        <span v-for="(name, i) in row" :key="i" class="tech-pill"><TechLogo :name="name" />{{ name }}</span>
      </div>
    </div>
  </section>
</template>
