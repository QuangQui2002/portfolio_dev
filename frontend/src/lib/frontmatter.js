/* =====================================================================
 *  Đọc phần đầu (front matter) của file Markdown:
 *    ---
 *    title: Tiêu đề bài viết
 *    date: 2026-12-01
 *    tags: [Vue, Vite]
 *    draft: true
 *    ---
 *  Dùng chung cho trình duyệt và script build (không phụ thuộc Vite).
 * ===================================================================== */
function value(raw) {
  const v = raw.trim();
  if (/^\[.*\]$/.test(v)) {
    return v
      .slice(1, -1)
      .split(',')
      .map((x) => x.trim().replace(/^["']|["']$/g, ''))
      .filter(Boolean);
  }
  if (v === 'true') return true;
  if (v === 'false') return false;
  return v.replace(/^["']|["']$/g, '');
}

export function parseFrontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(text);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) data[line.slice(0, i).trim()] = value(line.slice(i + 1));
  }
  return { data, body: text.slice(m[0].length) };
}

/** Ước tính thời gian đọc (phút) */
export const readingTime = (body) => Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));

/** Chuẩn hoá 1 bài viết từ file Markdown */
export function postFromMarkdown(slug, text) {
  const { data, body } = parseFrontmatter(text);
  return {
    slug,
    title: data.title || slug,
    summary: data.summary || '',
    date: data.date || '',
    tags: Array.isArray(data.tags) ? data.tags : data.tags ? [data.tags] : [],
    lang: data.lang === 'en' ? 'en' : 'vi',
    cover: data.cover || '',
    draft: data.draft === true,
    minutes: readingTime(body),
    body,
  };
}
