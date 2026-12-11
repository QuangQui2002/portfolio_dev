<script setup>
/* Nút Zalo nổi ở góc phải dưới. Số Zalo: profile.zalo trong src/data/cv-data.js (để trống = ẩn) */
import { state, zaloUrl } from '@/store.js';
import { t } from '@/i18n/index.js';
import ZaloIcon from '@/components/ZaloIcon.vue';
</script>

<template>
  <a
    v-if="zaloUrl"
    class="zalo-fab"
    :style="{ '--below': state.features.chat ? 1 : 0 }"
    :href="zaloUrl"
    target="_blank"
    rel="noopener"
    :aria-label="t('contact.zalo')"
    :title="t('contact.zalo')"
  ><ZaloIcon /></a>
</template>
