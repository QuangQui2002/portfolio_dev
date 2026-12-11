<script setup>
import { watchEffect, defineAsyncComponent } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { state, loadData, profile, findProject, pageMeta, avatar } from '@/store.js';
import { t, locale } from '@/i18n/index.js';
import { setHead } from '@/lib/head.js';
import { track } from '@/lib/track.js';
import PreloaderBoot from '@/components/PreloaderBoot.vue';
import BackgroundFx from '@/components/BackgroundFx.vue';
import NavBar from '@/components/NavBar.vue';
import SiteFooter from '@/components/SiteFooter.vue';
import ToastMsg from '@/components/ToastMsg.vue';
import CommandPalette from '@/components/CommandPalette.vue';
import ZaloButton from '@/components/ZaloButton.vue';

// Chatbot chỉ tải code khi backend bật tính năng này
const ChatWidget = defineAsyncComponent(() => import('@/components/ChatWidget.vue'));

const route = useRoute();
const router = useRouter();
loadData();

/* ---------- Tiêu đề tab + thẻ meta theo từng đường dẫn ---------- */
watchEffect(() => {
  void locale.value;
  const p = profile.value;
  const base = `${p.name} — ${p.title}`;
  let page = route.meta.title ? t(route.meta.title) : '';
  let description = p.summary;
  let image = avatar.value;
  if (route.name === 'project') {
    const pr = findProject(route.params.slug);
    page = pr?.name || t('nav.projects');
    if (pr) {
      description = pr.description;
      image = pr.media.cover || image;
    }
  }
  // Trang tự đặt meta riêng (vd bài viết blog)
  if (pageMeta.value && pageMeta.value.path === route.path) {
    page = pageMeta.value.title;
    description = pageMeta.value.description || description;
    image = pageMeta.value.image || image;
  }
  setHead({ title: page ? `${page} | ${base}` : base, description, image, type: route.name === 'post' ? 'article' : 'website' });
});

/* ---------- Thống kê lượt xem ----------
 * Chỉ tính lần mở trang, và khi chuyển sang trang khác.
 * Cuộn giữa các phần của trang chủ (URL đổi theo) không tính là lượt xem mới. */
let first = true;
router.afterEach((to, from) => {
  const sameHome = to.matched[0]?.components?.default === from.matched[0]?.components?.default && !to.meta.page;
  if (first || (!sameHome && !to.meta.modal)) track('view', to.path);
  first = false;
});
</script>

<template>
  <PreloaderBoot />
  <BackgroundFx />
  <template v-if="state.ready">
    <NavBar />
    <RouterView />
    <SiteFooter />
    <CommandPalette />
    <ZaloButton />
    <ChatWidget v-if="state.features.chat" />
  </template>
  <ToastMsg />
</template>
