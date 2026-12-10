/* Đọc / ghi cookie (không cần thêm thư viện) */
import { env } from '../config/env.js';

export function readCookies(req) {
  const out = {};
  for (const part of (req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export function setCookie(res, name, value, { maxAge, path = '/' } = {}) {
  res.cookie(name, value, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'lax',
    path,
    ...(maxAge ? { maxAge } : {}),
  });
}

export function clearCookie(res, name, path = '/') {
  res.clearCookie(name, { httpOnly: true, secure: env.isProd, sameSite: 'lax', path });
}
