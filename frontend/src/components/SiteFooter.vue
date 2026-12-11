<script setup>
import { computed } from 'vue';
import { profile, state, zaloUrl } from '@/store.js';
import { PAGES } from '@/router/sections.js';
import { scrollToSection } from '@/composables/useSections.js';
import { useScrollY } from '@/composables/useScrollY.js';
import { t } from '@/i18n/index.js';

const scrollY = useScrollY();
const showTop = computed(() => scrollY.value > 600);
// Số nút nổi đang nằm bên dưới nút "lên đầu trang" (chatbot, Zalo)
const below = computed(() => (state.features.chat ? 1 : 0) + (zaloUrl.value ? 1 : 0));
const year = new Date().getFullYear();
const pages = PAGES.filter((p) => p.id !== 'blog'); // Blog đã có trên menu
</script>

<template>
  <footer class="footer">
    <div class="container">
      <nav v-if="pages.length" class="footer-links" :aria-label="t('footer.more')">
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
    :class="{ show: showTop }"
    :style="{ '--below': below }"
    :aria-label="t('nav.home')"
    @click="scrollToSection('home')"
  >
    <i class="fa-solid fa-arrow-up"></i>
  </button>
</template>
