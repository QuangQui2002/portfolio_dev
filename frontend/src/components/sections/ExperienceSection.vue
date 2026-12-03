<script setup>
import { ref, watch, onMounted } from 'vue';
import { state } from '@/store.js';
import { useScrollY } from '@/composables/useScrollY.js';
import SectionHead from '@/components/SectionHead.vue';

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
      <SectionHead index="02" title="Học vấn & Kinh nghiệm" code="journey" />
      <div class="journey-grid">
        <div class="journey-col">
          <h3 v-reveal class="col-title"><i class="fa-solid fa-briefcase"></i> Kinh nghiệm làm việc</h3>
          <div ref="expTl" class="timeline">
            <div class="timeline-line"><i :style="{ height: fill[0] + '%' }"></i></div>
            <div
              v-for="(x, i) in state.data.experience"
              :key="x.role + x.period"
              v-reveal
              class="tl-item card"
              :class="{ current: x.current }"
              :data-delay="i + 1"
            >
              <span class="tl-dot"></span>
              <span class="tl-period">
                <i class="fa-regular fa-calendar"></i>{{ x.period }}
                <span v-if="x.current" class="tl-badge">● đang làm</span>
              </span>
              <h4>{{ x.role }}</h4>
              <div v-if="x.company" class="tl-sub">{{ x.company }}</div>
              <ul>
                <li v-for="p in x.points" :key="p">{{ p }}</li>
              </ul>
            </div>
          </div>
        </div>

        <div class="journey-col">
          <h3 v-reveal class="col-title"><i class="fa-solid fa-graduation-cap"></i> Học vấn</h3>
          <div ref="eduTl" class="timeline">
            <div class="timeline-line"><i :style="{ height: fill[1] + '%' }"></i></div>
            <div
              v-for="(e, i) in state.data.education"
              :key="e.school"
              v-reveal
              class="tl-item card"
              :class="{ current: e.current }"
              :data-delay="i + 1"
            >
              <span class="tl-dot"></span>
              <span class="tl-period"><i class="fa-regular fa-calendar"></i>{{ e.period }}</span>
              <h4>{{ e.school }}</h4>
              <div class="tl-sub"><i class="fa-solid fa-laptop-code"></i> Chuyên ngành: {{ e.major }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
