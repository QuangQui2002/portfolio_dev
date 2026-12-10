<script setup>
import { computed } from 'vue';
import { profile, state } from '@/store.js';
import { PAGES } from '@/router/sections.js';
import { scrollToSection } from '@/composables/useSections.js';
import { useScrollY } from '@/composables/useScrollY.js';
import { t } from '@/i18n/index.js';

const scrollY = useScrollY();
const showTop = computed(() => scrollY.value > 600);
const year = new Date().getFullYear();
const pages = [...PAGES, { id: 'cv', path: '/cv', label: 'nav.cv', icon: 'fa-solid fa-file-pdf' }];
</script>

<template>
  <footer class="footer">
    <div class="container">
      <nav class="footer-links" :aria-label="t('footer.more')">
        <RouterLink v-for="p in pages" :key="p.id" :to="p.path"><i :class="p.icon"></i> {{ t(p.label) }}</RouterLink>
      </nav>
      <div class="footer-inner">
        <span class="mono">&lt;/&gt; {{ t('footer.made') }} <i class="fa-solid fa-heart"></i> &amp; ☕</span>
        <span>© {{ year }} {{ profile.name }}. {{ t('footer.rights') }}</span>
      </div>
    </div>
  </footer>
  <button
    class="to-top"
    :class="{ show: showTop, 'with-chat': state.features.chat }"
    :aria-label="t('nav.home')"
    @click="scrollToSection('home')"
  >
    <i class="fa-solid fa-arrow-up"></i>
  </button>
</template>
