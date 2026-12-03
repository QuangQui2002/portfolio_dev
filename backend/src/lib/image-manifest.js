/* =====================================================================
 *  Đọc ảnh trong frontend/src/assets/images/ — dùng cho `npm run seed`
 *  (đưa ảnh có sẵn lên Supabase Storage).
 *  Thứ tự giống website: cover.* → 1, 2, 3… → các tên còn lại theo bảng chữ cái
 * ===================================================================== */
import fsp from 'node:fs/promises';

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
    return files.sort((a, b) => (rank(a) === rank(b) ? byName.compare(a, b) : rank(a) - rank(b)));
  } catch {
    return [];
  }
}

/** Ảnh đại diện: ưu tiên avatar.*, không có thì lấy ảnh đầu tiên trong thư mục */
export async function findAvatarFile(avatarDir) {
  const files = await listImages(avatarDir);
  return files.find((f) => /^avatar\./i.test(f)) || files[0] || null;
}
