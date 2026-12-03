import crypto from 'node:crypto';
import multer from 'multer';
import { storage } from '../lib/supabase.js';
import { HttpError } from '../middleware/error.js';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** Multer giữ file trong RAM rồi đẩy thẳng lên Supabase Storage */
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 12 },
});

/** Nhận diện định dạng ảnh qua "magic bytes" — không tin vào tên file/mimetype client gửi */
function sniff(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' };
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: 'png', type: 'image/png' };
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return { ext: 'webp', type: 'image/webp' };
  if (buf.toString('ascii', 0, 4) === 'GIF8') return { ext: 'gif', type: 'image/gif' };
  return null;
}

/**
 * Upload 1 ảnh lên bucket.
 * @param {Buffer} buffer
 * @param {string} folder  vd: 'avatar' | 'projects/danny_shop'
 * @returns {{ path: string, url: string }}
 */
export async function uploadImage(buffer, folder) {
  const kind = sniff(buffer);
  if (!kind) throw new HttpError(400, 'Chỉ chấp nhận ảnh JPG, PNG, WEBP hoặc GIF');
  const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${kind.ext}`;
  const path = `${folder.replace(/^\/+|\/+$/g, '')}/${name}`;
  const { error } = await storage().upload(path, buffer, {
    contentType: kind.type,
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw Object.assign(new Error(error.message), { status: 500, details: error });
  const { data } = storage().getPublicUrl(path);
  return { path, url: data.publicUrl };
}

export async function removeImages(paths) {
  const list = paths.filter(Boolean);
  if (!list.length) return;
  const { error } = await storage().remove(list);
  if (error) console.warn('[storage] không xoá được:', list, error.message);
}
