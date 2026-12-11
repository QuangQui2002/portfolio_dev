<script setup>
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { SECTIONS, PAGES, navSection } from '@/router/sections.js';
import { activeSection, useGoTo } from '@/composables/useSections.js';
import { useScrollY } from '@/composables/useScrollY.js';
import { ui, cv } from '@/store.js';
import { t, locale, toggleLocale } from '@/i18n/index.js';

const router = useRouter();
const route = useRoute();
const goTo = useGoTo();
const scrollY = useScrollY();
const menuOpen = ref(false);
const scrolled = computed(() => scrollY.value > 20);
// dannydev.cv → "dannydev" + ".cv" (phần đuôi tô màu khác)
const brand = computed(() => {
  const host = (cv.value.siteUrl || location.origin).replace(/^https?:\/\/(www\.)?/, '').replace(/[:/].*$/, '');
  const dot = host.lastIndexOf('.');
  return dot > 0 ? [host.slice(0, dot), host.slice(dot)] : [host, ''];
});
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

// Menu: các phần của trang chủ + trang Blog nếu đang bật (chèn trước "Liên hệ")
const links = computed(() => {
  const s = SECTIONS.filter((x) => x.nav !== false).map((x) => ({ ...x, kind: 'section' }));
  const blog = PAGES.find((p) => p.id === 'blog');
  if (blog) s.splice(s.length - 1, 0, { ...blog, kind: 'page' });
  return s;
});

function isActive(l) {
  if (l.kind === 'page') return route.path.startsWith(l.path);
  if (route.meta.page) return l.id === 'projects' && route.name === 'project';
  return navSection(activeSection.value) === l.id;
}

function go(l) {
  menuOpen.value = false;
  if (l.kind === 'page') router.push(l.path);
  else goTo(l.path);
}
</script>

<template>
  <header class="nav" :class="{ scrolled }">
    <a href="/" class="brand" :aria-label="t('nav.home')" @click.prevent="go({ path: '/', kind: 'section' })">
      <span class="brand-mark">&lt;Q/&gt;</span>
      <span class="brand-text">{{ brand[0] }}<b>{{ brand[1] }}</b></span>
    </a>
    <nav class="nav-links" :class="{ open: menuOpen }">
      <a v-for="l in links" :key="l.id" :href="l.path" :class="{ active: isActive(l) }" @click.prevent="go(l)">{{ t(l.label) }}</a>
    </nav>
    <div class="nav-actions">
      <button class="nav-icon" :title="`${t('nav.search')} (${isMac ? '⌘' : 'Ctrl'}+K)`" :aria-label="t('nav.search')" @click="ui.palette = true">
        <i class="fa-solid fa-magnifying-glass"></i>
      </button>
      <button class="nav-icon lang-btn" :title="t('nav.lang')" @click="toggleLocale">{{ locale === 'vi' ? 'EN' : 'VI' }}</button>
      <button class="nav-toggle" :class="{ open: menuOpen }" :aria-label="t('nav.menu')" @click="menuOpen = !menuOpen">
        <span></span><span></span><span></span>
      </button>
    </div>
  </header>
</template>
