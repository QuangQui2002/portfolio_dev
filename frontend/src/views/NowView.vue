<script setup>
import { computed } from 'vue';
import { cv } from '@/store.js';
import { t, formatDate } from '@/i18n/index.js';
import PageHero from '@/components/PageHero.vue';

const updated = computed(() => {
  const u = cv.value.now?.updated;
  return u ? formatDate(`${u}-01`, { month: 'long', year: 'numeric' }) : '';
});
</script>

<template>
  <main class="page">
    <PageHero code="now" :title="t('now.title')" :lead="t('now.lead')">
      <p v-if="updated" class="mono now-updated"><i class="fa-regular fa-clock"></i> {{ t('now.updated', { date: updated }) }}</p>
    </PageHero>
    <div class="container narrow">
      <ul class="now-list">
        <li v-for="(it, i) in cv.now?.items || []" :key="i" class="card">
          <span class="mono now-n">{{ String(i + 1).padStart(2, '0') }}</span>{{ it }}
        </li>
      </ul>
    </div>
  </main>
</template>
