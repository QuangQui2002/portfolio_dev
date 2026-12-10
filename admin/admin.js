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
const FIELDS = {
  experiences: [
    { key: 'role', label: 'Vị trí', required: true, placeholder: 'Software Engineer' },
    { key: 'company', label: 'Công ty', placeholder: 'Tên công ty (có thể để trống)' },
    { key: 'period', label: 'Thời gian', placeholder: '10/2023 – Hiện tại' },
    { key: 'is_current', label: 'Đang làm tại đây', type: 'bool' },
    { key: 'points', label: 'Mô tả công việc', type: 'list', wide: true, rows: 5, hint: 'Mỗi dòng là một ý' },
  ],
  educations: [
    { key: 'school', label: 'Trường', required: true, placeholder: 'Đại học ...' },
    { key: 'major', label: 'Chuyên ngành', placeholder: 'Công nghệ thông tin' },
    { key: 'period', label: 'Thời gian', placeholder: '2020 – 2023' },
    { key: 'is_current', label: 'Đang học', type: 'bool' },
  ],
  skills: [
    { key: 'name', label: 'Nhóm kỹ năng', required: true, placeholder: 'Frontend' },
    { key: 'icon', label: 'Icon (Font Awesome)', type: 'icon', placeholder: 'fa-solid fa-code', hint: 'Tra icon tại fontawesome.com/icons' },
    { key: 'description', label: 'Mô tả ngắn', wide: true },
    { key: 'items', label: 'Công nghệ', type: 'list', wide: true, rows: 5, hint: 'Mỗi dòng một công nghệ' },
  ],
  projects: [
    { key: 'name', label: 'Tên dự án', required: true },
    { key: 'language', label: 'Ngôn ngữ chính', placeholder: 'JavaScript' },
    { key: 'description', label: 'Mô tả', type: 'textarea', wide: true, rows: 3 },
    { key: 'highlights', label: 'Điểm nổi bật', type: 'list', wide: true, rows: 4, hint: 'Mỗi dòng một ý' },
    { key: 'tech', label: 'Công nghệ', type: 'list', rows: 4, hint: 'Mỗi dòng một công nghệ' },
    { key: 'slug', label: 'Slug (tên thư mục ảnh)', placeholder: 'tự tạo từ tên', hint: 'Chỉ chữ thường, số, dấu _' },
    { key: 'github', label: 'Link GitHub', type: 'url', placeholder: 'https://github.com/...' },
    { key: 'demo', label: 'Link demo', type: 'url', placeholder: 'https://...' },
    { key: 'in_cv', label: 'Đưa vào CV PDF', type: 'bool' },
    { key: 'is_visible', label: 'Hiển thị trên website', type: 'bool' },
    // Trang case study /projects/<slug>
    { key: 'role', label: 'Vai trò của bạn', placeholder: 'Full-Stack Developer (làm một mình)' },
    { key: 'duration', label: 'Thời gian', placeholder: '3 tháng · 2024' },
    { key: 'team', label: 'Quy mô nhóm', placeholder: '1 người / 3 người' },
    { key: 'problem', label: 'Bài toán', type: 'textarea', wide: true, rows: 3, hint: 'Khách hàng / người dùng gặp vấn đề gì?' },
    { key: 'solution', label: 'Giải pháp & kiến trúc', type: 'textarea', wide: true, rows: 3 },
    { key: 'challenges', label: 'Khó khăn & cách xử lý', type: 'list', wide: true, rows: 3, hint: 'Mỗi dòng: Khó khăn — Cách giải quyết' },
    { key: 'results', label: 'Kết quả', type: 'list', rows: 3, hint: 'Mỗi dòng một kết quả (nên có số liệu)' },
    { key: 'lessons', label: 'Bài học rút ra', type: 'list', rows: 3, hint: 'Mỗi dòng một ý' },
  ],
  posts: [
    { key: 'title', label: 'Tiêu đề', required: true, wide: true },
    { key: 'summary', label: 'Tóm tắt', type: 'textarea', wide: true, rows: 2, hint: 'Hiện ở danh sách bài viết và khi chia sẻ link' },
    { key: 'content', label: 'Nội dung (Markdown)', type: 'textarea', wide: true, rows: 16, hint: '## Tiêu đề, **đậm**, `code`, ```khối code```, [link](https://...)' },
    { key: 'tags', label: 'Thẻ', type: 'list', rows: 3, hint: 'Mỗi dòng một thẻ' },
    { key: 'slug', label: 'Slug (đường dẫn)', placeholder: 'tự tạo từ tiêu đề', hint: '/blog/<slug>' },
    { key: 'cover', label: 'Ảnh bìa (URL)', type: 'url', placeholder: 'https://...' },
    { key: 'lang', label: 'Ngôn ngữ (vi / en)', placeholder: 'vi' },
    { key: 'published_at', label: 'Ngày đăng', placeholder: 'YYYY-MM-DD (bỏ trống = hôm nay)' },
    { key: 'published', label: 'Đăng công khai', type: 'bool' },
  ],
};

const DEFAULTS = {
  experiences: { role: '', company: '', period: '', is_current: false, points: '' },
  educations: { school: '', major: '', period: '', is_current: false },
  skills: { name: '', icon: 'fa-solid fa-code', description: '', items: '' },
  projects: {
    name: '', language: '', description: '', highlights: '', tech: '', slug: '', github: '', demo: '', in_cv: true, is_visible: true,
    role: '', duration: '', team: '', problem: '', solution: '', challenges: '', results: '', lessons: '',
  },
  posts: { title: '', summary: '', content: '', tags: '', slug: '', cover: '', lang: 'vi', published_at: '', published: false },
};

/** Chuyển 1 bản ghi thành model của form (mảng → nhiều dòng) */
function toModel(resource, row) {
  const m = { ...DEFAULTS[resource] };
  for (const f of FIELDS[resource]) {
    if (row && f.key in row) m[f.key] = f.type === 'list' ? listToText(row[f.key]) : row[f.key] ?? '';
  }
  if (resource === 'posts' && m.published_at) m.published_at = String(m.published_at).slice(0, 10);
  return m;
}

/* ---------------------------------------------------------------------
 *  Components
 * ------------------------------------------------------------------- */
const FieldForm = {
  props: { fields: Array, model: Object },
  template: `
    <div class="form-grid">
      <template v-for="f in fields" :key="f.key">
        <label v-if="f.type === 'bool'" class="field check">
          <input type="checkbox" v-model="model[f.key]" /> <span>{{ f.label }}</span>
        </label>
        <label v-else class="field" :class="{ wide: f.wide }">
          <span class="lbl">{{ f.label }}<em v-if="f.required">*</em></span>
          <textarea v-if="f.type === 'list' || f.type === 'textarea'" v-model="model[f.key]" :rows="f.rows || 4" :placeholder="f.placeholder"></textarea>
          <input v-else :type="f.type === 'url' ? 'url' : (f.type === 'int' ? 'number' : 'text')" v-model="model[f.key]" :placeholder="f.placeholder" />
          <small v-if="f.type === 'icon' && model[f.key]" class="icon-preview"><i :class="model[f.key]"></i> xem trước</small>
          <small v-if="f.hint">{{ f.hint }}</small>
        </label>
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
        <p>Quản lý nội dung trang CV & Portfolio</p>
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
    return { stats, an, days, maxDaily };
  },
  template: `
    <div>
      <div class="page-head"><div><h1>Tổng quan</h1><p>Chào mừng quay lại 👋</p></div>
        <div class="actions"><a class="btn" href="/" target="_blank"><i class="fa-solid fa-arrow-up-right-from-square"></i> Xem trang CV</a></div>
      </div>
      <div class="stats" v-if="stats">
        <div class="stat"><b>{{ stats.projects }}</b><span>Dự án</span></div>
        <div class="stat"><b>{{ stats.posts }}</b><span>Bài viết</span></div>
        <div class="stat"><b>{{ stats.messages }}</b><span>Tin nhắn ({{ stats.unread }} chưa đọc)</span></div>
        <div class="stat"><b>{{ stats.guestbook }}</b><span>Lời nhắn sổ lưu bút</span></div>
      </div>

      <div class="panel" v-if="an">
        <h2><i class="fa-solid fa-chart-line"></i> Thống kê truy cập
          <select v-model.number="days" class="mini-select">
            <option :value="7">7 ngày</option><option :value="30">30 ngày</option><option :value="90">90 ngày</option>
          </select>
        </h2>
        <div class="stats">
          <div class="stat"><b>{{ an.totals.views }}</b><span>Lượt xem trang</span></div>
          <div class="stat"><b>{{ an.totals.cvDownloads }}</b><span>Lượt tải CV PDF</span></div>
          <div class="stat"><b>{{ an.totals.cvPrints }}</b><span>Lượt in / lưu CV</span></div>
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
          <li><b>Hồ sơ</b>: tên, chức danh, giới thiệu, liên hệ và <b>ảnh đại diện</b>.</li>
          <li><b>Dự án</b>: thêm dự án, rồi mở dự án để <b>upload nhiều ảnh</b>; chọn 1 ảnh làm ảnh bìa.</li>
          <li>Dùng nút <i class="fa-solid fa-arrow-up"></i> <i class="fa-solid fa-arrow-down"></i> để sắp xếp thứ tự hiển thị.</li>
          <li>Thay đổi xuất hiện trên trang CV ngay lập tức (tối đa ~30 giây do cache).</li>
          <li>Nút <b>Xuất CV</b> trên trang chính luôn dùng dữ liệu mới nhất.</li>
        </ul>
      </div>
    </div>`,
};

/* ---------- Hồ sơ ---------- */
const ProfileView = {
  components: { FieldForm },
  setup() {
    const fields = [
      { key: 'name', label: 'Họ và tên', required: true },
      { key: 'short_name', label: 'Tên gọi ngắn', placeholder: 'Qui' },
      { key: 'title', label: 'Chức danh', placeholder: 'Software Engineer' },
      { key: 'orientation', label: 'Định hướng', placeholder: 'Full-Stack Developer' },
      { key: 'roles', label: 'Dòng chữ chạy ở đầu trang', type: 'list', rows: 4, hint: 'Mỗi dòng một cụm' },
      { key: 'intro', label: 'Câu giới thiệu ngắn', type: 'textarea', rows: 4 },
      { key: 'summary', label: 'Giới thiệu chi tiết (dùng trong CV)', type: 'textarea', wide: true, rows: 4 },
      { key: 'phone', label: 'Điện thoại' },
      { key: 'email', label: 'Email' },
      { key: 'location', label: 'Địa điểm' },
      { key: 'birthday', label: 'Ngày sinh', placeholder: 'dd/mm/yyyy — để trống nếu không muốn hiện' },
      { key: 'career_start', label: 'Bắt đầu đi làm (YYYY-MM)', placeholder: '2023-02', hint: 'Dùng để tính số năm kinh nghiệm' },
      { key: 'github_username', label: 'GitHub username' },
      { key: 'github_repos', label: 'Số repositories', type: 'int' },
    ];
    const model = reactive({});
    const links = ref([]);
    const avatar = ref(null);
    const saving = ref(false);
    const uploading = ref(false);
    const fileInput = ref(null);

    async function load() {
      const p = await attempt(() => api('/admin/profile'));
      if (!p) return;
      for (const f of fields) model[f.key] = f.type === 'list' ? listToText(p[f.key]) : p[f.key] ?? '';
      links.value = (p.links || []).map((l) => ({ ...l }));
      avatar.value = p.avatar_url;
    }
    async function save() {
      saving.value = true;
      const body = { ...model, links: links.value };
      await attempt(() => api('/admin/profile', { method: 'PUT', body }), 'Đã lưu hồ sơ ✔');
      saving.value = false;
    }
    async function uploadAvatar(e) {
      const file = e.target.files[0];
      e.target.value = '';
      if (!file) return;
      if (file.size > MAX_MB * 1024 * 1024) return notify(`Ảnh vượt quá ${MAX_MB}MB`, 'err');
      const fd = new FormData();
      fd.append('avatar', file);
      uploading.value = true;
      const r = await attempt(() => api('/admin/profile/avatar', { method: 'POST', form: fd }), 'Đã cập nhật ảnh đại diện ✔');
      if (r) avatar.value = r.avatar_url;
      uploading.value = false;
    }
    async function removeAvatar() {
      if (!confirm('Xoá ảnh đại diện?')) return;
      const r = await attempt(() => api('/admin/profile/avatar', { method: 'DELETE' }), 'Đã xoá ảnh đại diện');
      if (r) avatar.value = null;
    }
    const addLink = () => links.value.push({ key: '', label: '', value: '', url: '', icon: 'fa-solid fa-link' });
    const removeLink = (i) => links.value.splice(i, 1);

    onMounted(load);
    return { fields, model, links, avatar, saving, uploading, fileInput, save, uploadAvatar, removeAvatar, addLink, removeLink };
  },
  template: `
    <div>
      <div class="page-head"><div><h1>Hồ sơ</h1><p>Thông tin cá nhân hiển thị ở đầu trang và trong CV</p></div>
        <div class="actions"><button class="btn btn-primary" @click="save" :disabled="saving"><i class="fa-solid fa-floppy-disk"></i> {{ saving ? 'Đang lưu...' : 'Lưu thay đổi' }}</button></div>
      </div>

      <div class="panel">
        <h2><i class="fa-solid fa-image-portrait"></i> Ảnh đại diện</h2>
        <div class="avatar-box">
          <img v-if="avatar" :src="avatar" class="avatar-img" alt="avatar" />
          <div v-else class="avatar-img"><i class="fa-solid fa-user"></i></div>
          <div style="display:grid;gap:8px">
            <input type="file" accept="image/jpeg,image/png,image/webp" ref="fileInput" @change="uploadAvatar" hidden />
            <button class="btn" @click="fileInput.click()" :disabled="uploading"><i class="fa-solid fa-upload"></i> {{ uploading ? 'Đang tải lên...' : 'Tải ảnh mới' }}</button>
            <button v-if="avatar" class="btn btn-danger btn-sm" @click="removeAvatar"><i class="fa-solid fa-trash"></i> Xoá ảnh</button>
            <small style="color:var(--muted)">JPG/PNG/WEBP, tối đa 5MB — nên dùng ảnh vuông</small>
          </div>
        </div>
      </div>

      <div class="panel">
        <h2><i class="fa-solid fa-id-card"></i> Thông tin</h2>
        <FieldForm :fields="fields" :model="model" />
      </div>

      <div class="panel">
        <h2><i class="fa-solid fa-link"></i> Liên kết mạng xã hội</h2>
        <div class="links-table">
          <div class="links-row links-head"><span>Tên</span><span>Hiển thị</span><span class="url">URL</span><span>Icon</span><span></span></div>
          <div class="links-row" v-for="(l, i) in links" :key="i">
            <input v-model="l.label" placeholder="GitHub" />
            <input v-model="l.value" placeholder="QuangQui2002" />
            <input v-model="l.url" class="url" placeholder="https://..." />
            <input v-model="l.icon" placeholder="fa-brands fa-github" />
            <button class="icon-btn danger" @click="removeLink(i)" title="Xoá"><i class="fa-solid fa-xmark"></i></button>
          </div>
        </div>
        <button class="btn btn-sm" style="margin-top:12px" @click="addLink"><i class="fa-solid fa-plus"></i> Thêm liên kết</button>
      </div>
    </div>`,
};

/* ---------- Danh sách dùng chung (kinh nghiệm, học vấn, kỹ năng) ---------- */
const ListView = {
  components: { FieldForm, Drawer },
  props: { resource: String, title: String, desc: String, titleKey: String, subFn: Function },
  setup(props) {
    const items = ref([]);
    const editing = ref(null); // { id?, model }
    const saving = ref(false);
    const loading = ref(true);
    const fields = computed(() => FIELDS[props.resource]);

    async function load() {
      loading.value = true;
      items.value = (await attempt(() => api(`/admin/${props.resource}`))) || [];
      loading.value = false;
    }
    const add = () => (editing.value = { model: toModel(props.resource) });
    const edit = (row) => (editing.value = { id: row.id, model: toModel(props.resource, row) });

    async function save() {
      saving.value = true;
      const { id, model } = editing.value;
      const r = await attempt(
        () => api(id ? `/admin/${props.resource}/${id}` : `/admin/${props.resource}`, { method: id ? 'PUT' : 'POST', body: model }),
        'Đã lưu ✔'
      );
      saving.value = false;
      if (r) {
        editing.value = null;
        load();
      }
    }
    async function remove(row) {
      if (!confirm(`Xoá "${row[props.titleKey]}"?`)) return;
      if ((await attempt(() => api(`/admin/${props.resource}/${row.id}`, { method: 'DELETE' }), 'Đã xoá')) !== undefined) load();
    }
    async function move(i, d) {
      const arr = [...items.value];
      const j = i + d;
      if (j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      items.value = arr;
      await attempt(() => api(`/admin/${props.resource}/order`, { method: 'PUT', body: { ids: arr.map((x) => x.id) } }));
    }

    watch(() => props.resource, load);
    onMounted(load);
    return { items, editing, saving, loading, fields, add, edit, save, remove, move };
  },
  template: `
    <div>
      <div class="page-head"><div><h1>{{ title }}</h1><p>{{ desc }}</p></div>
        <div class="actions"><button class="btn btn-primary" @click="add"><i class="fa-solid fa-plus"></i> Thêm mới</button></div>
      </div>
      <div v-if="loading" class="empty">Đang tải...</div>
      <div v-else-if="!items.length" class="empty">Chưa có dữ liệu — bấm "Thêm mới".</div>
      <div v-else class="list">
        <div class="row" v-for="(row, i) in items" :key="row.id">
          <div class="row-main">
            <div class="row-title">{{ row[titleKey] }} <span v-if="row.is_current" class="chip ok">hiện tại</span></div>
            <div class="row-sub">{{ subFn(row) }}</div>
          </div>
          <div class="row-actions">
            <button class="icon-btn" :disabled="i === 0" @click="move(i, -1)" title="Lên"><i class="fa-solid fa-arrow-up"></i></button>
            <button class="icon-btn" :disabled="i === items.length - 1" @click="move(i, 1)" title="Xuống"><i class="fa-solid fa-arrow-down"></i></button>
            <button class="icon-btn" @click="edit(row)" title="Sửa"><i class="fa-solid fa-pen"></i></button>
            <button class="icon-btn danger" @click="remove(row)" title="Xoá"><i class="fa-solid fa-trash"></i></button>
          </div>
        </div>
      </div>

      <Drawer v-if="editing" :title="editing.id ? 'Chỉnh sửa' : 'Thêm mới'" @close="editing = null">
        <form @submit.prevent="save">
          <FieldForm :fields="fields" :model="editing.model" />
          <div class="form-actions">
            <button type="button" class="btn" @click="editing = null">Huỷ</button>
            <button class="btn btn-primary" :disabled="saving"><i class="fa-solid fa-floppy-disk"></i> {{ saving ? 'Đang lưu...' : 'Lưu' }}</button>
          </div>
        </form>
      </Drawer>
    </div>`,
};

/* ---------- Quản lý ảnh của 1 dự án ---------- */
const ImageManager = {
  props: { project: Object },
  emits: ['changed'],
  setup(props, { emit }) {
    const over = ref(false);
    const busy = ref(false);
    const input = ref(null);
    const images = computed(() => props.project.project_images || []);

    async function upload(fileList) {
      const files = [...fileList].filter((f) => /^image\/(jpeg|png|webp|gif)$/.test(f.type));
      if (!files.length) return notify('Chỉ nhận ảnh JPG, PNG, WEBP, GIF', 'err');
      const big = files.find((f) => f.size > MAX_MB * 1024 * 1024);
      if (big) return notify(`"${big.name}" vượt quá ${MAX_MB}MB`, 'err');
      busy.value = true;
      // gửi theo lô 6 ảnh để tránh request quá lớn
      for (let i = 0; i < files.length; i += 6) {
        const fd = new FormData();
        files.slice(i, i + 6).forEach((f) => fd.append('images', f));
        const r = await attempt(() => api(`/admin/projects/${props.project.id}/images`, { method: 'POST', form: fd }));
        if (!r) break;
      }
      busy.value = false;
      notify(`Đã tải lên ${files.length} ảnh ✔`);
      emit('changed');
    }
    const onPick = (e) => {
      upload(e.target.files);
      e.target.value = '';
    };
    const onDrop = (e) => {
      over.value = false;
      upload(e.dataTransfer.files);
    };
    async function setCover(img) {
      if (await attempt(() => api(`/admin/project-images/${img.id}/cover`, { method: 'PUT' }), 'Đã đặt ảnh bìa')) emit('changed');
    }
    async function remove(img) {
      if (!confirm('Xoá ảnh này?')) return;
      if ((await attempt(() => api(`/admin/project-images/${img.id}`, { method: 'DELETE' }), 'Đã xoá ảnh')) !== undefined) emit('changed');
    }
    async function move(i, d) {
      const arr = [...images.value];
      const j = i + d;
      if (j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      props.project.project_images = arr;
      await attempt(() => api(`/admin/projects/${props.project.id}/images/order`, { method: 'PUT', body: { ids: arr.map((x) => x.id) } }));
      emit('changed');
    }
    return { over, busy, input, images, onPick, onDrop, setCover, remove, move };
  },
  template: `
    <div>
      <div class="drop" :class="{ over }" @click="input.click()" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="onDrop">
        <i class="fa-solid" :class="busy ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-up'"></i>
        <div>{{ busy ? 'Đang tải ảnh lên...' : 'Kéo thả ảnh vào đây hoặc bấm để chọn' }}</div>
        <small>Chọn được nhiều ảnh · JPG/PNG/WEBP/GIF · tối đa 5MB/ảnh</small>
        <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" ref="input" @change="onPick" hidden />
      </div>
      <div class="img-grid" v-if="images.length">
        <div class="img-item" v-for="(img, i) in images" :key="img.id" :class="{ cover: img.is_cover }">
          <img :src="img.url" loading="lazy" alt="" />
          <span v-if="img.is_cover" class="tag-cover">Ảnh bìa</span>
          <div class="img-tools">
            <button class="icon-btn" :disabled="i === 0" @click="move(i, -1)" title="Sang trái"><i class="fa-solid fa-arrow-left"></i></button>
            <button class="icon-btn" v-if="!img.is_cover" @click="setCover(img)" title="Đặt làm ảnh bìa"><i class="fa-solid fa-star"></i></button>
            <button class="icon-btn danger" @click="remove(img)" title="Xoá"><i class="fa-solid fa-trash"></i></button>
            <button class="icon-btn" :disabled="i === images.length - 1" @click="move(i, 1)" title="Sang phải"><i class="fa-solid fa-arrow-right"></i></button>
          </div>
        </div>
      </div>
    </div>`,
};

/* ---------- Dự án ---------- */
const ProjectsView = {
  components: { FieldForm, Drawer, ImageManager },
  setup() {
    const items = ref([]);
    const loading = ref(true);
    const editing = ref(null); // { id?, model, project }
    const saving = ref(false);
    const fields = FIELDS.projects;

    async function load() {
      items.value = (await attempt(() => api('/admin/projects'))) || [];
      loading.value = false;
      if (editing.value?.id) editing.value.project = items.value.find((p) => p.id === editing.value.id) || editing.value.project;
    }
    const cover = (p) => (p.project_images.find((i) => i.is_cover) || p.project_images[0])?.url;
    const add = () => (editing.value = { model: toModel('projects'), project: null });
    const edit = (p) => (editing.value = { id: p.id, model: toModel('projects', p), project: p });

    async function save() {
      saving.value = true;
      const { id, model } = editing.value;
      const r = await attempt(
        () => api(id ? `/admin/projects/${id}` : '/admin/projects', { method: id ? 'PUT' : 'POST', body: model }),
        id ? 'Đã lưu dự án ✔' : 'Đã tạo dự án — giờ bạn có thể tải ảnh lên ✔'
      );
      saving.value = false;
      if (!r) return;
      await load();
      // tạo mới xong → giữ drawer mở để upload ảnh
      const fresh = items.value.find((p) => p.id === r.id);
      if (fresh) editing.value = { id: fresh.id, model: toModel('projects', fresh), project: fresh };
    }
    async function remove(p) {
      if (!confirm(`Xoá dự án "${p.name}" và toàn bộ ảnh của nó?`)) return;
      if ((await attempt(() => api(`/admin/projects/${p.id}`, { method: 'DELETE' }), 'Đã xoá dự án')) !== undefined) {
        editing.value = null;
        load();
      }
    }
    async function move(i, d) {
      const arr = [...items.value];
      const j = i + d;
      if (j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      items.value = arr;
      await attempt(() => api('/admin/projects/order', { method: 'PUT', body: { ids: arr.map((x) => x.id) } }));
    }

    onMounted(load);
    return { items, loading, editing, saving, fields, cover, add, edit, save, remove, move, load };
  },
  template: `
    <div>
      <div class="page-head"><div><h1>Dự án</h1><p>Mỗi dự án có bộ ảnh riêng, lưu trên Supabase Storage</p></div>
        <div class="actions"><button class="btn btn-primary" @click="add"><i class="fa-solid fa-plus"></i> Thêm dự án</button></div>
      </div>
      <div v-if="loading" class="empty">Đang tải...</div>
      <div v-else-if="!items.length" class="empty">Chưa có dự án nào.</div>
      <div v-else class="proj-grid">
        <div class="proj" v-for="(p, i) in items" :key="p.id">
          <div class="proj-thumb">
            <img v-if="cover(p)" :src="cover(p)" alt="" loading="lazy" />
            <i v-else class="fa-regular fa-image fa-2x"></i>
            <span class="count" v-if="p.project_images.length"><i class="fa-regular fa-images"></i> {{ p.project_images.length }}</span>
          </div>
          <div class="proj-body">
            <div class="row-title"><span>{{ p.name }}</span><span class="chip">{{ p.language || '—' }}</span></div>
            <div class="row-sub">{{ p.description || 'Chưa có mô tả' }}</div>
            <div style="margin-top:6px">
              <span class="chip" :class="p.is_visible ? 'ok' : 'off'" style="margin-left:0">{{ p.is_visible ? 'Đang hiện' : 'Đang ẩn' }}</span>
              <span class="chip" :class="p.in_cv ? 'ok' : 'off'">{{ p.in_cv ? 'Có trong CV' : 'Không vào CV' }}</span>
            </div>
          </div>
          <div class="proj-foot">
            <button class="btn btn-sm" style="flex:1" @click="edit(p)"><i class="fa-solid fa-pen"></i> Sửa & ảnh</button>
            <button class="icon-btn" :disabled="i === 0" @click="move(i, -1)" title="Lên trước"><i class="fa-solid fa-arrow-left"></i></button>
            <button class="icon-btn" :disabled="i === items.length - 1" @click="move(i, 1)" title="Ra sau"><i class="fa-solid fa-arrow-right"></i></button>
          </div>
        </div>
      </div>

      <Drawer v-if="editing" :title="editing.id ? 'Dự án: ' + editing.model.name : 'Dự án mới'" @close="editing = null">
        <section>
          <h3>Thông tin</h3>
          <form @submit.prevent="save">
            <FieldForm :fields="fields" :model="editing.model" />
            <div class="form-actions">
              <button v-if="editing.id" type="button" class="btn btn-danger" style="margin-right:auto" @click="remove(editing.project)"><i class="fa-solid fa-trash"></i> Xoá dự án</button>
              <button type="button" class="btn" @click="editing = null">Đóng</button>
              <button class="btn btn-primary" :disabled="saving"><i class="fa-solid fa-floppy-disk"></i> {{ saving ? 'Đang lưu...' : (editing.id ? 'Lưu' : 'Tạo dự án') }}</button>
            </div>
          </form>
        </section>
        <section>
          <h3>Ảnh dự án</h3>
          <ImageManager v-if="editing.project" :project="editing.project" @changed="load" />
          <div v-else class="empty">Lưu dự án trước, sau đó tải ảnh lên.</div>
        </section>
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
      <div class="page-head"><div><h1>Tin nhắn</h1><p>Gửi từ form liên hệ trên trang CV</p></div></div>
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
 *  App + điều hướng theo hash (#/projects ...)
 * ------------------------------------------------------------------- */
const NAV = [
  { id: 'dashboard', label: 'Tổng quan', icon: 'fa-solid fa-gauge' },
  { id: 'profile', label: 'Hồ sơ', icon: 'fa-solid fa-user' },
  { id: 'experiences', label: 'Kinh nghiệm', icon: 'fa-solid fa-briefcase' },
  { id: 'educations', label: 'Học vấn', icon: 'fa-solid fa-graduation-cap' },
  { id: 'skills', label: 'Kỹ năng', icon: 'fa-solid fa-layer-group' },
  { id: 'projects', label: 'Dự án', icon: 'fa-solid fa-diagram-project' },
  { id: 'posts', label: 'Blog', icon: 'fa-solid fa-pen-nib' },
  { id: 'messages', label: 'Tin nhắn', icon: 'fa-solid fa-envelope' },
  { id: 'guestbook', label: 'Sổ lưu bút', icon: 'fa-solid fa-book-open' },
];

const LIST_PROPS = {
  experiences: { title: 'Kinh nghiệm làm việc', desc: 'Sắp xếp từ mới nhất đến cũ nhất', titleKey: 'role', subFn: (r) => [r.company, r.period].filter(Boolean).join(' · ') },
  educations: { title: 'Học vấn', desc: 'Các trường đã và đang học', titleKey: 'school', subFn: (r) => [r.major, r.period].filter(Boolean).join(' · ') },
  skills: { title: 'Kỹ năng', desc: 'Nhóm kỹ năng và công nghệ', titleKey: 'name', subFn: (r) => (r.items || []).join(', ') },
  posts: {
    title: 'Bài viết blog',
    desc: 'Viết bằng Markdown. Bài viết đăng ở đây hiện cùng các bài trong frontend/src/content/blog/.',
    titleKey: 'title',
    subFn: (r) => [r.published ? '● Đã đăng' : '○ Nháp', r.published_at && String(r.published_at).slice(0, 10), `/blog/${r.slug}`].filter(Boolean).join(' · '),
  },
};

const App = {
  components: { LoginView, DashboardView, ProfileView, ListView, ProjectsView, MessagesView, GuestbookView },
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
        const h = await api('/health');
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
    const listProps = computed(() => LIST_PROPS[view.value]);
    return { store, ready, disabled, view, menuOpen, NAV, logout, onLogin, listProps };
  },
  template: `
    <div v-if="!ready" class="boot-screen"><div class="spinner"></div></div>
    <div v-else-if="disabled" class="login">
      <div class="login-card">
        <span class="login-logo">&lt;Q/&gt; admin</span>
        <h1>Trang quản trị đang tắt</h1>
        <p>Website đang dùng <b>dữ liệu tĩnh</b> (<span class="mono">frontend/src/data/cv-data.js</span>).
          Để bật quản trị qua Supabase, đặt biến môi trường <span class="mono">DATA_SOURCE=supabase</span> rồi khởi động lại server.</p>
        <a class="btn btn-primary" href="/"><i class="fa-solid fa-arrow-left"></i> Về trang CV</a>
      </div>
    </div>
    <LoginView v-else-if="!store.token" @done="onLogin" />
    <div v-else class="shell">
      <nav class="side" :class="{ open: menuOpen }">
        <div class="side-brand"><span class="mono">&lt;Q/&gt;</span> Quản trị CV</div>
        <a v-for="n in NAV" :key="n.id" :href="'#/' + n.id" :class="{ active: view === n.id }">
          <i :class="n.icon"></i> {{ n.label }}
          <span v-if="n.id === 'messages' && store.unread" class="badge">{{ store.unread }}</span>
        </a>
        <div class="side-foot">
          <div class="side-user">Đăng nhập: <b>{{ store.user }}</b></div>
          <a href="/" target="_blank"><i class="fa-solid fa-globe"></i> Xem trang CV</a>
          <a href="#" @click.prevent="logout"><i class="fa-solid fa-right-from-bracket"></i> Đăng xuất</a>
        </div>
      </nav>
      <main class="main">
        <div class="mobile-bar">
          <button class="icon-btn" @click="menuOpen = !menuOpen"><i class="fa-solid fa-bars"></i></button>
          <b>Quản trị CV</b>
        </div>
        <DashboardView v-if="view === 'dashboard'" />
        <ProfileView v-else-if="view === 'profile'" />
        <ProjectsView v-else-if="view === 'projects'" />
        <MessagesView v-else-if="view === 'messages'" />
        <GuestbookView v-else-if="view === 'guestbook'" />
        <ListView v-else :key="view" :resource="view" v-bind="listProps" />
      </main>
    </div>
    <div class="toasts">
      <div v-for="t in store.toasts" :key="t.id" class="toast" :class="t.type">
        <i class="fa-solid" :class="t.type === 'err' ? 'fa-circle-exclamation' : 'fa-circle-check'"></i> {{ t.text }}
      </div>
    </div>`,
};

createApp(App).mount('#app');
