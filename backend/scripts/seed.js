/* =====================================================================
 *  Đưa dữ liệu ban đầu từ frontend/src/data/cv-data.js lên Supabase
 *  + upload ảnh có sẵn trong frontend/src/assets/images/ lên Storage.
 *
 *    npm run seed          chỉ nạp khi các bảng còn trống
 *    npm run seed:force    XOÁ dữ liệu cũ (kinh nghiệm, học vấn, kỹ năng, dự án) rồi nạp lại
 * ===================================================================== */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { supabase, unwrap } from '../src/lib/supabase.js';
import { uploadImage, removeImages } from '../src/services/storage.service.js';
import { listImages, findAvatarFile } from '../src/lib/image-manifest.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(__dirname, '../../frontend/src');
const IMAGES = path.join(SRC, 'assets/images');
const FORCE = process.argv.includes('--force');

async function loadCvData() {
  const { default: data } = await import(pathToFileURL(path.join(SRC, 'data/cv-data.js')).href);
  return data;
}

/** Ảnh của 1 dự án theo đúng thứ tự website hiển thị: cover → images (cv-data.js) → phần còn lại */
async function projectFiles(p, dir) {
  const all = await listImages(dir);
  const order = [p.cover, ...(Array.isArray(p.images) ? p.images : [])].filter(Boolean).map((f) => f.normalize('NFC'));
  const first = [...new Set(order)].filter((f) => all.includes(f));
  return [...first, ...all.filter((f) => !first.includes(f))];
}

async function isEmpty(table) {
  const { count, error } = await supabase.from(table).select('id', { count: 'exact', head: true });
  if (error) throw new Error(`${table}: ${error.message} — bạn đã chạy supabase/schema.sql chưa?`);
  return !count;
}

async function main() {
  const D = await loadCvData();
  const P = D.profile;
  console.log(`→ Nạp dữ liệu cho: ${P.name}${FORCE ? ' (--force)' : ''}`);

  /* ---------- Profile ---------- */
  const avatarFile = await findAvatarFile(path.join(IMAGES, 'avatar'));
  const current = unwrap(await supabase.from('profile').select('avatar_path').eq('id', 1).maybeSingle());
  let avatar = {};
  if (avatarFile && (FORCE || !current?.avatar_path)) {
    const buf = await fs.readFile(path.join(IMAGES, 'avatar', avatarFile));
    const up = await uploadImage(buf, 'avatar');
    if (current?.avatar_path) await removeImages([current.avatar_path]);
    avatar = { avatar_url: up.url, avatar_path: up.path };
    console.log('  ✔ upload ảnh đại diện');
  }
  unwrap(
    await supabase.from('profile').upsert({
      id: 1,
      name: P.name,
      short_name: P.shortName,
      title: P.title,
      orientation: P.orientation,
      roles: P.roles,
      intro: P.intro,
      summary: P.summary,
      birthday: P.birthday || null,
      phone: P.phone,
      email: P.email,
      location: P.location,
      career_start: D.careerStart,
      github_username: D.github.username,
      github_repos: D.github.repos,
      links: P.links,
      ...avatar,
      updated_at: new Date().toISOString(),
    })
  );
  console.log('  ✔ hồ sơ');

  /* ---------- Danh sách ---------- */
  const lists = [
    ['experiences', D.experience.map((x, i) => ({ role: x.role, company: x.company || '', period: x.period, is_current: !!x.current, points: x.points, sort_order: i }))],
    ['educations', D.education.map((e, i) => ({ school: e.school, major: e.major, period: e.period, is_current: !!e.current, sort_order: i }))],
    ['skill_groups', D.skills.map((s, i) => ({ name: s.group, icon: s.icon, description: s.desc || '', items: s.items, sort_order: i }))],
  ];
  for (const [table, rows] of lists) {
    if (FORCE) unwrap(await supabase.from(table).delete().gt('id', 0));
    else if (!(await isEmpty(table))) {
      console.log(`  • bỏ qua ${table} (đã có dữ liệu)`);
      continue;
    }
    unwrap(await supabase.from(table).insert(rows));
    console.log(`  ✔ ${table}: ${rows.length}`);
  }

  /* ---------- Dự án + ảnh ---------- */
  if (FORCE) {
    const oldImgs = unwrap(await supabase.from('project_images').select('path'));
    await removeImages(oldImgs.map((i) => i.path));
    unwrap(await supabase.from('projects').delete().gt('id', 0));
  } else if (!(await isEmpty('projects'))) {
    console.log('  • bỏ qua projects (đã có dữ liệu)');
    return;
  }

  for (const [i, p] of D.projects.entries()) {
    const row = unwrap(
      await supabase
        .from('projects')
        .insert({
          name: p.name,
          slug: p.folder,
          language: p.language,
          description: p.description,
          highlights: p.highlights || [],
          tech: p.tech || [],
          github: p.github || '',
          demo: p.demo || '',
          in_cv: p.inCV !== false,
          is_visible: true,
          sort_order: i,
          role: p.role || '',
          duration: p.duration || '',
          team: p.team || '',
          problem: p.problem || '',
          solution: p.solution || '',
          challenges: p.challenges || [],
          results: p.results || [],
          lessons: p.lessons || [],
        })
        .select()
        .single()
    );
    const dir = path.join(IMAGES, 'projects', p.folder);
    const files = await projectFiles(p, dir);
    const imgs = [];
    for (const [k, f] of files.entries()) {
      const up = await uploadImage(await fs.readFile(path.join(dir, f)), `projects/${p.folder}`);
      imgs.push({ project_id: row.id, url: up.url, path: up.path, is_cover: k === 0, sort_order: k });
    }
    if (imgs.length) unwrap(await supabase.from('project_images').insert(imgs));
    console.log(`  ✔ dự án ${p.name} (${imgs.length} ảnh)`);
  }
}

main()
  .then(() => console.log('✔ Hoàn tất'))
  .catch((e) => {
    console.error('✖', e.message);
    process.exit(1);
  });
