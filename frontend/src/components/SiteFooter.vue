<script setup>
import { computed } from 'vue';
import { profile } from '@/store.js';
import { scrollToSection } from '@/composables/useSections.js';
import { useScrollY } from '@/composables/useScrollY.js';

const scrollY = useScrollY();
const showTop = computed(() => scrollY.value > 600);
const year = new Date().getFullYear();
</script>

<template>
  <footer class="footer">
    <div class="container footer-inner">
      <span class="mono">&lt;/&gt; với <i class="fa-solid fa-heart"></i> &amp; nhiều ☕</span>
      <span>© {{ year }} {{ profile.name }}. All rights reserved.</span>
    </div>
  </footer>
  <button class="to-top" :class="{ show: showTop }" aria-label="Lên đầu trang" @click="scrollToSection('home')">
    <i class="fa-solid fa-arrow-up"></i>
  </button>
</template>
