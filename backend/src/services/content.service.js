/* =====================================================================
 *  Nội dung CV (hồ sơ, kinh nghiệm, dự án…) luôn nằm ở frontend:
 *  frontend/src/data/cv-data.js. Server chỉ đọc lại cho chatbot và proxy GitHub.
 * ===================================================================== */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DATA_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../frontend/src/data/cv-data.js');
let data;

export async function getContent() {
  data ||= (await import(pathToFileURL(DATA_FILE).href)).default;
  return data;
}
