import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { requireAdmin, safeEqual, signToken } from '../middleware/auth.js';

const router = Router();

/** Chống dò mật khẩu: 10 lần thử / 15 phút mỗi IP */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: 'Đăng nhập sai quá nhiều lần, vui lòng thử lại sau 15 phút.' },
});

router.post('/login', loginLimiter, (req, res) => {
  const { username, password } = req.body || {};
  const okUser = safeEqual(username ?? '', env.adminUsername);
  const okPass = safeEqual(password ?? '', env.adminPassword);
  if (!(okUser && okPass)) return res.status(401).json({ error: 'Sai tài khoản hoặc mật khẩu' });
  res.json({ token: signToken(env.adminUsername), username: env.adminUsername });
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({ username: req.admin.sub });
});

export default router;
