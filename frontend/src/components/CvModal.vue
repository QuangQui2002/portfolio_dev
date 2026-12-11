<script setup>
/* Xem trước & xuất CV — mở theo route /cv (chỉ khi đã đăng nhập /admin). */
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { cv, avatar, toast } from '@/store.js';
import { t, locale, toggleLocale } from '@/i18n/index.js';
import { buildSheet, downloadPdf, printCV } from '@/lib/cv-pdf.js';

const route = useRoute();
const router = useRouter();
const isOpen = computed(() => route.name === 'cv');

const scrollEl = ref(null);
const scaleEl = ref(null);
const sheetEl = ref(null);
const closeBtn = ref(null);
const loading = ref(false);
let lastFocus = null;

const sheetHtml = computed(() => buildSheet(cv.value, avatar.value, t('cv.sheet')));

/* Thu nhỏ tờ A4 cho vừa màn hình */
function fitPreview() {
  if (!scrollEl.value || !sheetEl.value) return;
  const k = Math.min(scrollEl.value.clientWidth - 32, 794) / 794;
  scaleEl.value.style.transform = `scale(${k})`;
  scaleEl.value.style.height = `${sheetEl.value.offsetHeight * k}px`;
}

async function refit() {
  await nextTick();
  requestAnimationFrame(fitPreview);
  sheetEl.value?.querySelector('img')?.addEventListener('load', fitPreview, { once: true });
}

watch(
  isOpen,
  async (open) => {
    if (open) {
      lastFocus = document.activeElement;
      await refit();
      setTimeout(() => closeBtn.value?.focus({ preventScroll: true }), 50);
    } else {
      lastFocus?.focus?.({ preventScroll: true });
    }
  },
  { immediate: true }
);
watch(sheetHtml, () => isOpen.value && refit());

function close() {
  if (window.history.state?.back) router.back();
  else router.replace('/');
}

const ui = {
  toast,
  loading: (on) => (loading.value = on),
  get okText() {
    return t('cv.downloaded');
  },
  get failText() {
    return t('cv.failed');
  },
};
const download = () => {
  downloadPdf(sheetEl.value, cv.value, ui);
};
const print = () => {
  printCV(cv.value);
};

const onKey = (e) => isOpen.value && e.key === 'Escape' && close();
const onResize = () => isOpen.value && fitPreview();
onMounted(() => {
  document.addEventListener('keydown', onKey);
  addEventListener('resize', onResize);
});
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey);
  removeEventListener('resize', onResize);
});
</script>

<template>
  <!-- Đặt trực tiếp trong <body> để khi in chỉ còn tờ CV (xem @media print trong style.css) -->
  <Teleport to="body">
    <div id="cvModal" class="modal cv-modal" :class="{ open: isOpen }" :aria-hidden="!isOpen">
      <div class="modal-backdrop" @click="close"></div>
      <div class="cv-toolbar">
        <div class="cv-toolbar-title"><i class="fa-solid fa-file-lines"></i> {{ t('cv.preview') }} <span class="mono">A4</span></div>
        <div class="cv-toolbar-actions">
          <button class="btn btn-ghost btn-sm" :title="t('nav.lang')" @click="toggleLocale"><i class="fa-solid fa-language"></i> {{ locale === 'vi' ? 'EN' : 'VI' }}</button>
          <button class="btn btn-primary btn-sm" :disabled="loading" @click="download"><i class="fa-solid fa-download"></i> {{ t('cv.download') }}</button>
          <button class="btn btn-ghost btn-sm" :title="t('cv.printHint')" @click="print">
            <i class="fa-solid fa-print"></i> {{ t('cv.print') }}
          </button>
          <button ref="closeBtn" class="modal-close static" :aria-label="t('cv.close')" @click="close"><i class="fa-solid fa-xmark"></i></button>
        </div>
      </div>
      <div ref="scrollEl" class="cv-scroll">
        <div ref="scaleEl" class="cv-scale">
          <article ref="sheetEl" class="cv-sheet" v-html="sheetHtml"></article>
        </div>
      </div>
      <div class="cv-loading" :class="{ show: loading }"><div class="spinner"></div><span class="mono">{{ t('cv.making') }}</span></div>
    </div>
  </Teleport>
</template>
