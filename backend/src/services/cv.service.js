import { supabase, unwrap } from '../lib/supabase.js';

/* =====================================================================
 *  Gom dữ liệu từ các bảng thành đúng cấu trúc CV_DATA mà frontend dùng
 *  (xem frontend/data/cv-data.js) — nhờ vậy frontend không cần biết DB.
 * ===================================================================== */

const CACHE_MS = 30 * 1000;
let cache = { at: 0, data: null };

export function invalidateCv() {
  cache = { at: 0, data: null };
}

const byOrder = (q) => q.order('sort_order', { ascending: true }).order('id', { ascending: true });

export async function getCv() {
  if (cache.data && Date.now() - cache.at < CACHE_MS) return cache.data;

  const [profile, experiences, educations, skills, projects, images] = await Promise.all([
    supabase.from('profile').select('*').eq('id', 1).maybeSingle().then(unwrap),
    byOrder(supabase.from('experiences').select('*')).then(unwrap),
    byOrder(supabase.from('educations').select('*')).then(unwrap),
    byOrder(supabase.from('skill_groups').select('*')).then(unwrap),
    byOrder(supabase.from('projects').select('*').eq('is_visible', true)).then(unwrap),
    byOrder(supabase.from('project_images').select('id, project_id, url, is_cover, sort_order')).then(unwrap),
  ]);

  const p = profile || {};
  const data = {
    source: 'api',
    profile: {
      name: p.name || '',
      shortName: p.short_name || '',
      title: p.title || '',
      orientation: p.orientation || '',
      roles: p.roles?.length ? p.roles : [p.title].filter(Boolean),
      intro: p.intro || '',
      summary: p.summary || '',
      avatar: p.avatar_url || null,
      birthday: p.birthday || '',
      phone: p.phone || '',
      email: p.email || '',
      location: p.location || '',
      links: Array.isArray(p.links) ? p.links : [],
    },
    careerStart: p.career_start || '2023-01',
    github: { username: p.github_username || '', repos: p.github_repos || 0 },
    experience: experiences.map((x) => ({
      role: x.role,
      company: x.company,
      period: x.period,
      current: x.is_current,
      points: x.points || [],
    })),
    education: educations.map((e) => ({
      school: e.school,
      major: e.major,
      period: e.period,
      current: e.is_current,
    })),
    skills: skills.map((s) => ({ group: s.name, icon: s.icon, desc: s.description, items: s.items || [] })),
    projects: projects.map((pr) => {
      const imgs = images.filter((i) => i.project_id === pr.id);
      const cover = imgs.find((i) => i.is_cover) || imgs[0];
      // ảnh bìa đứng đầu gallery
      const ordered = cover ? [cover, ...imgs.filter((i) => i !== cover)] : imgs;
      return {
        id: pr.id,
        name: pr.name,
        folder: pr.slug,
        language: pr.language,
        description: pr.description,
        highlights: pr.highlights || [],
        tech: pr.tech || [],
        github: pr.github,
        demo: pr.demo,
        inCV: pr.in_cv,
        role: pr.role || '',
        duration: pr.duration || '',
        team: pr.team || '',
        problem: pr.problem || '',
        solution: pr.solution || '',
        challenges: pr.challenges || [],
        results: pr.results || [],
        lessons: pr.lessons || [],
        cover: cover?.url || null,
        images: ordered.map((i) => i.url),
      };
    }),
  };

  cache = { at: Date.now(), data };
  return data;
}
