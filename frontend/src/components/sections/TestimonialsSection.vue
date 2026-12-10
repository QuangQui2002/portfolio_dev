<script setup>
import { cv } from '@/store.js';
import { t } from '@/i18n/index.js';

const initials = (n) => n.split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase();
</script>

<template>
  <section id="testimonials" class="section section-tight">
    <div class="container">
      <h3 v-reveal class="col-title"><i class="fa-solid fa-quote-left"></i> {{ t('testimonials.title') }}</h3>
      <div class="testi-grid">
        <figure v-for="(q, i) in cv.testimonials" :key="i" v-reveal class="testi card" :data-delay="(i % 3) + 1">
          <blockquote>“{{ q.quote }}”</blockquote>
          <figcaption>
            <img v-if="q.avatar" :src="q.avatar" alt="" />
            <span v-else class="testi-ini">{{ initials(q.name) }}</span>
            <span><b>{{ q.name }}</b><small>{{ q.role }}</small></span>
          </figcaption>
        </figure>
      </div>
    </div>
  </section>
</template>
