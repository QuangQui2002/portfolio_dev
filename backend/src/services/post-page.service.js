/* =====================================================================
 *  HTML cho /blog/:slug của bài đăng từ trang quản trị: giữ nguyên trang Vue,
 *  chỉ thay các thẻ <title>/<meta> giữa <!--seo--> … <!--/seo--> trong index.html
 *  để link chia sẻ hiện đúng tiêu đề, tóm tắt và ảnh bìa.
 * ===================================================================== */
import fs from 'node:fs/promises';
import { supabase, unwrap } from '../lib/supabase.js';
import { getContent } from './content.service.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const SEO_BLOCK = /<!--seo-->[\s\S]*?<!--\/seo-->/;

/** @returns {Promise<string|null>} null nếu không có bài viết này trong database */
export async function postPage(slug, { indexHtml, origin }) {
  const post = unwrap(
    await supabase.from('posts').select('title, summary, cover, published_at').eq('slug', slug).eq('published', true).maybeSingle()
  );
  if (!post) return null;

  const { profile } = await getContent();
  const title = `${post.title} | ${profile.name} — ${profile.title}`;
  const desc = (post.summary || profile.summary).slice(0, 200);
  const url = `${origin}/blog/${encodeURIComponent(slug)}`;
  const image = post.cover || `${origin}/og-image.jpg`;
  const head = [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(desc)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:image" content="${esc(image)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    `<meta name="twitter:image" content="${esc(image)}" />`,
    post.published_at && `<meta property="article:published_time" content="${esc(post.published_at)}" />`,
  ].filter(Boolean);

  const html = await fs.readFile(indexHtml, 'utf8');
  return html.replace(SEO_BLOCK, () => head.join('\n  '));
}
