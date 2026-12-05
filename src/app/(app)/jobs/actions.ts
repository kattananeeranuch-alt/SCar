'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/supabase';
import { normalizePlate } from '@/lib/format';

const text = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim();

function parse(fd: FormData) {
  let raw: { name?: string; cost?: unknown; price?: unknown; note?: string }[] = [];
  try { raw = JSON.parse(text(fd, 'items') || '[]'); } catch { raw = []; }

  const items = raw
    .map((i, idx) => ({
      name: String(i.name ?? '').trim(),
      cost: Number(i.cost) || 0,
      price: Number(i.price) || 0,
      note: String(i.note ?? '').trim() || null,
      sort: idx,
    }))
    .filter((i) => i.name || i.cost || i.price);

  const plate = text(fd, 'plate');
  const row = {
    job_date: text(fd, 'job_date'),
    brand: text(fd, 'brand'),
    plate,
    plate_key: normalizePlate(plate),
    province: text(fd, 'province') || null,
    customer_name: text(fd, 'customer_name') || null,
    phone: text(fd, 'phone') || null,
    note: text(fd, 'note') || null,
  };
  if (!row.brand || !row.plate || !/^\d{4}-\d{2}-\d{2}$/.test(row.job_date)) {
    throw new Error('กรอกวันที่ ยี่ห้อรถ และทะเบียนให้ครบ');
  }
  return { row, items };
}

export async function createJob(fd: FormData) {
  const { row, items } = parse(fd);
  const sb = db();
  const { data, error } = await sb.from('jobs').insert(row).select('id').single();
  if (error) throw new Error(error.message);
  if (items.length) {
    const { error: e2 } = await sb.from('job_items').insert(items.map((i) => ({ ...i, job_id: data.id })));
    if (e2) {
      await sb.from('jobs').delete().eq('id', data.id);
      throw new Error(e2.message);
    }
  }
  revalidatePath('/', 'layout');
  redirect('/jobs');
}

export async function updateJob(id: string, fd: FormData) {
  const { row, items } = parse(fd);
  const sb = db();
  const { error } = await sb.from('jobs').update(row).eq('id', id);
  if (error) throw new Error(error.message);

  // เพิ่มรายการใหม่ก่อน แล้วค่อยลบของเก่า กันข้อมูลหายถ้าบันทึกพลาดกลางทาง
  const { data: old } = await sb.from('job_items').select('id').eq('job_id', id);
  if (items.length) {
    const { error: e2 } = await sb.from('job_items').insert(items.map((i) => ({ ...i, job_id: id })));
    if (e2) throw new Error(e2.message);
  }
  const oldIds = (old ?? []).map((o: { id: string }) => o.id);
  if (oldIds.length) await sb.from('job_items').delete().in('id', oldIds);

  revalidatePath('/', 'layout');
  redirect('/jobs');
}

export async function deleteJob(id: string) {
  const { error } = await db().from('jobs').delete().eq('id', id);
  if (error) throw new Error(error.message);
  revalidatePath('/', 'layout');
  redirect('/jobs');
}
