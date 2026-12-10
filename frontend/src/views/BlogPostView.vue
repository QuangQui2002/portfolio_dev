<script setup>
import { ref, watch, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { state, pageMeta, toast } from '@/store.js';
import { getPost } from '@/lib/blog.js';
import { t, formatDate } from '@/i18n/index.js';

const route = useRoute();
const router = useRouter();
const post = ref(null);
const missing = ref(false);

watch(
  () => route.params.slug,
  async (slug) => {
    if (!slug) return;
    post.value = null;
    missing.value = false;
    const p = await getPost(slug, state.features.posts);
    if (!p) {
      missing.value = true;
      return;
    }
    post.value = p;
    pageMeta.value = { path: route.path, title: p.title, description: p.summary, image: p.cover };
  },
  { immediate: true }
);
onBeforeUnmount(() => (pageMeta.value = null));

async function share() {
  const url = location.href;
  try {
    if (navigator.share) await navigator.share({ title: post.value.title, url });
    else {
      await navigator.clipboard.writeText(url);
      toast(t('blog.copied'));
    }
  } catch {
    /* người dùng huỷ chia sẻ */
  }
}

// Link nội bộ trong bài viết → chuyển trang bằng router, không tải lại
function onClick(e) {
  const a = e.target.closest('a');
  const href = a?.getAttribute('href');
  if (href && href.startsWith('/') && !href.startsWith('//')) {
    e.preventDefault();
    router.push(href);
  }
}
</script>

<template>
  <main class="page">
    <div v-if="missing" class="container narrow">
      <header class="page-hero">
        <RouterLink to="/blog" class="page-back"><i class="fa-solid fa-arrow-left"></i> {{ t('blog.back') }}</RouterLink>
        <h1 class="page-title">{{ t('blog.notFound') }}</h1>
      </header>
    </div>
    <div v-else-if="!post" class="page-loading"><span class="spinner"></span></div>
    <article v-else class="container narrow post" :lang="post.lang">
      <header class="page-hero">
        <RouterLink to="/blog" class="page-back"><i class="fa-solid fa-arrow-left"></i> {{ t('blog.back') }}</RouterLink>
        <div class="post-meta mono">
          <span v-if="post.date">{{ formatDate(post.date) }}</span>
          <span>· {{ t('blog.minRead', { n: post.minutes }) }}</span>
          <span v-if="post.draft" class="chip warn">{{ t('blog.draft') }}</span>
        </div>
        <h1 class="page-title">{{ post.title }}</h1>
        <p v-if="post.summary" class="page-lead">{{ post.summary }}</p>
        <div class="post-tools">
          <div class="tags"><span v-for="tg in post.tags" :key="tg" class="tag">#{{ tg }}</span></div>
          <button class="btn btn-ghost btn-sm" @click="share"><i class="fa-solid fa-share-nodes"></i> {{ t('blog.share') }}</button>
        </div>
      </header>
      <img v-if="post.cover" :src="post.cover" :alt="post.title" class="post-cover" />
      <div class="prose" @click="onClick" v-html="post.html"></div>
    </article>
  </main>
</template>
