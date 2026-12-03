<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { SECTIONS } from '@/router/sections.js';
import { activeSection, useGoTo } from '@/composables/useSections.js';
import { useScrollY } from '@/composables/useScrollY.js';

const router = useRouter();
const goTo = useGoTo();
const scrollY = useScrollY();
const menuOpen = ref(false);
const links = SECTIONS.filter((s) => s.id !== 'home');
const scrolled = computed(() => scrollY.value > 20);

function go(path) {
  menuOpen.value = false;
  goTo(path);
}
</script>

<template>
  <header class="nav" :class="{ scrolled }">
    <a href="/" class="brand" aria-label="Trang chủ" @click.prevent="go('/')">
      <span class="brand-mark">&lt;Q/&gt;</span>
      <span class="brand-text">quangqui<b>.dev</b></span>
    </a>
    <nav class="nav-links" :class="{ open: menuOpen }">
      <a
        v-for="s in links"
        :key="s.id"
        :href="s.path"
        :class="{ active: activeSection === s.id }"
        @click.prevent="go(s.path)"
      >{{ s.label }}</a>
    </nav>
    <div class="nav-actions">
      <button class="btn btn-primary btn-sm" @click="router.push('/cv')">
        <i class="fa-solid fa-file-arrow-down"></i><span>Xuất CV</span>
      </button>
      <button class="nav-toggle" :class="{ open: menuOpen }" aria-label="Mở menu" @click="menuOpen = !menuOpen">
        <span></span><span></span><span></span>
      </button>
    </div>
  </header>
</template>
