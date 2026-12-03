import { createClient } from '@supabase/supabase-js';
import { env, assertSupabaseEnv } from '../config/env.js';

assertSupabaseEnv();

/* Client dùng service_role key — chỉ chạy ở server, bỏ qua RLS */
export const supabase = createClient(env.supabaseUrl, env.supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export const storage = () => supabase.storage.from(env.bucket);

/** Ném lỗi nếu truy vấn Supabase thất bại, trả về data nếu thành công */
export function unwrap({ data, error }) {
  if (error) {
    const err = new Error(error.message);
    err.status = error.code === 'PGRST116' ? 404 : 500;
    err.details = error;
    throw err;
  }
  return data;
}
