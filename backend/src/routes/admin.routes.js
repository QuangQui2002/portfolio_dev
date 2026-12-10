/* =====================================================================
 *  API trang quản trị: thống kê, blog, tin nhắn / báo giá, sổ lưu bút.
 *  Nội dung CV (hồ sơ, kinh nghiệm, dự án…) sửa ở frontend/src/data/cv-data.js.
 * ===================================================================== */
import { Router } from 'express';
import { supabase, unwrap } from '../lib/supabase.js';
import { requireAdmin } from '../middleware/auth.js';
import { ah, HttpError } from '../middleware/error.js';
import { clean, slugify } from '../lib/validate.js';
import { upload, uploadImage } from '../services/storage.service.js';

const router = Router();
router.use(requireAdmin);

const toId = (v) => {
  const id = Number.parseInt(v, 10);
  if (!Number.isFinite(id) || id <= 0) throw new HttpError(400, 'id không hợp lệ');
  return id;
};

/* =====================================================================
 *  TỔNG QUAN + THỐNG KÊ TRUY CẬP
 * ===================================================================== */
router.get(
  '/stats',
  ah(async (req, res) => {
    const count = async (table, filter) => {
      let q = supabase.from(table).select('id', { count: 'exact', head: true });
      if (filter) q = filter(q);
      const { count: c, error } = await q;
      if (error) throw error;
      return c || 0;
    };
    const [posts, drafts, messages, unread, guestbook] = await Promise.all([
      count('posts'),
      count('posts', (q) => q.eq('published', false)),
      count('messages'),
      count('messages', (q) => q.eq('is_read', false)),
      count('guestbook'),
    ]);
    res.json({ posts, drafts, messages, unread, guestbook });
  })
);

/** Thống kê truy cập N ngày gần nhất (mặc định 30) */
router.get(
  '/analytics',
  ah(async (req, res) => {
    const days = Math.min(Math.max(Number.parseInt(req.query.days, 10) || 30, 1), 365);
    const since = new Date(Date.now() - days * 86400000);

    // Supabase trả tối đa 1000 dòng mỗi lần → đọc từng trang
    const rows = [];
    for (let from = 0; from < 50000; from += 1000) {
      const page = unwrap(
        await supabase.from('events').select('type, path, ref, created_at').gte('created_at', since.toISOString()).order('id').range(from, from + 999)
      );
      rows.push(...page);
      if (page.length < 1000) break;
    }

    const tally = (list) =>
      Object.entries(list.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {}))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([key, count]) => ({ key, count }));
    const of = (type) => rows.filter((r) => r.type === type);
    const views = of('view');
    const daily = {};
    for (let i = days - 1; i >= 0; i--) daily[new Date(Date.now() - i * 86400000).toISOString().slice(0, 10)] = 0;
    views.forEach((r) => {
      const d = r.created_at.slice(0, 10);
      if (d in daily) daily[d]++;
    });
    res.json({
      days,
      totals: {
        views: views.length,
        cvDownloads: of('cv_download').length,
        cvPrints: of('cv_print').length,
        chats: of('chat').length,
        quotes: of('quote').length,
      },
      daily: Object.entries(daily).map(([date, count]) => ({ date, count })),
      topPages: tally(views.map((r) => r.path)),
      topProjects: tally(views.filter((r) => r.path.startsWith('/projects/')).map((r) => r.path.slice(10))),
      topReferrers: tally(views.map((r) => r.ref).filter(Boolean)),
    });
  })
);

/* =====================================================================
 *  BLOG
 * ===================================================================== */
const postSchema = {
  title: 'text!',
  slug: 'text',
  summary: 'long',
  content: 'markdown',
  tags: 'list',
  cover: 'url',
  lang: 'text',
  published: 'bool',
  published_at: 'text',
};

/** Đảm bảo slug (/blog/<slug>) là duy nhất */
async function uniqueSlug(base, excludeId) {
  const root = slugify(base).replace(/_/g, '-');
  let slug = root;
  for (let i = 2; i < 100; i++) {
    let q = supabase.from('posts').select('id').eq('slug', slug);
    if (excludeId) q = q.neq('id', excludeId);
    if (!unwrap(await q).length) return slug;
    slug = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

/** Ngôn ngữ vi/en; ngày đăng YYYY-MM-DD (tự điền khi đăng mà để trống) */
function normalizePost(data) {
  if ('lang' in data) data.lang = data.lang === 'en' ? 'en' : 'vi';
  if ('published_at' in data) {
    const d = new Date(data.published_at);
    data.published_at = Number.isNaN(d.getTime()) ? null : d.toISOString();
    if (data.published && !data.published_at) data.published_at = new Date().toISOString();
  }
  return data;
}

router.get(
  '/posts',
  ah(async (req, res) => {
    res.json(unwrap(await supabase.from('posts').select('*').order('created_at', { ascending: false })));
  })
);

router.post(
  '/posts',
  ah(async (req, res) => {
    const data = normalizePost({ published_at: '', ...clean(req.body, postSchema) });
    data.slug = await uniqueSlug(data.slug || data.title);
    res.status(201).json(unwrap(await supabase.from('posts').insert(data).select().single()));
  })
);

router.put(
  '/posts/:id',
  ah(async (req, res) => {
    const id = toId(req.params.id);
    const data = normalizePost(clean(req.body, postSchema, { partial: true }));
    if ('slug' in data) data.slug = await uniqueSlug(data.slug || data.title || 'bai-viet', id);
    res.json(unwrap(await supabase.from('posts').update(data).eq('id', id).select().single()));
  })
);

router.delete(
  '/posts/:id',
  ah(async (req, res) => {
    unwrap(await supabase.from('posts').delete().eq('id', toId(req.params.id)));
    res.status(204).end();
  })
);

/** Upload ảnh cho bài viết (ảnh bìa hoặc ảnh trong nội dung) */
router.post(
  '/uploads',
  upload.single('image'),
  ah(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Chưa chọn ảnh');
    const { url } = await uploadImage(req.file.buffer, 'blog');
    res.status(201).json({ url });
  })
);

/* =====================================================================
 *  TIN NHẮN LIÊN HỆ + YÊU CẦU BÁO GIÁ
 * ===================================================================== */
router.get(
  '/messages',
  ah(async (req, res) => {
    res.json(unwrap(await supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(500)));
  })
);

router.put(
  '/messages/:id',
  ah(async (req, res) => {
    const data = clean(req.body, { is_read: 'bool' }, { partial: true });
    res.json(unwrap(await supabase.from('messages').update(data).eq('id', toId(req.params.id)).select().single()));
  })
);

router.delete(
  '/messages/:id',
  ah(async (req, res) => {
    unwrap(await supabase.from('messages').delete().eq('id', toId(req.params.id)));
    res.status(204).end();
  })
);

/* =====================================================================
 *  SỔ LƯU BÚT (kiểm duyệt)
 * ===================================================================== */
router.get(
  '/guestbook',
  ah(async (req, res) => {
    res.json(unwrap(await supabase.from('guestbook').select('*').order('created_at', { ascending: false }).limit(500)));
  })
);

router.put(
  '/guestbook/:id',
  ah(async (req, res) => {
    const data = clean(req.body, { is_hidden: 'bool' }, { partial: true });
    res.json(unwrap(await supabase.from('guestbook').update(data).eq('id', toId(req.params.id)).select().single()));
  })
);

router.delete(
  '/guestbook/:id',
  ah(async (req, res) => {
    unwrap(await supabase.from('guestbook').delete().eq('id', toId(req.params.id)));
    res.status(204).end();
  })
);

export default router;
