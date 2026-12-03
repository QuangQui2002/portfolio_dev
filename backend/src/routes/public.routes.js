import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { supabase, unwrap } from '../lib/supabase.js';
import { getCv } from '../services/cv.service.js';
import { ah, HttpError } from '../middleware/error.js';
import { isEmail } from '../lib/validate.js';

const router = Router();

/** Toàn bộ dữ liệu CV cho trang công khai */
router.get(
  '/cv',
  ah(async (req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.json(await getCv());
  })
);

/** Form liên hệ — giới hạn 5 lần / 15 phút mỗi IP */
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Bạn gửi quá nhiều tin nhắn, vui lòng thử lại sau ít phút.' },
});

router.post(
  '/contact',
  contactLimiter,
  ah(async (req, res) => {
    const { name, email, message, website } = req.body || {};
    // "website" là ô ẩn (honeypot) — bot thường tự điền vào
    if (website) return res.status(201).json({ ok: true });

    const n = String(name ?? '').trim().slice(0, 120);
    const e = String(email ?? '').trim().slice(0, 200);
    const m = String(message ?? '').trim().slice(0, 5000);
    if (!n || !m) throw new HttpError(400, 'Vui lòng nhập họ tên và nội dung');
    if (!isEmail(e)) throw new HttpError(400, 'Email không hợp lệ');

    unwrap(await supabase.from('messages').insert({ name: n, email: e, message: m }));
    res.status(201).json({ ok: true });
  })
);

export default router;
