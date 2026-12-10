<script setup>
import { ref, computed, onMounted } from 'vue';
import { state } from '@/store.js';
import { listPosts } from '@/lib/blog.js';
import { t, formatDate } from '@/i18n/index.js';
import PageHero from '@/components/PageHero.vue';

const posts = ref(null);
const tag = ref('');
onMounted(async () => (posts.value = await listPosts(state.features.posts)));

const tags = computed(() => [...new Set((posts.value || []).flatMap((p) => p.tags))]);
const visible = computed(() => (posts.value || []).filter((p) => !tag.value || p.tags.includes(tag.value)));
</script>

<template>
  <main class="page">
    <PageHero code="blog" :title="t('blog.title')" :lead="t('blog.lead')" />
    <div class="container narrow">
      <div v-if="!posts" class="page-loading"><span class="spinner"></span></div>
      <p v-else-if="!posts.length" class="empty-note">{{ t('blog.empty') }}</p>
      <template v-else>
        <div v-if="tags.length > 1" class="filters">
          <button class="filter" :class="{ active: !tag }" @click="tag = ''">{{ t('blog.all') }}</button>
          <button v-for="tg in tags" :key="tg" class="filter" :class="{ active: tag === tg }" @click="tag = tg">#{{ tg }}</button>
        </div>
        <div class="post-list">
          <RouterLink v-for="p in visible" :key="p.slug" :to="`/blog/${p.slug}`" class="post-item card">
            <div class="post-meta mono">
              <span v-if="p.date">{{ formatDate(p.date) }}</span>
              <span v-if="p.minutes">· {{ t('blog.minRead', { n: p.minutes }) }}</span>
              <span v-if="p.lang === 'en'" class="chip">EN</span>
              <span v-if="p.draft" class="chip warn">{{ t('blog.draft') }}</span>
            </div>
            <h2>{{ p.title }}</h2>
            <p>{{ p.summary }}</p>
            <div class="tags"><span v-for="tg in p.tags" :key="tg" class="tag">#{{ tg }}</span></div>
            <span class="post-more">{{ t('blog.readMore') }} <i class="fa-solid fa-arrow-right"></i></span>
          </RouterLink>
        </div>
      </template>
    </div>
  </main>
</template>
