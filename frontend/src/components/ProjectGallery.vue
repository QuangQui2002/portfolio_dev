<script setup>
/* Thư viện ảnh dự án: ảnh lớn + ảnh nhỏ, phím ←/→, vuốt trên điện thoại */
import { ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { t } from '@/i18n/index.js';

const props = defineProps({ images: { type: Array, required: true }, name: { type: String, required: true } });
const index = ref(0);
const thumbs = ref(null);

function go(delta) {
  const n = props.images.length;
  if (n < 2) return;
  index.value = (index.value + delta + n) % n;
}
watch(index, async (i) => {
  await nextTick();
  thumbs.value?.children[i]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
});
watch(() => props.images, () => (index.value = 0));

let sx = null;
const onDown = (e) => (sx = e.clientX);
const onUp = (e) => {
  if (sx !== null && Math.abs(e.clientX - sx) > 40) go(e.clientX < sx ? 1 : -1);
  sx = null;
};
function onKey(e) {
  if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
}
onMounted(() => document.addEventListener('keydown', onKey));
onBeforeUnmount(() => document.removeEventListener('keydown', onKey));
</script>

<template>
  <div class="gallery gallery-inline">
    <div class="gallery-stage" @pointerdown="onDown" @pointerup="onUp">
      <img
        v-for="(src, k) in images"
        :key="src"
        :src="src"
        :alt="`${name} — ${t('project.imageN', { n: k + 1 })}`"
        :class="{ active: k === index }"
        :loading="k === 0 ? 'eager' : 'lazy'"
      />
    </div>
    <template v-if="images.length > 1">
      <button class="gallery-nav prev" :aria-label="t('project.prevImg')" @click="go(-1)"><i class="fa-solid fa-chevron-left"></i></button>
      <button class="gallery-nav next" :aria-label="t('project.nextImg')" @click="go(1)"><i class="fa-solid fa-chevron-right"></i></button>
      <div class="gallery-count mono">{{ index + 1 }} / {{ images.length }}</div>
    </template>
    <div v-if="images.length > 1" ref="thumbs" class="gallery-thumbs">
      <button v-for="(src, k) in images" :key="src" :class="{ active: k === index }" @click="index = k">
        <img :src="src" alt="" loading="lazy" />
      </button>
    </div>
  </div>
</template>
