<script setup>
/* Sổ lưu bút — đăng nhập GitHub để ký (cần backend chế độ Supabase + GitHub OAuth App) */
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { state, toast } from '@/store.js';
import { api } from '@/lib/api.js';
import { t, formatDate } from '@/i18n/index.js';
import PageHero from '@/components/PageHero.vue';

const route = useRoute();
const entries = ref(null);
const me = ref(null);
const message = ref('');
const sending = ref(false);
const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');
const loginUrl = `${BASE}/api/auth/github/start`;

async function load() {
  try {
    const r = await api('/guestbook');
    entries.value = r.entries;
    me.value = r.me;
  } catch {
    entries.value = [];
  }
}

onMounted(() => {
  if (route.query.login === 'failed') toast(t('guestbook.loginFailed'));
  if (state.features.guestbook) load();
});

async function sign() {
  sending.value = true;
  try {
    const row = await api('/guestbook', { method: 'POST', body: JSON.stringify({ message: message.value }) });
    entries.value.unshift(row);
    message.value = '';
    toast(t('guestbook.thanks'));
  } catch (err) {
    toast(err.message);
  } finally {
    sending.value = false;
  }
}

async function logout() {
  await fetch(`${BASE}/api/auth/github/logout`, { method: 'POST' }).catch(() => {});
  me.value = null;
}
</script>

<template>
  <main class="page">
    <PageHero code="guestbook" :title="t('guestbook.title')" :lead="t('guestbook.lead')" />
    <div class="container narrow">
      <p v-if="!state.features.guestbook" class="empty-note">{{ t('guestbook.disabled') }}</p>
      <template v-else>
        <div class="card gb-form">
          <template v-if="me">
            <div class="gb-me">
              <img :src="me.avatar" alt="" />
              <span>{{ t('guestbook.signedAs') }} <b>{{ me.name }}</b> <span class="mono">@{{ me.username }}</span></span>
              <button class="btn btn-ghost btn-sm" @click="logout">{{ t('guestbook.logout') }}</button>
            </div>
            <form @submit.prevent="sign">
              <textarea v-model="message" rows="3" maxlength="500" required :placeholder="t('guestbook.placeholder')"></textarea>
              <div class="gb-actions">
                <small class="mono">{{ message.length }}/500</small>
                <button class="btn btn-primary btn-sm" :disabled="sending || message.trim().length < 2">
                  <i class="fa-solid fa-feather"></i> {{ t('guestbook.sign') }}
                </button>
              </div>
            </form>
          </template>
          <a v-else class="btn btn-primary" :href="loginUrl"><i class="fa-brands fa-github"></i> {{ t('guestbook.login') }}</a>
        </div>

        <div v-if="!entries" class="page-loading"><span class="spinner"></span></div>
        <p v-else-if="!entries.length" class="empty-note">{{ t('guestbook.empty') }}</p>
        <ul v-else class="gb-list">
          <li v-for="e in entries" :key="e.id" class="card">
            <img :src="e.avatar" alt="" loading="lazy" />
            <div>
              <div class="gb-head">
                <b>{{ e.name }}</b>
                <a class="mono" :href="`https://github.com/${e.username}`" target="_blank" rel="noopener">@{{ e.username }}</a>
                <small>{{ formatDate(e.created_at) }}</small>
              </div>
              <p>{{ e.message }}</p>
            </div>
          </li>
        </ul>
      </template>
    </div>
  </main>
</template>
