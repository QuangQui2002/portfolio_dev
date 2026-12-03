/* Tạo lại frontend/data/image-manifest.js từ thư mục frontend/images/
 *    npm run images
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeManifest } from '../src/lib/image-manifest.js';

const FRONTEND = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../frontend');

const m = await writeManifest(FRONTEND);
console.log(`✔ Ảnh đại diện: ${m.avatar || '(chưa có)'}`);
for (const [folder, files] of Object.entries(m.projects)) {
  console.log(`  • ${folder}: ${files.length} ảnh${files.length ? ` (${files.join(', ')})` : ''}`);
}
