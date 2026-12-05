import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { normalizePlate } from '@/lib/format';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const u = new URL(req.url);
  const plate = normalizePlate(u.searchParams.get('plate') ?? '');
  const province = (u.searchParams.get('province') ?? '').trim();
  if (plate.length < 2) return NextResponse.json({ count: 0 });

  let q = db()
    .from('jobs')
    .select('id,job_date,brand,province,customer_name,phone,job_items(price)')
    .eq('plate_key', plate)
    .order('job_date', { ascending: false })
    .limit(200);
  if (province) q = q.eq('province', province);

  const { data, error } = await q;
  if (error) return NextResponse.json({ count: 0, error: error.message }, { status: 500 });
  if (!data?.length) return NextResponse.json({ count: 0 });

  const latest = data[0] as {
    job_date: string; brand: string; province: string | null; customer_name: string | null; phone: string | null;
  };
  const total = (data as { job_items: { price: number }[] }[]).reduce(
    (s, j) => s + (j.job_items ?? []).reduce((a, i) => a + Number(i.price || 0), 0), 0,
  );
  return NextResponse.json({
    count: data.length,
    last_date: latest.job_date,
    brand: latest.brand,
    province: latest.province,
    customer_name: latest.customer_name,
    phone: latest.phone,
    total,
  });
}
