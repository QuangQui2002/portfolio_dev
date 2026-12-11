/* =====================================================================
 *  Admin panel — Vue 3 (CDN, không cần build)
 *  Gọi API của backend: /api/auth/*, /api/admin/*
 * ===================================================================== */
import { createApp, reactive, ref, computed, onMounted, watch } from 'https://unpkg.com/vue@3.5.13/dist/vue.esm-browser.prod.js';

/* ---------------------------------------------------------------------
 *  Store + API
 * ------------------------------------------------------------------- */
const TOKEN_KEY = 'cv_admin_token';
const store = reactive({
  token: localStorage.getItem(TOKEN_KEY) || '',
  user: '',
  toasts: [],
  unread: 0,
  blog: false, // blog có đang bật không (show.blog trong cv-data.js)
  guestbook: false, // sổ lưu bút có đang bật không
});

function setToken(t) {
  store.token = t || '';
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

let toastId = 0;
function notify(text, type = 'ok') {
  const id = ++toastId;
  store.toasts.push({ id, text, type });
  setTimeout(() => (store.toasts = store.toasts.filter((t) => t.id !== id)), 3500);
}

async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {};
  if (store.token) headers.Authorization = `Bearer ${store.token}`;
  let payload;
  if (form) payload = form;
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }
  const res = await fetch(`/api${path}`, { method, headers, body: payload });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== '/auth/login') {
    setToken('');
    throw new Error(data.error || 'Phiên đăng nhập đã hết hạn');
  }
  if (!res.ok) throw new Error(data.error || `Lỗi ${res.status}`);
  return data;
}

/** Chạy hàm async, tự báo lỗi bằng toast */
async function attempt(fn, okMsg) {
  try {
    const r = await fn();
    if (okMsg) notify(okMsg);
    return r;
  } catch (e) {
    notify(e.message, 'err');
    return undefined;
  }
}

const listToText = (v) => (Array.isArray(v) ? v.join('\n') : v || '');
const MAX_MB = 5;

/* ---------------------------------------------------------------------
 *  Cấu hình các form
 * ------------------------------------------------------------------- */
const POST_FIELDS = [
  { key: 'title', label: 'Tiêu đề', required: true, wide: true },
  { key: 'summary', label: 'Tóm tắt', type: 'textarea', wide: true, rows: 2, hint: 'Hiện ở danh sách bài viết và khi chia sẻ link' },
  { key: 'content', label: 'Nội dung (Markdown)', type: 'textarea', wide: true, rows: 16, image: 'markdown', hint: '## Tiêu đề, **đậm**, `code`, ```khối code```, [link](https://...)' },
  { key: 'cover', label: 'Ảnh bìa', type: 'url', wide: true, image: 'url', placeholder: 'Bấm "Tải ảnh lên" hoặc dán link https://...' },
  { key: 'tags', label: 'Thẻ', type: 'list', rows: 3, hint: 'Mỗi dòng một thẻ' },
  { key: 'slug', label: 'Đường dẫn', placeholder: 'tự tạo từ tiêu đề', hint: '/blog/<đường-dẫn>' },
  { key: 'lang', label: 'Ngôn ngữ', type: 'select', options: [{ value: 'vi', label: 'Tiếng Việt' }, { value: 'en', label: 'English' }] },
  { key: 'published_at', label: 'Ngày đăng', type: 'date', hint: 'Bỏ trống = hôm nay' },
  { key: 'published', label: 'Đăng công khai', type: 'bool' },
];
const NEW_POST = { title: '', summary: '', content: '', tags: '', slug: '', cover: '', lang: 'vi', published_at: '', published: false };

/** Bài viết trong database → dữ liệu cho form (mảng thẻ → nhiều dòng) */
function toModel(row) {
  const m = { ...NEW_POST };
  if (!row) return m;
  for (const f of POST_FIELDS) if (f.key in row) m[f.key] = f.type === 'list' ? listToText(row[f.key]) : row[f.key] ?? '';
  m.published_at = String(m.published_at || '').slice(0, 10);
  return m;
}

/* ---------------------------------------------------------------------
 *  Components
 * ------------------------------------------------------------------- */
const FieldForm = {
  props: { fields: Array, model: Object },
  setup(props) {
    const uploading = ref('');
    /** Tải ảnh lên rồi điền link (ảnh bìa) hoặc chèn vào cuối nội dung Markdown */
    async function pick(f, e) {
      const file = e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (file.size > MAX_MB * 1024 * 1024) return notify(`Ảnh vượt quá ${MAX_MB}MB`, 'err');
      const form = new FormData();
      form.append('image', file);
      uploading.value = f.key;
      const r = await attempt(() => api('/admin/uploads', { method: 'POST', form }), 'Đã tải ảnh lên');
      uploading.value = '';
      if (!r) return;
      if (f.image === 'markdown') props.model[f.key] = `${props.model[f.key].trimEnd()}\n\n![Mô tả ảnh](${r.url})\n`;
      else props.model[f.key] = r.url;
    }
    return { uploading, pick };
  },
  template: `
    <div class="form-grid">
      <template v-for="f in fields" :key="f.key">
        <label v-if="f.type === 'bool'" class="field check">
          <input type="checkbox" v-model="model[f.key]" /> <span>{{ f.label }}</span>
        </label>
        <div v-else class="field" :class="{ wide: f.wide }">
          <span class="lbl lbl-row">
            <label :for="'f-' + f.key">{{ f.label }}<em v-if="f.required">*</em></label>
            <label v-if="f.image" class="btn btn-sm upload-btn">
              <i class="fa-solid fa-image"></i> {{ uploading === f.key ? 'Đang tải...' : (f.image === 'markdown' ? 'Chèn ảnh' : 'Tải ảnh lên') }}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden :disabled="!!uploading" @change="pick(f, $event)" />
            </label>
          </span>
          <textarea v-if="f.type === 'list' || f.type === 'textarea'" :id="'f-' + f.key" v-model="model[f.key]" :rows="f.rows || 4" :placeholder="f.placeholder"></textarea>
          <select v-else-if="f.type === 'select'" :id="'f-' + f.key" v-model="model[f.key]">
            <option v-for="o in f.options" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
          <input v-else :id="'f-' + f.key" :type="f.type || 'text'" v-model="model[f.key]" :placeholder="f.placeholder" :required="f.required" />
          <img v-if="f.image === 'url' && model[f.key]" :src="model[f.key]" alt="" class="cover-preview" />
          <small v-if="f.hint">{{ f.hint }}</small>
        </div>
      </template>
    </div>`,
};

const Drawer = {
  props: { title: String },
  emits: ['close'],
  template: `
    <div class="drawer-wrap" @keydown.esc="$emit('close')">
      <div class="drawer-bg" @click="$emit('close')"></div>
      <aside class="drawer">
        <div class="drawer-head">
          <h2>{{ title }}</h2>
          <button class="icon-btn" @click="$emit('close')" aria-label="Đóng"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <slot />
      </aside>
    </div>`,
};

/* ---------- Đăng nhập ---------- */
const LoginView = {
  emits: ['done'],
  setup(_, { emit }) {
    const form = reactive({ username: '', password: '' });
    const error = ref('');
    const loading = ref(false);
    async function submit() {
      error.value = '';
      loading.value = true;
      try {
        const r = await api('/auth/login', { method: 'POST', body: form });
        setToken(r.token);
        store.user = r.username;
        emit('done');
      } catch (e) {
        error.value = e.message;
      } finally {
        loading.value = false;
      }
    }
    return { form, error, loading, submit };
  },
  template: `
    <div class="login">
      <form class="login-card" @submit.prevent="submit">
        <span class="login-logo">&lt;Q/&gt; admin</span>
        <h1>Đăng nhập quản trị</h1>
        <p>Tin nhắn và thống kê website</p>
        <label class="field"><span class="lbl">Tài khoản</span><input v-model="form.username" autocomplete="username" required autofocus /></label>
        <label class="field"><span class="lbl">Mật khẩu</span><input v-model="form.password" type="password" autocomplete="current-password" required /></label>
        <div class="err" v-if="error">{{ error }}</div>
        <button class="btn btn-primary" :disabled="loading"><i class="fa-solid fa-right-to-bracket"></i> {{ loading ? 'Đang kiểm tra...' : 'Đăng nhập' }}</button>
      </form>
    </div>`,
};

/* ---------- Tổng quan ---------- */
const DashboardView = {
  setup() {
    const stats = ref(null);
    const an = ref(null);
    const days = ref(30);
    const loadAnalytics = async () => (an.value = await attempt(() => api(`/admin/analytics?days=${days.value}`)));
    onMounted(async () => {
      stats.value = await attempt(() => api('/admin/stats'));
      if (stats.value) store.unread = stats.value.unread;
      loadAnalytics();
    });
    watch(days, loadAnalytics);
    const maxDaily = computed(() => Math.max(1, ...(an.value?.daily || []).map((d) => d.count)));
    return { store, stats, an, days, maxDaily };
  },
  template: `
    <div>
      <div class="page-head"><div><h1>Tổng quan</h1><p>Chào mừng quay lại 👋</p></div>
        <div class="actions">
          <a class="btn" href="/" target="_blank"><i class="fa-solid fa-arrow-up-right-from-square"></i> Xem website</a>
          <a class="btn btn-primary" href="/cv" target="_blank"><i class="fa-solid fa-file-pdf"></i> Xuất CV</a>
        </div>
      </div>
      <div class="stats" v-if="stats">
        <div v-if="store.blog" class="stat"><b>{{ stats.posts }}</b><span>Bài viết ({{ stats.drafts }} nháp)</span></div>
        <div class="stat"><b>{{ stats.messages }}</b><span>Tin nhắn ({{ stats.unread }} chưa đọc)</span></div>
        <div v-if="store.guestbook" class="stat"><b>{{ stats.guestbook }}</b><span>Lời nhắn sổ lưu bút</span></div>
      </div>

      <div class="panel" v-if="an">
        <h2><i class="fa-solid fa-chart-line"></i> Thống kê truy cập
          <select v-model.number="days" class="mini-select">
            <option :value="7">7 ngày</option><option :value="30">30 ngày</option><option :value="90">90 ngày</option>
          </select>
        </h2>
        <div class="stats">
          <div class="stat"><b>{{ an.totals.views }}</b><span>Lượt xem trang</span></div>
          <div class="stat"><b>{{ an.totals.quotes }}</b><span>Yêu cầu báo giá</span></div>
          <div class="stat"><b>{{ an.totals.chats }}</b><span>Câu hỏi chatbot</span></div>
        </div>
        <div class="bars" :title="'Lượt xem mỗi ngày'">
          <div v-for="d in an.daily" :key="d.date" class="bar" :style="{ height: (d.count / maxDaily * 100) + '%' }" :title="d.date + ': ' + d.count"></div>
        </div>
        <div class="tops">
          <div><h3>Trang xem nhiều</h3><ol><li v-for="t in an.topPages" :key="t.key"><span class="mono">{{ t.key }}</span><b>{{ t.count }}</b></li></ol><p v-if="!an.topPages.length" class="muted">Chưa có dữ liệu</p></div>
          <div><h3>Dự án được xem</h3><ol><li v-for="t in an.topProjects" :key="t.key"><span class="mono">{{ t.key }}</span><b>{{ t.count }}</b></li></ol><p v-if="!an.topProjects.length" class="muted">Chưa có dữ liệu</p></div>
          <div><h3>Đến từ</h3><ol><li v-for="t in an.topReferrers" :key="t.key"><span class="mono">{{ t.key }}</span><b>{{ t.count }}</b></li></ol><p v-if="!an.topReferrers.length" class="muted">Chưa có dữ liệu</p></div>
        </div>
      </div>
      <div class="panel">
        <h2><i class="fa-solid fa-lightbulb"></i> Hướng dẫn nhanh</h2>
        <ul class="hint-list">
          <li v-if="store.blog"><b>Blog</b>: viết bài bằng Markdown, lưu nháp trước rồi bật <b>Đăng công khai</b> khi xong.</li>
          <li><b>Tin nhắn</b>: liên hệ và yêu cầu báo giá gửi từ website.</li>
          <li><b>Xuất CV</b>: mở bản CV A4 để tải PDF hoặc in (có tiếng Việt và tiếng Anh). Chỉ bạn mở được sau khi đăng nhập.</li>
          <li>Hồ sơ, kinh nghiệm, kỹ năng, dự án: sửa trong <code>frontend/src/data/cv-data.js</code> rồi push lên GitHub.</li>
        </ul>
      </div>
    </div>`,
};

/* ---------- Blog ---------- */
const PostsView = {
  components: { FieldForm, Drawer },
  setup() {
    const items = ref([]);
    const editing = ref(null); // { id?, model }
    const saving = ref(false);
    const loading = ref(true);

    async function load() {
      items.value = (await attempt(() => api('/admin/posts'))) || [];
      loading.value = false;
    }
    const add = () => (editing.value = { model: toModel() });
    const edit = (row) => (editing.value = { id: row.id, model: toModel(row) });

    async function save() {
      saving.value = true;
      const { id, model } = editing.value;
      const r = await attempt(() => api(id ? `/admin/posts/${id}` : '/admin/posts', { method: id ? 'PUT' : 'POST', body: model }), 'Đã lưu ✔');
      saving.value = false;
      if (r) {
        editing.value = null;
        load();
      }
    }
    async function toggle(row) {
      const r = await attempt(
        () => api(`/admin/posts/${row.id}`, { method: 'PUT', body: { published: !row.published, published_at: row.published_at || '' } }),
        row.published ? 'Đã chuyển về nháp' : 'Đã đăng ✔'
      );
      if (r) Object.assign(row, r);
    }
    async function remove(row) {
      if (!confirm(`Xoá bài "${row.title}"?`)) return;
      if ((await attempt(() => api(`/admin/posts/${row.id}`, { method: 'DELETE' }), 'Đã xoá')) !== undefined) load();
    }
    const day = (s) => (s ? new Date(s).toLocaleDateString('vi-VN') : '');
    onMounted(load);
    return { POST_FIELDS, items, editing, saving, loading, add, edit, save, toggle, remove, day };
  },
  template: `
    <div>
      <div class="page-head"><div><h1>Blog</h1><p>Viết bằng Markdown. Bài nháp không hiện trên website.</p></div>
        <div class="actions"><button class="btn btn-primary" @click="add"><i class="fa-solid fa-plus"></i> Viết bài mới</button></div>
      </div>
      <div v-if="loading" class="empty">Đang tải...</div>
      <div v-else-if="!items.length" class="empty">Chưa có bài viết nào. Bấm "Viết bài mới" để bắt đầu.</div>
      <div v-else class="list">
        <div class="row" v-for="row in items" :key="row.id">
          <div class="row-main">
            <div class="row-title">{{ row.title }} <span class="chip" :class="row.published ? 'ok' : 'off'">{{ row.published ? 'đã đăng' : 'nháp' }}</span></div>
            <div class="row-sub">{{ [day(row.published_at), '/blog/' + row.slug, (row.tags || []).join(', ')].filter(Boolean).join(' · ') }}</div>
          </div>
          <div class="row-actions">
            <a v-if="row.published" class="icon-btn" :href="'/blog/' + row.slug" target="_blank" title="Xem trên website"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>
            <button class="icon-btn" @click="toggle(row)" :title="row.published ? 'Chuyển về nháp' : 'Đăng công khai'"><i class="fa-solid" :class="row.published ? 'fa-eye-slash' : 'fa-upload'"></i></button>
            <button class="icon-btn" @click="edit(row)" title="Sửa"><i class="fa-solid fa-pen"></i></button>
            <button class="icon-btn danger" @click="remove(row)" title="Xoá"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>
      </div>

      <Drawer v-if="editing" :title="editing.id ? 'Sửa bài viết' : 'Viết bài mới'" @close="editing = null">
        <form @submit.prevent="save">
          <FieldForm :fields="POST_FIELDS" :model="editing.model" />
          <div class="form-actions">
            <button type="button" class="btn" @click="editing = null">Huỷ</button>
            <button class="btn btn-primary" :disabled="saving"><i class="fa-solid fa-floppy-disk"></i> {{ saving ? 'Đang lưu...' : 'Lưu' }}</button>
          </div>
        </form>
      </Drawer>
    </div>`,
};

/* ---------- Tin nhắn ---------- */
const MessagesView = {
  setup() {
    const items = ref([]);
    const loading = ref(true);
    async function load() {
      items.value = (await attempt(() => api('/admin/messages'))) || [];
      store.unread = items.value.filter((m) => !m.is_read).length;
      loading.value = false;
    }
    async function toggle(m) {
      const r = await attempt(() => api(`/admin/messages/${m.id}`, { method: 'PUT', body: { is_read: !m.is_read } }));
      if (r) {
        m.is_read = r.is_read;
        store.unread = items.value.filter((x) => !x.is_read).length;
      }
    }
    async function remove(m) {
      if (!confirm('Xoá tin nhắn này?')) return;
      if ((await attempt(() => api(`/admin/messages/${m.id}`, { method: 'DELETE' }), 'Đã xoá')) !== undefined) load();
    }
    const when = (s) => new Date(s).toLocaleString('vi-VN');
    const reply = (m) => `mailto:${m.email}?subject=${encodeURIComponent('Re: Liên hệ từ portfolio')}`;
    const META_LABELS = { company: 'Công ty', service: 'Dịch vụ', budget: 'Ngân sách', timeline: 'Thời gian', phone: 'Điện thoại' };
    onMounted(load);
    return { items, loading, toggle, remove, when, reply, META_LABELS };
  },
  template: `
    <div>
      <div class="page-head"><div><h1>Tin nhắn</h1><p>Gửi từ form liên hệ và báo giá trên website</p></div></div>
      <div v-if="loading" class="empty">Đang tải...</div>
      <div v-else-if="!items.length" class="empty">Chưa có tin nhắn nào.</div>
      <div v-else class="list">
        <div class="msg" v-for="m in items" :key="m.id" :class="{ unread: !m.is_read }">
          <div class="msg-head">
            <b>{{ m.name }}</b> <span class="mono" style="color:var(--sky-300);font-size:13px">{{ m.email }}</span>
            <span v-if="m.type === 'quote'" class="chip warn">báo giá</span>
            <span v-if="!m.is_read" class="chip ok">mới</span>
            <span class="when">{{ when(m.created_at) }}</span>
          </div>
          <div v-if="m.meta && Object.keys(m.meta).length" class="msg-meta">
            <span v-for="(v, k) in m.meta" :key="k"><small>{{ META_LABELS[k] || k }}</small> {{ v }}</span>
          </div>
          <div class="msg-body">{{ m.message }}</div>
          <div class="msg-actions">
            <a class="btn btn-sm" :href="reply(m)"><i class="fa-solid fa-reply"></i> Trả lời</a>
            <button class="btn btn-sm" @click="toggle(m)"><i class="fa-solid" :class="m.is_read ? 'fa-envelope' : 'fa-envelope-open'"></i> {{ m.is_read ? 'Đánh dấu chưa đọc' : 'Đánh dấu đã đọc' }}</button>
            <button class="btn btn-sm btn-danger" @click="remove(m)"><i class="fa-solid fa-trash"></i> Xoá</button>
          </div>
        </div>
      </div>
    </div>`,
};

/* ---------- Sổ lưu bút ---------- */
const GuestbookView = {
  setup() {
    const items = ref([]);
    const loading = ref(true);
    async function load() {
      items.value = (await attempt(() => api('/admin/guestbook'))) || [];
      loading.value = false;
    }
    async function toggle(g) {
      const r = await attempt(() => api(`/admin/guestbook/${g.id}`, { method: 'PUT', body: { is_hidden: !g.is_hidden } }));
      if (r) g.is_hidden = r.is_hidden;
    }
    async function remove(g) {
      if (!confirm('Xoá lời nhắn này?')) return;
      if ((await attempt(() => api(`/admin/guestbook/${g.id}`, { method: 'DELETE' }), 'Đã xoá')) !== undefined) load();
    }
    const when = (s) => new Date(s).toLocaleString('vi-VN');
    onMounted(load);
    return { items, loading, toggle, remove, when };
  },
  template: `
    <div>
      <div class="page-head"><div><h1>Sổ lưu bút</h1><p>Lời nhắn của khách (đăng nhập bằng GitHub). Ẩn hoặc xoá lời nhắn không phù hợp.</p></div></div>
      <div v-if="loading" class="empty">Đang tải...</div>
      <div v-else-if="!items.length" class="empty">Chưa có lời nhắn nào.</div>
      <div v-else class="list">
        <div class="msg" v-for="g in items" :key="g.id" :class="{ dim: g.is_hidden }">
          <div class="msg-head">
            <img :src="g.avatar" alt="" class="gb-avatar" />
            <b>{{ g.name }}</b> <a class="mono" :href="'https://github.com/' + g.username" target="_blank" style="color:var(--sky-300);font-size:13px">@{{ g.username }}</a>
            <span v-if="g.is_hidden" class="chip">đang ẩn</span>
            <span class="when">{{ when(g.created_at) }}</span>
          </div>
          <div class="msg-body">{{ g.message }}</div>
          <div class="msg-actions">
            <button class="btn btn-sm" @click="toggle(g)"><i class="fa-solid" :class="g.is_hidden ? 'fa-eye' : 'fa-eye-slash'"></i> {{ g.is_hidden ? 'Hiện lại' : 'Ẩn' }}</button>
            <button class="btn btn-sm btn-danger" @click="remove(g)"><i class="fa-solid fa-trash"></i> Xoá</button>
          </div>
        </div>
      </div>
    </div>`,
};

/* ---------------------------------------------------------------------
 *  App + điều hướng theo hash (#/posts ...)
 * ------------------------------------------------------------------- */
const NAV = [
  { id: 'dashboard', label: 'Tổng quan', icon: 'fa-solid fa-gauge' },
  { id: 'posts', label: 'Blog', icon: 'fa-solid fa-pen-nib' },
  { id: 'messages', label: 'Tin nhắn', icon: 'fa-solid fa-envelope' },
  { id: 'guestbook', label: 'Sổ lưu bút', icon: 'fa-solid fa-book-open' },
];

const App = {
  components: { LoginView, DashboardView, PostsView, MessagesView, GuestbookView },
  setup() {
    const ready = ref(false);
    const view = ref('dashboard');
    const menuOpen = ref(false);
    const readHash = () => {
      const id = location.hash.replace(/^#\/?/, '');
      view.value = NAV.some((n) => n.id === id) ? id : 'dashboard';
      menuOpen.value = false;
    };
    window.addEventListener('hashchange', readHash);
    readHash();

    const disabled = ref(false);
    onMounted(async () => {
      // Server đang chạy DATA_SOURCE=static → trang quản trị tắt
      try {
        const h = await api('/config');
        store.blog = !!h.features?.posts;
        store.guestbook = !!h.features?.guestbook;
        if (h.dataSource !== 'supabase') {
          disabled.value = true;
          ready.value = true;
          return;
        }
      } catch {
        /* bỏ qua — các bước sau sẽ báo lỗi */
      }
      if (store.token) {
        try {
          const me = await api('/auth/me');
          store.user = me.username;
          api('/admin/stats').then((s) => (store.unread = s.unread)).catch(() => {});
        } catch {
          setToken('');
        }
      }
      ready.value = true;
    });

    const logout = () => {
      setToken('');
      store.user = '';
    };
    const onLogin = () => api('/admin/stats').then((s) => (store.unread = s.unread)).catch(() => {});
    const nav = computed(() => NAV.filter((n) => (n.id !== 'posts' || store.blog) && (n.id !== 'guestbook' || store.guestbook)));
    // Mở link của mục đang tắt (vd #/posts) → về Tổng quan
    const current = computed(() => (nav.value.some((n) => n.id === view.value) ? view.value : 'dashboard'));
    return { store, ready, disabled, view: current, menuOpen, nav, logout, onLogin };
  },
  template: `
    <div v-if="!ready" class="boot-screen"><div class="spinner"></div></div>
    <div v-else-if="disabled" class="login">
      <div class="login-card">
        <span class="login-logo">&lt;Q/&gt; admin</span>
        <h1>Trang quản trị đang tắt</h1>
        <p>Để bật, đặt biến môi trường <span class="mono">DATA_SOURCE=supabase</span> cùng các khoá Supabase, rồi khởi động lại server.</p>
        <a class="btn btn-primary" href="/"><i class="fa-solid fa-arrow-left"></i> Về trang chủ</a>
      </div>
    </div>
    <LoginView v-else-if="!store.token" @done="onLogin" />
    <div v-else class="shell">
      <nav class="side" :class="{ open: menuOpen }">
        <div class="side-brand"><span class="mono">&lt;Q/&gt;</span> Quản trị website</div>
        <a v-for="n in nav" :key="n.id" :href="'#/' + n.id" :class="{ active: view === n.id }">
          <i :class="n.icon"></i> {{ n.label }}
          <span v-if="n.id === 'messages' && store.unread" class="badge">{{ store.unread }}</span>
        </a>
        <a href="/cv" target="_blank"><i class="fa-solid fa-file-pdf"></i> Xuất CV</a>
        <div class="side-foot">
          <div class="side-user">Đăng nhập: <b>{{ store.user }}</b></div>
          <a href="/" target="_blank"><i class="fa-solid fa-globe"></i> Xem website</a>
          <a href="#" @click.prevent="logout"><i class="fa-solid fa-right-from-bracket"></i> Đăng xuất</a>
        </div>
      </nav>
      <main class="main">
        <div class="mobile-bar">
          <button class="icon-btn" @click="menuOpen = !menuOpen"><i class="fa-solid fa-bars"></i></button>
          <b>Quản trị website</b>
        </div>
        <DashboardView v-if="view === 'dashboard'" />
        <PostsView v-else-if="view === 'posts'" />
        <MessagesView v-else-if="view === 'messages'" />
        <GuestbookView v-else-if="view === 'guestbook'" />
      </main>
    </div>
    <div class="toasts">
      <div v-for="t in store.toasts" :key="t.id" class="toast" :class="t.type">
        <i class="fa-solid" :class="t.type === 'err' ? 'fa-circle-exclamation' : 'fa-circle-check'"></i> {{ t.text }}
      </div>
    </div>`,
};

createApp(App).mount('#app');
