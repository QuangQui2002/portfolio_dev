<script setup>
import { useRoute, useRouter } from 'vue-router';
import { SECTIONS } from '@/router/sections.js';

const route = useRoute();
const router = useRouter();
const links = SECTIONS.filter((s) => s.id !== 'home');
</script>

<template>
  <main class="notfound">
    <div class="container">
      <div class="notfound-card card">
        <div class="code-head"><span></span><span></span><span></span><em>404.sh</em></div>
        <div class="notfound-body">
          <p class="mono notfound-cmd">$ cd <span>{{ route.path }}</span></p>
          <p class="mono notfound-err">bash: {{ route.path }}: No such file or directory</p>
          <h1 class="notfound-code">404</h1>
          <p class="notfound-text">Trang bạn tìm không tồn tại hoặc đã được chuyển đi.</p>
          <div class="notfound-actions">
            <button class="btn btn-primary" @click="router.push('/')"><i class="fa-solid fa-house"></i> Về trang chủ</button>
            <button class="btn btn-ghost" @click="router.push('/cv')"><i class="fa-solid fa-file-pdf"></i> Xem CV</button>
          </div>
          <nav class="notfound-links">
            <RouterLink v-for="s in links" :key="s.id" :to="s.path" class="mono">{{ s.path }}</RouterLink>
          </nav>
        </div>
      </div>
    </div>
  </main>
</template>
