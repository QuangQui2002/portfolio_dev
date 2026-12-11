/* =====================================================================
 *  API công khai cho các tính năng của website (chạy ở cả 2 chế độ dữ liệu;
 *  tính năng nào chưa cấu hình thì tự tắt — xem GET /api/config)
 *
 *    GET  /api/config                 tính năng đang bật
 *    POST /api/contact                liên hệ / yêu cầu báo giá
 *    POST /api/track                  thống kê lượt xem
 *    GET  /api/github                 hoạt động GitHub (cache 1 giờ)
 *    POST /api/chat                   chatbot "Hỏi về tôi" (stream SSE)
 *    GET  /api/posts, /api/posts/:slug   bài viết đăng từ trang quản trị
 *    GET  /api/guestbook, POST /api/guestbook   sổ lưu bút
 *    GET  /api/auth/github/start|callback, POST /api/auth/github/logout
 * ===================================================================== */
import crypto from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import jwt from 'jsonwebtoken';
import { env, features } from '../config/env.js';
import { ah, HttpError } from '../middleware/error.js';
import { isEmail } from '../lib/validate.js';
import { notifyNewMessage } from '../lib/notify.js';
import { readCookies, setCookie, clearCookie } from '../lib/cookies.js';
import { getContent } from '../services/content.service.js';

const router = Router();
const limiter = (windowMin, limit, error) =>
  rateLimit({ windowMs: windowMin * 60 * 1000, limit, standardHeaders: 'draft-7', legacyHeaders: false, message: { error } });

// Supabase chỉ nạp khi bật DATA_SOURCE=supabase
const db = async () => (env.useSupabase ? await import('../lib/supabase.js') : null);

/* ---------- Tính năng đang bật ---------- */
// Blog còn phụ thuộc công tắc `show.blog` trong frontend/src/data/cv-data.js
const blogOn = async () => features.posts && !!(await getContent()).show?.blog;

router.get('/config', ah(async (req, res) => {
  res.set('Cache-Control', 'no-cache').json({
    dataSource: env.dataSource,
    features: {
      contact: features.contact,
      analytics: features.analytics,
      posts: await blogOn(),
      chat: features.chat,
      guestbook: features.guestbook,
      github: true,
    },
  });
}));

/* =====================================================================
 *  LIÊN HỆ + YÊU CẦU BÁO GIÁ
 * ===================================================================== */
const META_KEYS = ['company', 'service', 'budget', 'timeline', 'phone'];
const clip = (v, max) => String(v ?? '').trim().slice(0, max);

router.post(
  '/contact',
  limiter(15, 5, 'Bạn gửi quá nhiều tin nhắn, vui lòng thử lại sau ít phút.'),
  ah(async (req, res) => {
    if (!features.contact) throw new HttpError(503, 'NOT_CONFIGURED');
    const b = req.body || {};
    if (b.website) return res.status(201).json({ ok: true }); // ô ẩn chống spam: bot thường tự điền

    const msg = {
      type: b.type === 'quote' ? 'quote' : 'contact',
      name: clip(b.name, 120),
      email: clip(b.email, 200),
      message: clip(b.message, 5000),
      meta: Object.fromEntries(META_KEYS.map((k) => [k, clip(b.meta?.[k], 200)]).filter(([, v]) => v)),
    };
    if (!msg.name || !msg.message) throw new HttpError(400, 'Vui lòng nhập họ tên và nội dung');
    if (!isEmail(msg.email)) throw new HttpError(400, 'Email không hợp lệ');

    const lib = await db();
    if (lib) lib.unwrap(await lib.supabase.from('messages').insert(msg));
    const sent = await notifyNewMessage(msg);
    if (!lib && !sent) throw new HttpError(502, 'Chưa gửi được tin nhắn, vui lòng thử lại hoặc gửi email trực tiếp.');
    res.status(201).json({ ok: true });
  })
);

/* =====================================================================
 *  THỐNG KÊ (không cookie, không lưu IP)
 * ===================================================================== */
const EVENT_TYPES = ['view', 'chat', 'quote'];
const BOT_UA = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|zalo/i;

router.post(
  '/track',
  limiter(1, 60, 'Too many events'),
  ah(async (req, res) => {
    res.status(204);
    const lib = await db();
    if (!lib || BOT_UA.test(req.get('user-agent') || '')) return res.end();
    const { type, path, ref } = req.body || {};
    if (!EVENT_TYPES.includes(type)) return res.end();
    let refHost = '';
    try {
      refHost = ref ? new URL(ref).hostname.slice(0, 120) : '';
    } catch {}
    const p = typeof path === 'string' && path.startsWith('/') ? path.slice(0, 200) : '/';
    await lib.supabase.from('events').insert({ type, path: p, ref: refHost });
    res.end();
  })
);

/* =====================================================================
 *  HOẠT ĐỘNG GITHUB (proxy + cache 1 giờ để không vượt giới hạn của GitHub)
 * ===================================================================== */
let ghCache = { at: 0, data: null };
const GH_HEADERS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'portfolio-site',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

router.get(
  '/github',
  ah(async (req, res) => {
    if (!ghCache.data || Date.now() - ghCache.at > 60 * 60 * 1000) {
      const { github } = await getContent();
      const u = encodeURIComponent(github.username);
      const get = async (url) => {
        const r = await fetch(url, { headers: GH_HEADERS, signal: AbortSignal.timeout(8000) });
        if (!r.ok) throw new HttpError(502, `GitHub ${r.status}`);
        return r.json();
      };
      const [user, repos] = await Promise.all([
        get(`https://api.github.com/users/${u}`),
        get(`https://api.github.com/users/${u}/repos?sort=pushed&per_page=100`),
      ]);
      const own = repos.filter((r) => !r.fork);
      const langs = {};
      own.forEach((r) => r.language && (langs[r.language] = (langs[r.language] || 0) + 1));
      ghCache = {
        at: Date.now(),
        data: {
          user: { login: user.login, name: user.name, avatar: user.avatar_url, url: user.html_url, repos: user.public_repos, followers: user.followers },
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
        },
      };
    }
    res.set('Cache-Control', 'public, max-age=600').json(ghCache.data);
  })
);

/* =====================================================================
 *  CHATBOT "HỎI VỀ TÔI"
 * ===================================================================== */
const CHAT_DAILY_LIMIT = Number(process.env.CHAT_DAILY_LIMIT) || 300; // trần chi phí mỗi ngày
let chatDay = { day: '', count: 0 };

router.post(
  '/chat',
  limiter(10, 20, 'Bạn hỏi hơi nhanh, đợi vài phút rồi hỏi tiếp nhé.'),
  ah(async (req, res) => {
    if (!features.chat) throw new HttpError(503, 'NOT_CONFIGURED');

    // Chỉ nhận hội thoại ngắn, xen kẽ user/assistant, kết thúc bằng câu hỏi của user
    const raw = Array.isArray(req.body?.messages) ? req.body.messages.slice(-12) : [];
    const messages = raw
      .filter((m) => (m?.role === 'user' || m?.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .map((m) => ({ role: m.role, content: m.content.trim().slice(0, m.role === 'user' ? 1000 : 4000) }));
    while (messages.length && messages[0].role !== 'user') messages.shift();
    const alternating = messages.every((m, i) => m.role === (i % 2 === 0 ? 'user' : 'assistant'));
    if (!messages.length || !alternating || messages.at(-1).role !== 'user') throw new HttpError(400, 'Hội thoại không hợp lệ');

    const today = new Date().toISOString().slice(0, 10);
    if (chatDay.day !== today) chatDay = { day: today, count: 0 };
    if (++chatDay.count > CHAT_DAILY_LIMIT) throw new HttpError(429, 'Chatbot đã hết lượt hôm nay, bạn liên hệ trực tiếp giúp mình nhé.');

    const { streamAnswer, Anthropic } = await import('../services/chat.service.js');
    res.set({ 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' });
    res.flushHeaders();
    const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);
    const abort = new AbortController();
    res.on('close', () => abort.abort());

    try {
      const { refused } = await streamAnswer(messages, { onText: (t) => send({ t }), signal: abort.signal });
      if (refused) send({ error: 'Mình không trả lời được câu hỏi này. Bạn hỏi câu khác nhé.' });
      send({ done: true });
    } catch (err) {
      if (abort.signal.aborted) return;
      let error = 'Chatbot đang bận, bạn thử lại sau nhé.';
      if (err instanceof Anthropic.RateLimitError) error = 'Chatbot đang quá tải, thử lại sau ít phút nhé.';
      else if (err instanceof Anthropic.AuthenticationError) error = 'Chatbot chưa được cấu hình đúng.';
      console.error('[chat]', err?.status || '', err?.message);
      send({ error });
    } finally {
      res.end();
    }
  })
);

/* =====================================================================
 *  BÀI VIẾT (đăng từ trang quản trị — chế độ Supabase)
 * ===================================================================== */
router.get(
  '/posts',
  ah(async (req, res) => {
    if (!(await blogOn())) return res.json([]);
    const lib = await db();
    const rows = lib.unwrap(
      await lib.supabase
        .from('posts')
        .select('slug, title, summary, tags, cover, lang, published_at')
        .eq('published', true)
        .order('published_at', { ascending: false })
    );
    res.set('Cache-Control', 'no-cache').json(rows);
  })
);

router.get(
  '/posts/:slug',
  ah(async (req, res) => {
    if (!(await blogOn())) throw new HttpError(404, 'Không tìm thấy bài viết');
    const lib = await db();
    const row = lib.unwrap(
      await lib.supabase.from('posts').select('*').eq('slug', req.params.slug).eq('published', true).maybeSingle()
    );
    if (!row) throw new HttpError(404, 'Không tìm thấy bài viết');
    res.set('Cache-Control', 'no-cache').json(row);
  })
);

/* =====================================================================
 *  SỔ LƯU BÚT + ĐĂNG NHẬP GITHUB
 * ===================================================================== */
const SESSION = 'gb_session';
const STATE = 'gb_state';

function guest(req) {
  const token = readCookies(req)[SESSION];
  if (!token || !env.jwtSecret) return null;
  try {
    const p = jwt.verify(token, env.jwtSecret, { audience: 'guestbook' });
    return p.role === 'guest' ? p : null;
  } catch {
    return null;
  }
}
const baseUrl = (req) => env.siteUrl || `${req.protocol}://${req.get('host')}`;
const requireGuestbook = (req, res, next) => (features.guestbook ? next() : next(new HttpError(503, 'NOT_CONFIGURED')));

router.get(
  '/guestbook',
  requireGuestbook,
  ah(async (req, res) => {
    const { supabase, unwrap } = await db();
    const rows = unwrap(
      await supabase
        .from('guestbook')
        .select('id, name, username, avatar, message, created_at')
        .eq('is_hidden', false)
        .order('created_at', { ascending: false })
        .limit(200)
    );
    const me = guest(req);
    res.set('Cache-Control', 'no-cache').json({ entries: rows, me: me && { username: me.login, name: me.name, avatar: me.avatar } });
  })
);

router.post(
  '/guestbook',
  requireGuestbook,
  limiter(10, 3, 'Bạn vừa ký rồi, đợi một lát nhé.'),
  ah(async (req, res) => {
    const me = guest(req);
    if (!me) throw new HttpError(401, 'Vui lòng đăng nhập GitHub');
    const message = clip(req.body?.message, 500);
    if (message.length < 2) throw new HttpError(400, 'Lời nhắn quá ngắn');
    const { supabase, unwrap } = await db();
    const row = unwrap(
      await supabase
        .from('guestbook')
        .insert({ github_id: String(me.sub), username: me.login, name: me.name || me.login, avatar: me.avatar, message })
        .select('id, name, username, avatar, message, created_at')
        .single()
    );
    res.status(201).json(row);
  })
);

router.get('/auth/github/start', requireGuestbook, (req, res) => {
  const state = crypto.randomBytes(16).toString('hex');
  setCookie(res, STATE, state, { maxAge: 10 * 60 * 1000, path: '/api/auth/github' });
  const q = new URLSearchParams({
    client_id: env.githubClientId,
    redirect_uri: `${baseUrl(req)}/api/auth/github/callback`,
    state,
    allow_signup: 'true',
  });
  res.redirect(`https://github.com/login/oauth/authorize?${q}`);
});

router.get(
  '/auth/github/callback',
  requireGuestbook,
  ah(async (req, res) => {
    const { code, state } = req.query;
    const expected = readCookies(req)[STATE];
    clearCookie(res, STATE, '/api/auth/github');
    if (!code || !state || state !== expected) return res.redirect('/guestbook?login=failed');

    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: env.githubClientId, client_secret: env.githubClientSecret, code }),
      signal: AbortSignal.timeout(8000),
    });
    const { access_token: accessToken } = await tokenRes.json().catch(() => ({}));
    if (!accessToken) return res.redirect('/guestbook?login=failed');

    const userRes = await fetch('https://api.github.com/user', {
      headers: { ...GH_HEADERS, Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!userRes.ok) return res.redirect('/guestbook?login=failed');
    const u = await userRes.json();

    // Chỉ giữ thông tin công khai; không lưu access token của GitHub
    const session = jwt.sign({ sub: String(u.id), login: u.login, name: u.name || u.login, avatar: u.avatar_url, role: 'guest' }, env.jwtSecret, {
      audience: 'guestbook',
      expiresIn: '30d',
    });
    setCookie(res, SESSION, session, { maxAge: 30 * 24 * 3600 * 1000 });
    res.redirect('/guestbook');
  })
);

router.post('/auth/github/logout', (req, res) => {
  clearCookie(res, SESSION);
  res.status(204).end();
});

export default router;
