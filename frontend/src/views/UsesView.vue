<script setup>
import { cv } from '@/store.js';
import { t } from '@/i18n/index.js';
import PageHero from '@/components/PageHero.vue';
</script>

<template>
  <main class="page">
    <PageHero code="uses" :title="t('uses.title')" :lead="t('uses.lead')" />
    <div class="container narrow">
      <section v-for="(g, i) in cv.uses" :key="i" class="uses-group">
        <h2 class="col-title"><i :class="g.icon"></i> {{ g.group }}</h2>
        <ul class="uses-list">
          <li v-for="(it, k) in g.items" :key="k" class="card">
            <b>{{ it.name }}</b>
            <span>{{ it.desc }}</span>
          </li>
        </ul>
      </section>
    </div>
  </main>
</template>
