<script setup>
/* Hoạt động GitHub trực tiếp: số repo, sao, ngôn ngữ, repo mới cập nhật, biểu đồ đóng góp.
 * Có backend → /api/github (cache 1 giờ). Web tĩnh → gọi thẳng GitHub API từ trình duyệt. */
import { ref, computed, onMounted } from 'vue';
import { cv, state } from '@/store.js';
import { api } from '@/lib/api.js';
import { t, formatDate } from '@/i18n/index.js';
import { LANG_COLORS } from '@/lib/lang-colors.js';

const data = ref(null);
const failed = ref(false);
const username = computed(() => cv.value.github.username);
const CACHE_KEY = 'gh-activity';

async function fromGithub(u) {
  const get = async (url) => {
    const r = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error(`GitHub ${r.status}`);
    return r.json();
  };
  const [user, repos] = await Promise.all([
    get(`https://api.github.com/users/${u}`),
    get(`https://api.github.com/users/${u}/repos?sort=pushed&per_page=100`),
  ]);
  const own = repos.filter((r) => !r.fork);
  const langs = {};
  own.forEach((r) => r.language && (langs[r.language] = (langs[r.language] || 0) + 1));
  return {
    user: { login: user.login, url: user.html_url, repos: user.public_repos, followers: user.followers },
    stars: own.reduce((n, r) => n + r.stargazers_count, 0),
    languages: Object.entries(langs).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count })),
    recent: own.slice(0, 6).map((r) => ({
      name: r.name,
      description: r.description || '',
      language: r.language || '',
      stars: r.stargazers_count,
      url: r.html_url,
      pushedAt: r.pushed_at,
    })),
  };
}

onMounted(async () => {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
    if (cached && Date.now() - cached.at < 30 * 60 * 1000) {
      data.value = cached.data;
      return;
    }
    data.value = state.hasBackend ? await api('/github') : await fromGithub(encodeURIComponent(username.value));
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data: data.value }));
  } catch {
    failed.value = true;
  }
});

const langTotal = computed(() => (data.value?.languages || []).reduce((n, l) => n + l.count, 0));
const topLangs = computed(() => (data.value?.languages || []).slice(0, 6));
const chartUrl = computed(() => `https://ghchart.rshah.org/38bdf8/${encodeURIComponent(username.value)}`);
const chartOk = ref(true);
const chartReady = ref(false);
</script>

<template>
  <div v-reveal class="gh card">
    <div class="gh-head">
      <h3><i class="fa-brands fa-github"></i> {{ t('github.title') }}</h3>
      <a v-if="data" class="mono gh-user" :href="data.user.url" target="_blank" rel="noopener">@{{ data.user.login }}</a>
    </div>

    <p v-if="failed" class="gh-error">{{ t('github.error') }}</p>
    <div v-else-if="!data" class="gh-loading"><span class="spinner"></span></div>

    <template v-else>
      <div class="gh-stats">
        <div><b>{{ data.user.repos }}</b><span>{{ t('github.repos') }}</span></div>
        <div><b>{{ data.stars }}</b><span>{{ t('github.stars') }}</span></div>
        <div><b>{{ data.user.followers }}</b><span>{{ t('github.followers') }}</span></div>
      </div>

      <div v-if="topLangs.length" class="gh-langs">
        <small>{{ t('github.languages') }}</small>
        <div class="gh-langbar">
          <i
            v-for="l in topLangs"
            :key="l.name"
            :style="{ width: (l.count / langTotal) * 100 + '%', background: LANG_COLORS[l.name] || '#7dd3fc' }"
            :title="`${l.name}: ${l.count}`"
          ></i>
        </div>
        <ul class="gh-legend">
          <li v-for="l in topLangs" :key="l.name"><span :style="{ background: LANG_COLORS[l.name] || '#7dd3fc' }"></span>{{ l.name }}</li>
        </ul>
      </div>

      <div class="gh-recent">
        <small>{{ t('github.recent') }}</small>
        <a v-for="r in data.recent" :key="r.name" :href="r.url" target="_blank" rel="noopener" class="gh-repo">
          <span class="gh-repo-name mono"><i class="fa-regular fa-folder"></i> {{ r.name }}</span>
          <span class="gh-repo-desc">{{ r.description }}</span>
          <span class="gh-repo-meta">
            <span v-if="r.language"><i class="dot" :style="{ background: LANG_COLORS[r.language] || '#7dd3fc' }"></i>{{ r.language }}</span>
            <span v-if="r.stars"><i class="fa-regular fa-star"></i> {{ r.stars }}</span>
            <span>{{ t('github.updated', { when: formatDate(r.pushedAt, { month: 'short', year: 'numeric' }) }) }}</span>
          </span>
        </a>
      </div>

      <div v-if="chartOk" class="gh-chart">
        <small>{{ t('github.chart') }}</small>
        <img :src="chartUrl" :alt="t('github.chart')" loading="lazy" :class="{ ready: chartReady }" @load="chartReady = true" @error="chartOk = false" />
      </div>
    </template>
  </div>
</template>
