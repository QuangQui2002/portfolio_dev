<script setup>
import { cv } from '@/store.js';
import { useGoTo } from '@/composables/useSections.js';
import { t } from '@/i18n/index.js';
import SectionHead from '@/components/SectionHead.vue';
import { sectionIndex } from '@/router/sections.js';

const goTo = useGoTo();
</script>

<template>
  <section id="services" class="section">
    <div class="container">
      <SectionHead :index="sectionIndex('services')" :title="t('services.title')" code="services" />
      <p v-reveal class="section-lead">{{ t('services.lead') }}</p>

      <div class="services-grid">
        <div v-for="(s, i) in cv.services" :key="i" v-reveal class="service-card card" :data-delay="(i % 3) + 1">
          <div class="service-head">
            <span class="service-icon"><i :class="s.icon"></i></span>
            <h3>{{ s.title }}</h3>
          </div>
          <p>{{ s.desc }}</p>
          <ul>
            <li v-for="(it, k) in s.items" :key="k"><i class="fa-solid fa-check"></i><span>{{ it }}</span></li>
          </ul>
        </div>
      </div>

      <div v-reveal class="projects-more">
        <a class="btn btn-primary" href="/contact" @click.prevent="goTo('/contact')"><i class="fa-solid fa-paper-plane"></i> {{ t('services.ask') }}</a>
      </div>
    </div>
  </section>
</template>
