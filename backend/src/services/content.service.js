/* =====================================================================
 *  Nội dung CV cho các tính năng phía server (chatbot, proxy GitHub…)
 *   - DATA_SOURCE=supabase → dữ liệu trong database (+ phần tĩnh như dịch vụ)
 *   - DATA_SOURCE=static   → frontend/src/data/cv-data.js
 * ===================================================================== */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { env } from '../config/env.js';

const DATA_FILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../frontend/src/data/cv-data.js');
let staticData;

export async function getStaticContent() {
  staticData ||= (await import(pathToFileURL(DATA_FILE).href)).default;
  return staticData;
}

export async function getContent() {
  const base = await getStaticContent();
  if (!env.useSupabase) return base;
  const { getCv } = await import('./cv.service.js');
  return { ...base, ...(await getCv()) };
}
