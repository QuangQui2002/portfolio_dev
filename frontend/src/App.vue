<script setup>
import { watchEffect } from 'vue';
import { useRoute } from 'vue-router';
import { state, loadData, profile, findProject } from '@/store.js';
import PreloaderBoot from '@/components/PreloaderBoot.vue';
import BackgroundFx from '@/components/BackgroundFx.vue';
import NavBar from '@/components/NavBar.vue';
import SiteFooter from '@/components/SiteFooter.vue';
import ToastMsg from '@/components/ToastMsg.vue';

const route = useRoute();
loadData();

// Tiêu đề tab theo từng đường dẫn
watchEffect(() => {
  const base = `${profile.value.name} — ${profile.value.title}`;
  let page = route.meta.title || '';
  if (route.name === 'project') page = findProject(route.params.slug)?.name || 'Dự án';
  document.title = page ? `${page} | ${base}` : base;
});
</script>

<template>
  <PreloaderBoot />
  <BackgroundFx />
  <template v-if="state.ready">
    <NavBar />
    <RouterView />
    <SiteFooter />
  </template>
  <ToastMsg />
</template>
