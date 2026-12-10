import { HttpError } from '../middleware/error.js';

/* =====================================================================
 *  Bộ lọc dữ liệu đầu vào đơn giản theo schema
 *    'text'   chuỗi (tối đa 2000 ký tự)     'text!' bắt buộc
 *    'long'   chuỗi dài (tối đa 10000)
 *    'list'   mảng chuỗi
 *    'bool'   true/false
 *    'int'    số nguyên
 *    'url'    http(s) URL hoặc rỗng
 *    'links'  mảng {key,label,value,url,icon}
 * ===================================================================== */

const str = (v, max) => String(v ?? '').trim().slice(0, max);

function isUrl(v) {
  if (!v) return true;
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

const casters = {
  text: (v) => str(v, 2000),
  long: (v) => str(v, 10000),
  markdown: (v) => str(v, 100000),
  list: (v) => {
    const arr = Array.isArray(v) ? v : String(v ?? '').split('\n');
    return arr.map((x) => str(x, 500)).filter(Boolean).slice(0, 100);
  },
  bool: (v) => v === true || v === 'true' || v === 1 || v === '1',
  int: (v) => {
    const n = Number.parseInt(v, 10);
    return Number.isFinite(n) ? n : 0;
  },
  url: (v, key) => {
    const s = str(v, 1000);
    if (!isUrl(s)) throw new HttpError(400, `"${key}" phải là link http(s) hợp lệ`);
    return s;
  },
  links: (v) => {
    if (!Array.isArray(v)) return [];
    return v.slice(0, 20).map((l) => {
      const url = str(l?.url, 1000);
      if (!isUrl(url)) throw new HttpError(400, `Link "${str(l?.label, 50)}" không hợp lệ`);
      return {
        key: str(l?.key, 50),
        label: str(l?.label, 100),
        value: str(l?.value, 200),
        url,
        icon: str(l?.icon, 100),
      };
    });
  },
};

/**
 * @param {object} body     dữ liệu client gửi
 * @param {object} schema   { field: 'text!' | 'list' | ... }
 * @param {object} opts     { partial: true } — bỏ qua field không gửi (dùng cho PATCH/PUT)
 */
export function clean(body, schema, { partial = false } = {}) {
  const out = {};
  for (const [key, rule] of Object.entries(schema)) {
    const required = rule.endsWith('!');
    const type = rule.replace('!', '');
    const has = body && Object.prototype.hasOwnProperty.call(body, key);
    if (!has) {
      if (required && !partial) throw new HttpError(400, `Thiếu trường "${key}"`);
      continue;
    }
    const value = casters[type](body[key], key);
    if (required && (value === '' || value == null)) throw new HttpError(400, `"${key}" không được để trống`);
    out[key] = value;
  }
  return out;
}

export function slugify(s) {
  return String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60) || 'project';
}

export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
