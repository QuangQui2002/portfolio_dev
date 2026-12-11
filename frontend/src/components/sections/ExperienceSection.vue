<script setup>
import { ref, watch, onMounted } from 'vue';
import { cv } from '@/store.js';
import { t } from '@/i18n/index.js';
import { useScrollY } from '@/composables/useScrollY.js';
import SectionHead from '@/components/SectionHead.vue';
import { sectionIndex } from '@/router/sections.js';

const expTl = ref(null);
const eduTl = ref(null);
const fill = ref([0, 0]); // % chiều cao vạch sáng của 2 timeline
const scrollY = useScrollY();

function updateProgress() {
  fill.value = [expTl.value, eduTl.value].map((tl) => {
    if (!tl) return 0;
    const r = tl.getBoundingClientRect();
    const vh = innerHeight * 0.75;
    return Math.max(0, Math.min(1, (vh - r.top) / r.height)) * 100;
  });
}
onMounted(updateProgress);
watch(scrollY, updateProgress);
</script>

<template>
  <section id="experience" class="section">
    <div class="container">
      <SectionHead :index="sectionIndex('experience')" :title="t('exp.title')" code="journey" />
      <div class="journey-grid">
        <div class="journey-col">
          <h3 v-reveal class="col-title"><i class="fa-solid fa-briefcase"></i> {{ t('exp.work') }}</h3>
          <div ref="expTl" class="timeline">
            <div class="timeline-line"><i :style="{ height: fill[0] + '%' }"></i></div>
            <div
              v-for="(x, i) in cv.experience"
              :key="i"
              v-reveal
              class="tl-item card"
              :class="{ current: x.current }"
              :data-delay="i + 1"
            >
              <span class="tl-dot"></span>
              <span class="tl-period">
                <i class="fa-regular fa-calendar"></i>{{ x.period }}
                <span v-if="x.current" class="tl-badge">{{ t('exp.current') }}</span>
              </span>
              <h4>{{ x.role }}</h4>
              <div v-if="x.company" class="tl-sub">{{ x.company }}</div>
              <ul>
                <li v-for="(p, k) in x.points" :key="k">{{ p }}</li>
              </ul>
            </div>
          </div>
        </div>

        <div class="journey-col">
          <h3 v-reveal class="col-title"><i class="fa-solid fa-graduation-cap"></i> {{ t('exp.edu') }}</h3>
          <div ref="eduTl" class="timeline">
            <div class="timeline-line"><i :style="{ height: fill[1] + '%' }"></i></div>
            <div
              v-for="(e, i) in cv.education"
              :key="i"
              v-reveal
              class="tl-item card"
              :class="{ current: e.current }"
              :data-delay="i + 1"
            >
              <span class="tl-dot"></span>
              <span class="tl-period"><i class="fa-regular fa-calendar"></i>{{ e.period }}</span>
              <h4>{{ e.school }}</h4>
              <div class="tl-sub"><i class="fa-solid fa-laptop-code"></i> {{ t('exp.major') }}: {{ e.major }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
