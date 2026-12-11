<script setup>
import { computed } from 'vue';
import { cv, profile } from '@/store.js';
import { t } from '@/i18n/index.js';
import SectionHead from '@/components/SectionHead.vue';
import { sectionIndex } from '@/router/sections.js';

const P = profile;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// Tô đậm vài cụm từ khoá trong đoạn giới thiệu
const summaryHtml = computed(() => esc(P.value.summary).replace(/(Full-Stack|Node\.js, Express\.js, MySQL)/g, '<strong>$1</strong>'));

const info = computed(() =>
  [
    { icon: 'fa-solid fa-user-tie', label: t('about.position'), value: P.value.title },
    { icon: 'fa-solid fa-compass', label: t('about.orientation'), value: P.value.orientation },
    cv.value.show?.phone && { icon: 'fa-solid fa-phone', label: t('about.phone'), value: P.value.phone, href: `tel:${P.value.phone.replace(/\s/g, '')}` },
    { icon: 'fa-solid fa-envelope', label: t('about.email'), value: P.value.email, href: `mailto:${P.value.email}` },
    cv.value.show?.location && { icon: 'fa-solid fa-location-dot', label: t('about.location'), value: P.value.location },
    cv.value.show?.birthday && P.value.birthday && { icon: 'fa-solid fa-cake-candles', label: t('about.birthday'), value: P.value.birthday },
  ].filter(Boolean)
);

function yearsSince(ym) {
  const [y, m] = ym.split('-').map(Number);
  const now = new Date();
  return Math.max(1, Math.floor((now.getFullYear() * 12 + now.getMonth() - (y * 12 + m - 1)) / 12));
}

const stats = computed(() => {
  const D = cv.value;
  return [
    { n: yearsSince(D.careerStart), suffix: '+', label: t('about.years'), icon: 'fa-solid fa-briefcase' },
    { n: D.github.repos, suffix: '', label: t('about.repos'), icon: 'fa-brands fa-github' },
    { n: D.projects.length, suffix: '+', label: t('about.projects'), icon: 'fa-solid fa-diagram-project' },
    { n: D.skills.reduce((n, s) => n + s.items.length, 0), suffix: '', label: t('about.tech'), icon: 'fa-solid fa-microchip' },
  ];
});
</script>

<template>
  <section id="about" class="section">
    <div class="container">
      <SectionHead :index="sectionIndex('about')" :title="t('about.title')" code="about_me" />
      <div class="about-grid">
        <div v-reveal class="about-text">
          <p class="lead" v-html="summaryHtml"></p>
          <ul class="info-list">
            <li v-for="i in info" :key="i.icon">
              <i :class="i.icon"></i>
              <div>
                <small>{{ i.label }}</small>
                <a v-if="i.href" :href="i.href">{{ i.value }}</a>
                <span v-else>{{ i.value }}</span>
              </div>
            </li>
          </ul>
        </div>
        <div v-reveal class="stats" data-delay="1">
          <div v-for="s in stats" :key="s.icon" class="stat card">
            <i class="stat-icon" :class="s.icon"></i>
            <div class="stat-num"><span :data-count="s.n">0</span><sup>{{ s.suffix }}</sup></div>
            <div class="stat-label">{{ s.label }}</div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
