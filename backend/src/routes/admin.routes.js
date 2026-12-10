import { Router } from 'express';
import { supabase, unwrap } from '../lib/supabase.js';
import { requireAdmin } from '../middleware/auth.js';
import { ah, HttpError } from '../middleware/error.js';
import { clean, slugify } from '../lib/validate.js';
import { invalidateCv } from '../services/cv.service.js';
import { upload, uploadImage, removeImages } from '../services/storage.service.js';

const router = Router();
router.use(requireAdmin);

/* Mọi thao tác ghi đều làm mới cache của /api/cv */
router.use((req, res, next) => {
  if (req.method !== 'GET') res.on('finish', () => res.statusCode < 400 && invalidateCv());
  next();
});

const toId = (v) => {
  const id = Number.parseInt(v, 10);
  if (!Number.isFinite(id) || id <= 0) throw new HttpError(400, 'id không hợp lệ');
  return id;
};

/* =====================================================================
 *  THỐNG KÊ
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
    const [projects, images, messages, unread, posts, guestbook] = await Promise.all([
      count('projects'),
      count('project_images'),
      count('messages'),
      count('messages', (q) => q.eq('is_read', false)),
      count('posts'),
      count('guestbook'),
    ]);
    res.json({ projects, images, messages, unread, posts, guestbook });
  })
);

/** Thống kê truy cập N ngày gần nhất (mặc định 30) */
router.get(
  '/analytics',
  ah(async (req, res) => {
    const days = Math.min(Math.max(Number.parseInt(req.query.days, 10) || 30, 1), 365);
    const since = new Date(Date.now() - days * 86400000);
    const rows = unwrap(
      await supabase.from('events').select('type, path, ref, created_at').gte('created_at', since.toISOString()).limit(50000)
    );
    const tally = (list) =>
      Object.entries(list.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {}))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([key, count]) => ({ key, count }));
    const views = rows.filter((r) => r.type === 'view');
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
        cvDownloads: rows.filter((r) => r.type === 'cv_download').length,
        cvPrints: rows.filter((r) => r.type === 'cv_print').length,
        chats: rows.filter((r) => r.type === 'chat').length,
        quotes: rows.filter((r) => r.type === 'quote').length,
      },
      daily: Object.entries(daily).map(([date, count]) => ({ date, count })),
      topPages: tally(views.map((r) => r.path)),
      topProjects: tally(views.filter((r) => r.path.startsWith('/projects/')).map((r) => r.path.slice(10))),
      topReferrers: tally(views.map((r) => r.ref).filter(Boolean)),
    });
  })
);

/* =====================================================================
 *  HỒ SƠ
 * ===================================================================== */
const profileSchema = {
  name: 'text!',
  short_name: 'text',
  title: 'text',
  orientation: 'text',
  roles: 'list',
  intro: 'long',
  summary: 'long',
  birthday: 'text',
  phone: 'text',
  email: 'text',
  location: 'text',
  career_start: 'text',
  github_username: 'text',
  github_repos: 'int',
  links: 'links',
};

router.get(
  '/profile',
  ah(async (req, res) => {
    res.json(unwrap(await supabase.from('profile').select('*').eq('id', 1).maybeSingle()) || {});
  })
);

router.put(
  '/profile',
  ah(async (req, res) => {
    const data = clean(req.body, profileSchema, { partial: true });
    if (data.career_start && !/^\d{4}-\d{2}$/.test(data.career_start)) throw new HttpError(400, 'Mốc bắt đầu đi làm phải có dạng YYYY-MM');
    const row = unwrap(
      await supabase.from('profile').upsert({ id: 1, ...data, updated_at: new Date().toISOString() }).select().single()
    );
    res.json(row);
  })
);

router.post(
  '/profile/avatar',
  upload.single('avatar'),
  ah(async (req, res) => {
    if (!req.file) throw new HttpError(400, 'Chưa chọn ảnh');
    const old = unwrap(await supabase.from('profile').select('avatar_path').eq('id', 1).maybeSingle());
    const { path, url } = await uploadImage(req.file.buffer, 'avatar');
    const row = unwrap(
      await supabase.from('profile').upsert({ id: 1, avatar_url: url, avatar_path: path, updated_at: new Date().toISOString() }).select().single()
    );
    if (old?.avatar_path) await removeImages([old.avatar_path]);
    res.json(row);
  })
);

router.delete(
  '/profile/avatar',
  ah(async (req, res) => {
    const old = unwrap(await supabase.from('profile').select('avatar_path').eq('id', 1).maybeSingle());
    const row = unwrap(await supabase.from('profile').update({ avatar_url: null, avatar_path: null }).eq('id', 1).select().single());
    if (old?.avatar_path) await removeImages([old.avatar_path]);
    res.json(row);
  })
);

/* =====================================================================
 *  CRUD dùng chung: kinh nghiệm, học vấn, kỹ năng, dự án
 * ===================================================================== */
const resources = {
  experiences: {
    table: 'experiences',
    schema: { role: 'text!', company: 'text', period: 'text', is_current: 'bool', points: 'list', sort_order: 'int' },
  },
  educations: {
    table: 'educations',
    schema: { school: 'text!', major: 'text', period: 'text', is_current: 'bool', sort_order: 'int' },
  },
  skills: {
    table: 'skill_groups',
    schema: { name: 'text!', icon: 'text', description: 'text', items: 'list', sort_order: 'int' },
  },
  projects: {
    table: 'projects',
    schema: {
      name: 'text!',
      slug: 'text',
      language: 'text',
      description: 'long',
      highlights: 'list',
      tech: 'list',
      github: 'url',
      demo: 'url',
      in_cv: 'bool',
      is_visible: 'bool',
      sort_order: 'int',
      // Trang case study /projects/:slug
      role: 'text',
      duration: 'text',
      team: 'text',
      problem: 'long',
      solution: 'long',
      challenges: 'list',
      results: 'list',
      lessons: 'list',
    },
  },
  posts: {
    table: 'posts',
    schema: {
      title: 'text!',
      slug: 'text',
      summary: 'long',
      content: 'markdown',
      tags: 'list',
      cover: 'url',
      lang: 'text',
      published: 'bool',
      published_at: 'text',
      sort_order: 'int',
    },
  },
};
const SLUG_TABLES = ['projects', 'posts'];

async function nextOrder(table) {
  const rows = unwrap(await supabase.from(table).select('sort_order').order('sort_order', { ascending: false }).limit(1));
  return rows.length ? rows[0].sort_order + 1 : 0;
}

/** Đảm bảo slug (dự án, bài viết) là duy nhất trong bảng */
async function uniqueSlug(table, base, excludeId) {
  const root = table === 'posts' ? slugify(base).replace(/_/g, '-') : slugify(base);
  let slug = root;
  for (let i = 2; i < 100; i++) {
    let q = supabase.from(table).select('id').eq('slug', slug);
    if (excludeId) q = q.neq('id', excludeId);
    const rows = unwrap(await q);
    if (!rows.length) return slug;
    slug = `${root}_${i}`;
  }
  return `${root}_${Date.now()}`;
}

/** Bài viết: ngôn ngữ vi/en, ngày đăng dạng YYYY-MM-DD (tự điền khi đăng lần đầu) */
function normalizePost(data) {
  if ('lang' in data) data.lang = data.lang === 'en' ? 'en' : 'vi';
  if ('published_at' in data) {
    const d = new Date(data.published_at);
    data.published_at = Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
  if (data.published && !data.published_at) data.published_at = new Date().toISOString();
}

for (const [name, { table, schema }] of Object.entries(resources)) {
  const base = `/${name}`;

  router.get(
    base,
    ah(async (req, res) => {
      let select = '*';
      if (table === 'projects') select = '*, project_images(id, url, path, is_cover, sort_order)';
      const rows = unwrap(await supabase.from(table).select(select).order('sort_order').order('id'));
      if (table === 'projects') rows.forEach((r) => r.project_images.sort((a, b) => a.sort_order - b.sort_order || a.id - b.id));
      res.json(rows);
    })
  );

  router.post(
    base,
    ah(async (req, res) => {
      const data = clean(req.body, schema);
      if (req.body?.sort_order === undefined) data.sort_order = await nextOrder(table);
      if (SLUG_TABLES.includes(table)) data.slug = await uniqueSlug(table, data.slug || data.name || data.title);
      if (table === 'posts') normalizePost(data);
      res.status(201).json(unwrap(await supabase.from(table).insert(data).select().single()));
    })
  );

  router.put(
    `${base}/order`,
    ah(async (req, res) => {
      const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(toId) : null;
      if (!ids) throw new HttpError(400, 'Cần danh sách ids');
      await Promise.all(ids.map((id, i) => supabase.from(table).update({ sort_order: i }).eq('id', id).then(unwrap)));
      res.json({ ok: true });
    })
  );

  router.put(
    `${base}/:id`,
    ah(async (req, res) => {
      const id = toId(req.params.id);
      const data = clean(req.body, schema, { partial: true });
      if (SLUG_TABLES.includes(table) && 'slug' in data) data.slug = await uniqueSlug(table, data.slug || data.name || data.title || 'item', id);
      if (table === 'posts') normalizePost(data);
      res.json(unwrap(await supabase.from(table).update(data).eq('id', id).select().single()));
    })
  );

  router.delete(
    `${base}/:id`,
    ah(async (req, res) => {
      const id = toId(req.params.id);
      if (table === 'projects') {
        const imgs = unwrap(await supabase.from('project_images').select('path').eq('project_id', id));
        await removeImages(imgs.map((i) => i.path));
      }
      unwrap(await supabase.from(table).delete().eq('id', id));
      res.status(204).end();
    })
  );
}

/* =====================================================================
 *  ẢNH DỰ ÁN
 * ===================================================================== */
router.post(
  '/projects/:id/images',
  upload.array('images', 12),
  ah(async (req, res) => {
    const id = toId(req.params.id);
    if (!req.files?.length) throw new HttpError(400, 'Chưa chọn ảnh');
    const project = unwrap(await supabase.from('projects').select('id, slug').eq('id', id).single());
    const existing = unwrap(await supabase.from('project_images').select('sort_order, is_cover').eq('project_id', id));
    let order = existing.reduce((m, r) => Math.max(m, r.sort_order + 1), 0);
    let hasCover = existing.some((r) => r.is_cover);

    const rows = [];
    for (const file of req.files) {
      const { path, url } = await uploadImage(file.buffer, `projects/${project.slug}`);
      rows.push({ project_id: id, path, url, sort_order: order++, is_cover: !hasCover });
      hasCover = true;
    }
    res.status(201).json(unwrap(await supabase.from('project_images').insert(rows).select()));
  })
);

router.put(
  '/projects/:id/images/order',
  ah(async (req, res) => {
    const projectId = toId(req.params.id);
    const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(toId) : null;
    if (!ids) throw new HttpError(400, 'Cần danh sách ids');
    await Promise.all(
      ids.map((imgId, i) => supabase.from('project_images').update({ sort_order: i }).eq('id', imgId).eq('project_id', projectId).then(unwrap))
    );
    res.json({ ok: true });
  })
);

router.put(
  '/project-images/:id/cover',
  ah(async (req, res) => {
    const id = toId(req.params.id);
    const img = unwrap(await supabase.from('project_images').select('project_id').eq('id', id).single());
    unwrap(await supabase.from('project_images').update({ is_cover: false }).eq('project_id', img.project_id));
    res.json(unwrap(await supabase.from('project_images').update({ is_cover: true }).eq('id', id).select().single()));
  })
);

router.delete(
  '/project-images/:id',
  ah(async (req, res) => {
    const id = toId(req.params.id);
    const img = unwrap(await supabase.from('project_images').select('*').eq('id', id).single());
    unwrap(await supabase.from('project_images').delete().eq('id', id));
    await removeImages([img.path]);
    // nếu xoá ảnh bìa → chọn ảnh kế tiếp làm bìa
    if (img.is_cover) {
      const next = unwrap(
        await supabase.from('project_images').select('id').eq('project_id', img.project_id).order('sort_order').limit(1)
      );
      if (next.length) unwrap(await supabase.from('project_images').update({ is_cover: true }).eq('id', next[0].id));
    }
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

/* =====================================================================
 *  TIN NHẮN LIÊN HỆ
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
    const id = toId(req.params.id);
    const data = clean(req.body, { is_read: 'bool' }, { partial: true });
    res.json(unwrap(await supabase.from('messages').update(data).eq('id', id).select().single()));
  })
);

router.delete(
  '/messages/:id',
  ah(async (req, res) => {
    unwrap(await supabase.from('messages').delete().eq('id', toId(req.params.id)));
    res.status(204).end();
  })
);

export default router;
