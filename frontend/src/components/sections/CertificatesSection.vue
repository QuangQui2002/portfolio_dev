<script setup>
import { cv } from '@/store.js';
import { t } from '@/i18n/index.js';
</script>

<template>
  <section id="certificates" class="section section-tight">
    <div class="container">
      <h3 v-reveal class="col-title"><i class="fa-solid fa-award"></i> {{ t('certs.title') }}</h3>
      <div class="certs-grid">
        <component
          :is="c.url ? 'a' : 'div'"
          v-for="(c, i) in cv.certificates"
          :key="i"
          v-reveal
          class="cert card"
          :href="c.url || undefined"
          :target="c.url ? '_blank' : undefined"
          :rel="c.url ? 'noopener' : undefined"
          :data-delay="(i % 3) + 1"
        >
          <i class="fa-solid fa-certificate cert-icon"></i>
          <div>
            <b>{{ c.name }}</b>
            <small>{{ [c.issuer, c.date].filter(Boolean).join(' · ') }}</small>
          </div>
          <i v-if="c.url" class="fa-solid fa-arrow-up-right-from-square cert-link" :title="t('certs.view')"></i>
        </component>
      </div>
    </div>
  </section>
</template>
