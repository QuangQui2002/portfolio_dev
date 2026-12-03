/* =====================================================================
 *  Quét thư mục frontend/images/ → tạo frontend/data/image-manifest.js
 *  để website biết có những ảnh nào (đặt tên file tuỳ ý).
 *
 *  Thứ tự ảnh trong 1 thư mục dự án:
 *    cover.* → 1, 2, 3… → các tên còn lại theo bảng chữ cái
 *  Ảnh bìa có thể chỉ định riêng bằng  cover: 'ten-file.png'  trong cv-data.js
 * ===================================================================== */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';

export const IMG_EXT = /\.(jpe?g|png|webp|gif|avif)$/i;

const byName = new Intl.Collator('vi', { numeric: true, sensitivity: 'base' });
const rank = (f) => {
  const base = f.replace(IMG_EXT, '').toLowerCase();
  if (base === 'cover') return -1;
  return /^\d+$/.test(base) ? Number(base) : Infinity;
};

/** Danh sách file ảnh trong 1 thư mục, đã sắp xếp. Thư mục không tồn tại → [] */
export async function listImages(dir) {
  try {
    const files = (await fsp.readdir(dir, { withFileTypes: true }))
      .filter((d) => d.isFile() && IMG_EXT.test(d.name))
      .map((d) => d.name.normalize('NFC'));
    return files.sort((a, b) => {
      const ra = rank(a);
      const rb = rank(b);
      return ra === rb ? byName.compare(a, b) : ra - rb;
    });
  } catch {
    return [];
  }
}

/** Ảnh đại diện: ưu tiên avatar.*, không có thì lấy ảnh đầu tiên trong thư mục */
export async function findAvatarFile(avatarDir) {
  const files = await listImages(avatarDir);
  return files.find((f) => /^avatar\./i.test(f)) || files[0] || null;
}

export async function buildManifest(frontendDir) {
  const imagesDir = path.join(frontendDir, 'images');
  const avatar = await findAvatarFile(path.join(imagesDir, 'avatar'));
  const projects = {};
  const projDir = path.join(imagesDir, 'projects');
  let folders = [];
  try {
    folders = (await fsp.readdir(projDir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name);
  } catch {}
  for (const folder of folders.sort(byName.compare)) {
    projects[folder] = await listImages(path.join(projDir, folder));
  }
  return { avatar: avatar ? `images/avatar/${avatar}` : null, projects };
}

/** Ghi file manifest; chỉ ghi khi nội dung thay đổi. Trả về manifest. */
export async function writeManifest(frontendDir) {
  const manifest = await buildManifest(frontendDir);
  const out = path.join(frontendDir, 'data', 'image-manifest.js');
  const code =
    '/* TỰ ĐỘNG TẠO — không sửa tay. Chạy `npm run images` (hoặc `npm run dev`) để cập nhật. */\n' +
    `window.IMAGE_MANIFEST = ${JSON.stringify(manifest, null, 2)};\n`;
  const old = await fsp.readFile(out, 'utf8').catch(() => '');
  if (old !== code) await fsp.writeFile(out, code, 'utf8');
  return manifest;
}

/** Dev: theo dõi thư mục ảnh, thêm/xoá/đổi tên ảnh là manifest tự cập nhật */
export function watchImages(frontendDir, onChange) {
  let timer;
  try {
    return fs.watch(path.join(frontendDir, 'images'), { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(async () => {
        try {
          onChange?.(await writeManifest(frontendDir));
        } catch (e) {
          console.warn('⚠ Không cập nhật được danh sách ảnh:', e.message);
        }
      }, 300);
    });
  } catch (e) {
    console.warn('⚠ Không theo dõi được thư mục ảnh:', e.message);
    return null;
  }
}
