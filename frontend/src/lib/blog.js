/* =====================================================================
 *  BLOG
 *   - Bài viết dạng file: src/content/blog/<slug>.md (tên file = đường dẫn /blog/<slug>)
 *   - Bài đăng từ trang quản trị (chế độ Supabase): lấy qua /api/posts
 *  Bài có `draft: true` chỉ hiện khi chạy `npm run dev`.
 * ===================================================================== */
import { marked } from 'marked';
import { postFromMarkdown, readingTime } from './frontmatter.js';
import { api } from './api.js';

const files = import.meta.glob('../content/blog/*.md', { eager: true, query: '?raw', import: 'default' });

const localPosts = Object.entries(files)
  .map(([path, text]) => postFromMarkdown(path.split('/').pop().replace(/\.md$/, ''), text))
  .filter((p) => import.meta.env.DEV || !p.draft);

marked.setOptions({ gfm: true, breaks: false });

export const renderMarkdown = (md) => marked.parse(md || '');

const byDate = (a, b) => String(b.date).localeCompare(String(a.date));

/** Danh sách bài viết (không kèm nội dung đầy đủ) */
export async function listPosts(withApi) {
  let remote = [];
  if (withApi) {
    try {
      remote = (await api('/posts')).map((p) => ({
        slug: p.slug,
        title: p.title,
        summary: p.summary,
        date: (p.published_at || '').slice(0, 10),
        tags: p.tags || [],
        lang: p.lang || 'vi',
        cover: p.cover || '',
        remote: true,
      }));
    } catch {
      /* không có backend → chỉ dùng bài viết dạng file */
    }
  }
  const slugs = new Set(remote.map((p) => p.slug));
  return [...remote, ...localPosts.filter((p) => !slugs.has(p.slug))].sort(byDate);
}

/** 1 bài viết đầy đủ (kèm HTML) */
export async function getPost(slug, withApi) {
  if (withApi) {
    try {
      const p = await api(`/posts/${encodeURIComponent(slug)}`);
      return {
        slug: p.slug,
        title: p.title,
        summary: p.summary,
        date: (p.published_at || '').slice(0, 10),
        tags: p.tags || [],
        lang: p.lang || 'vi',
        cover: p.cover || '',
        minutes: readingTime(p.content || ''),
        html: renderMarkdown(p.content),
      };
    } catch {
      /* thử bài viết dạng file */
    }
  }
  const p = localPosts.find((x) => x.slug === slug);
  return p ? { ...p, html: renderMarkdown(p.body) } : null;
}

/** Danh sách nhẹ dùng cho bảng lệnh Ctrl+K (đồng bộ, chỉ bài dạng file) */
export const localPostIndex = localPosts.map(({ slug, title, date }) => ({ slug, title, date }));
