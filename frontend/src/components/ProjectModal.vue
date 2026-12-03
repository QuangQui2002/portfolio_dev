<script setup>
/* Chi tiết dự án — mở theo route /projects/:slug */
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { findProject } from '@/store.js';
import { placeholder } from '@/lib/images.js';

const route = useRoute();
const router = useRouter();

const isOpen = computed(() => route.name === 'project' && !!findProject(route.params.slug));
const project = ref(null); // giữ dự án cuối cùng để hiệu ứng đóng vẫn có nội dung
const index = ref(0);
const closeBtn = ref(null);
const thumbs = ref(null);
let lastFocus = null;

const images = computed(() => {
  const p = project.value;
  if (!p) return [];
  return p.media.images.length ? p.media.images : [placeholder(p.name, p.language)];
});

watch(
  isOpen,
  async (open) => {
    if (open) {
      project.value = findProject(route.params.slug);
      index.value = 0;
      lastFocus = document.activeElement;
      await nextTick();
      setTimeout(() => closeBtn.value?.focus({ preventScroll: true }), 50);
    } else {
      lastFocus?.focus?.({ preventScroll: true });
    }
  },
  { immediate: true }
);
// Đổi sang dự án khác khi đang mở (vd bấm Back/Forward)
watch(() => route.params.slug, () => {
  if (isOpen.value) {
    project.value = findProject(route.params.slug);
    index.value = 0;
  }
});

function close() {
  // Mở từ trong trang → quay lại; mở thẳng bằng link → về danh sách dự án
  if (window.history.state?.back) router.back();
  else router.replace('/projects');
}

function go(delta) {
  const n = images.value.length;
  if (n < 2) return;
  index.value = (index.value + delta + n) % n;
}
watch(index, async (i) => {
  await nextTick();
  thumbs.value?.children[i]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
});

/* Vuốt trái/phải */
let sx = null;
const onDown = (e) => (sx = e.clientX);
const onUp = (e) => {
  if (sx !== null && Math.abs(e.clientX - sx) > 40) go(e.clientX < sx ? 1 : -1);
  sx = null;
};

function onKey(e) {
  if (!isOpen.value) return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
}
onMounted(() => document.addEventListener('keydown', onKey));
onBeforeUnmount(() => document.removeEventListener('keydown', onKey));
</script>

<template>
  <div class="modal" :class="{ open: isOpen }" :aria-hidden="!isOpen">
    <div class="modal-backdrop" @click="close"></div>
    <div v-if="project" class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="pmTitle">
      <button ref="closeBtn" class="modal-close" aria-label="Đóng" @click="close"><i class="fa-solid fa-xmark"></i></button>

      <div class="gallery">
        <div class="gallery-stage" @pointerdown="onDown" @pointerup="onUp">
          <img
            v-for="(src, k) in images"
            :key="src"
            :src="src"
            :alt="`${project.name} — ảnh ${k + 1}`"
            :class="{ active: k === index }"
          />
        </div>
        <template v-if="images.length > 1">
          <button class="gallery-nav prev" aria-label="Ảnh trước" @click="go(-1)"><i class="fa-solid fa-chevron-left"></i></button>
          <button class="gallery-nav next" aria-label="Ảnh sau" @click="go(1)"><i class="fa-solid fa-chevron-right"></i></button>
        </template>
        <div class="gallery-count mono">{{ index + 1 }} / {{ images.length }}</div>
        <div ref="thumbs" class="gallery-thumbs">
          <template v-if="images.length > 1">
            <button v-for="(src, k) in images" :key="src" :class="{ active: k === index }" @click="index = k">
              <img :src="src" alt="" />
            </button>
          </template>
        </div>
      </div>

      <div class="modal-info">
        <span class="mono pm-lang">// {{ project.language }}</span>
        <h3 id="pmTitle">{{ project.name }}</h3>
        <p>{{ project.description }}</p>
        <h4>Điểm nổi bật</h4>
        <ul>
          <li v-for="h in project.highlights?.length ? project.highlights : ['Đang cập nhật.']" :key="h">{{ h }}</li>
        </ul>
        <h4>Công nghệ</h4>
        <div class="tags"><span v-for="t in project.tech" :key="t" class="tag">{{ t }}</span></div>
        <div class="modal-actions">
          <a v-if="project.github" class="btn btn-ghost btn-sm" :href="project.github" target="_blank" rel="noopener">
            <i class="fa-brands fa-github"></i> Source code
          </a>
          <a v-if="project.demo" class="btn btn-primary btn-sm" :href="project.demo" target="_blank" rel="noopener">
            <i class="fa-solid fa-rocket"></i> Xem demo
          </a>
        </div>
      </div>
    </div>
  </div>
</template>
