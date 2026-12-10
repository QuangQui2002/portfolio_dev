<script setup>
/* =====================================================================
 *  Chatbot "Hỏi về mình" — trả lời dựa trên CV (backend gọi Claude API)
 *  Chỉ hiện khi backend bật tính năng chat. Câu trả lời hiện dần (stream SSE).
 * ===================================================================== */
import { ref, computed, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { ui, profile } from '@/store.js';
import { track } from '@/lib/track.js';
import { t } from '@/i18n/index.js';

const router = useRouter();
const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');
const messages = ref([]); // { role: 'user' | 'assistant', content }
const input = ref('');
const busy = ref(false);
const listEl = ref(null);
const inputEl = ref(null);
let controller = null;

const suggestions = computed(() => t('chat.suggestions'));

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** Markdown tối giản: **đậm**, `code`, gạch đầu dòng, link nội bộ /projects/... và link http(s) */
function render(text) {
  let h = esc(text);
  h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|\/[^\s)]*)\)/g, '<a href="$2">$1</a>');
  h = h.replace(/(^|[\s(])(\/(?:projects|blog|services|contact|cv|uses|now|about|skills|experience)(?:\/[\w-]+)?)/g, '$1<a href="$2">$2</a>');
  h = h.replace(/(^|\n)[-•]\s+(.+)/g, '$1<span class="li">$2</span>');
  return h.replace(/\n/g, '<br>');
}

async function scrollDown() {
  await nextTick();
  if (listEl.value) listEl.value.scrollTop = listEl.value.scrollHeight;
}

watch(
  () => ui.chat,
  async (open) => {
    if (open) {
      await nextTick();
      inputEl.value?.focus();
      scrollDown();
    }
  }
);

async function ask(text) {
  const q = (text ?? input.value).trim();
  if (!q || busy.value) return;
  input.value = '';
  messages.value.push({ role: 'user', content: q });
  const answer = { role: 'assistant', content: '', error: '' };
  messages.value.push(answer);
  const reply = messages.value[messages.value.length - 1]; // bản reactive
  busy.value = true;
  scrollDown();
  track('chat');

  controller = new AbortController();
  try {
    const history = messages.value.slice(0, -1).filter((m) => !m.error && m.content).map(({ role, content }) => ({ role, content }));
    const res = await fetch(`${BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: history }),
      signal: controller.signal,
    });
    if (!res.ok || !res.body) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || t('chat.error'));
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const events = buf.split('\n\n');
      buf = events.pop();
      for (const ev of events) {
        const line = ev.split('\n').find((l) => l.startsWith('data: '));
        if (!line) continue;
        const data = JSON.parse(line.slice(6));
        if (data.t) reply.content += data.t;
        if (data.error) reply.error = data.error;
      }
      scrollDown();
    }
    if (!reply.content && !reply.error) reply.error = t('chat.error');
  } catch (err) {
    if (err.name !== 'AbortError') reply.error = err.message || t('chat.error');
  } finally {
    busy.value = false;
    controller = null;
    scrollDown();
  }
}

function reset() {
  controller?.abort();
  messages.value = [];
}

function onClick(e) {
  const a = e.target.closest('a');
  const href = a?.getAttribute('href');
  if (href?.startsWith('/')) {
    e.preventDefault();
    router.push(href);
    if (window.innerWidth < 640) ui.chat = false;
  } else if (a) a.target = '_blank';
}
</script>

<template>
  <button class="chat-fab" :class="{ open: ui.chat }" :aria-label="t('chat.open')" :title="t('chat.open')" @click="ui.chat = !ui.chat">
    <i class="fa-solid" :class="ui.chat ? 'fa-xmark' : 'fa-comments'"></i>
    <span v-if="!ui.chat" class="chat-fab-label">{{ t('chat.open') }}</span>
  </button>

  <section v-if="ui.chat" class="chat-panel" role="dialog" :aria-label="t('chat.title', { name: profile.shortName })">
    <header class="chat-head">
      <div>
        <b><i class="fa-solid fa-robot"></i> {{ t('chat.title', { name: profile.shortName }) }}</b>
        <small>{{ t('chat.hint') }}</small>
      </div>
      <button v-if="messages.length" class="chat-icon" :title="t('chat.clear')" @click="reset"><i class="fa-solid fa-rotate-left"></i></button>
      <button class="chat-icon" :title="t('common.close')" @click="ui.chat = false"><i class="fa-solid fa-xmark"></i></button>
    </header>

    <div ref="listEl" class="chat-list" @click="onClick">
      <div v-if="!messages.length" class="chat-suggest">
        <button v-for="s in suggestions" :key="s" @click="ask(s)">{{ s }}</button>
      </div>
      <div v-for="(m, i) in messages" :key="i" class="chat-msg" :class="m.role">
        <span v-if="m.role === 'user'">{{ m.content }}</span>
        <template v-else>
          <span v-if="m.content" v-html="render(m.content)"></span>
          <span v-else-if="!m.error" class="chat-typing"><i></i><i></i><i></i></span>
          <span v-if="m.error" class="chat-error">{{ m.error }}</span>
        </template>
      </div>
    </div>

    <form class="chat-input" @submit.prevent="ask()">
      <input ref="inputEl" v-model="input" maxlength="1000" :placeholder="t('chat.placeholder')" :disabled="busy" />
      <button class="btn btn-primary btn-sm" :disabled="busy || !input.trim()" :aria-label="t('chat.send')"><i class="fa-solid fa-paper-plane"></i></button>
    </form>
  </section>
</template>
