import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();

/** So sánh chuỗi an toàn trước tấn công đo thời gian */
export function safeEqual(a, b) {
  return crypto.timingSafeEqual(sha(a), sha(b));
}

export function signToken(username) {
  return jwt.sign({ sub: username, role: 'admin' }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

/** Middleware: yêu cầu header  Authorization: Bearer <token> */
export function requireAdmin(req, res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Chưa đăng nhập' });
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (payload.role !== 'admin') throw new Error('role');
    req.admin = payload;
    next();
  } catch {
    res.status(401).json({ error: 'Phiên đăng nhập hết hạn hoặc không hợp lệ' });
  }
}
