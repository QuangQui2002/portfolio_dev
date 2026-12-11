/* =====================================================================
 *  Cập nhật <title> và thẻ meta (mô tả, ảnh xem trước khi chia sẻ link)
 *  khi chuyển trang. Bản HTML tạo sẵn lúc build (scripts/prerender.mjs)
 *  đã có sẵn các thẻ này cho Google / Facebook / Zalo đọc.
 * ===================================================================== */
import data from '@/data/cv-data.js';

function setTag(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) return el?.remove();
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function setHead({ title, description, image, type = 'website' }) {
  document.title = title;
  const url = location.origin + location.pathname;
  const img = image && !/^(https?:|data:)/.test(image) ? location.origin + image : image;
  setTag('name', 'description', description);
  setTag('property', 'og:title', title);
  setTag('property', 'og:description', description);
  setTag('property', 'og:url', url);
  setTag('property', 'og:type', type);
  if (img && !img.startsWith('data:')) {
    setTag('property', 'og:image', img);
    setTag('name', 'twitter:image', img);
  }
  setTag('name', 'twitter:card', 'summary_large_image');
  setTag('name', 'twitter:title', title);
  setTag('name', 'twitter:description', description);
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  // Luôn trỏ về tên miền chính, kể cả khi mở qua địa chỉ *.onrender.com
  canonical.href = (data.siteUrl || location.origin) + location.pathname;
}
