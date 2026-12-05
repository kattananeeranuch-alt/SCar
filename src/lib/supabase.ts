import 'server-only';
import { createClient } from '@supabase/supabase-js';

// ใช้ service_role key ฝั่งเซิร์ฟเวอร์เท่านั้น (ห้ามขึ้นต้นด้วย NEXT_PUBLIC_)
export function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('ยังไม่ได้ตั้งค่า SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
