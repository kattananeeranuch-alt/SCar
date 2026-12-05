import Link from 'next/link';
import { Search } from 'lucide-react';
import JobTable from '@/components/JobTable';
import { JOB_SELECT } from '@/lib/data';
import { bahtSign, normalizePlate, profitClass, thDate, vehicleHref } from '@/lib/format';
import { one, type RawParams } from '@/lib/period';
import { jobTotals } from '@/lib/stats';
import { db } from '@/lib/supabase';
import type { JobWithItems } from '@/lib/types';

export const dynamic = 'force-dynamic';

type V = { key: string; brand: string; plate: string; province: string | null; visits: number; last: string; revenue: number; profit: number };
const ISO = /^\d{4}-\d{2}-\d{2}$/;

export default async function SearchPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const sp = await searchParams;
  const raw = (one(sp.q) ?? '').trim();
  const d1 = ISO.test(one(sp.d) ?? '') ? (one(sp.d) as string) : '';
  const d2raw = ISO.test(one(sp.d2) ?? '') ? (one(sp.d2) as string) : '';
  // ใส่วันเดียว = ค้นเฉพาะวันนั้น, ใส่ 2 วัน = ค้นเป็นช่วง
  let from = d1 || d2raw;
  let to = d1 && d2raw ? d2raw : from;
  if (from && to && to < from) [from, to] = [to, from];
  const hasDate = !!from;

  const t = raw.replace(/[,()%*\\]/g, ' ').trim();
  const k = normalizePlate(t);

  let q = db()
    .from('jobs')
    .select(JOB_SELECT)
    .order('job_date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(t || hasDate ? 500 : 200);
  if (hasDate) q = q.gte('job_date', from).lte('job_date', to);
  if (t) {
    const parts = [`brand.ilike.%${t}%`, `plate.ilike.%${t}%`, `customer_name.ilike.%${t}%`, `phone.ilike.%${t}%`];
    if (k) parts.push(`plate_key.ilike.%${k}%`);
    q = q.or(parts.join(','));
  }
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  const jobs = (data ?? []) as JobWithItems[];

  const map = new Map<string, V>();
  for (const j of jobs) {
    const key = `${j.plate_key}|${j.province ?? ''}`;
    const tot = jobTotals(j);
    const v = map.get(key);
    if (v) {
      v.visits++; v.revenue += tot.price; v.profit += tot.profit;
    } else {
      map.set(key, { key, brand: j.brand, plate: j.plate, province: j.province, visits: 1, last: j.job_date, revenue: tot.price, profit: tot.profit });
    }
  }
  const vehicles = Array.from(map.values());
  const dateLabel = hasDate ? (from === to ? thDate(from) : `${thDate(from)} – ${thDate(to)}`) : '';
  const filtered = !!t || hasDate;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <h1 className="text-xl font-semibold tracking-tight">ค้นหารถ</h1>

      <form action="/search" method="get" className="card space-y-3 p-4">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input name="q" defaultValue={raw} placeholder="ทะเบียน ยี่ห้อ ชื่อลูกค้า หรือเบอร์โทร" className="input !pl-9" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="d">วันที่</label>
            <input id="d" name="d" type="date" defaultValue={d1} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="d2">ถึงวันที่ (ไม่บังคับ)</label>
            <input id="d2" name="d2" type="date" defaultValue={d2raw} className="input" />
          </div>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-primary flex-1 sm:flex-none">ค้นหา</button>
          {filtered && <Link href="/search" className="btn">ล้าง</Link>}
        </div>
      </form>

      <p className="text-sm text-stone-400">
        {filtered
          ? hasDate
            ? `พบ ${jobs.length} งาน · ${dateLabel}${t ? ` · "${t}"` : ''}`
            : `พบ ${vehicles.length} คัน`
          : 'รถที่เข้าซ่อมล่าสุด'}
      </p>

      {jobs.length === 0 ? (
        <div className="card px-5 py-10 text-center text-sm text-stone-400">
          ไม่พบรายการที่ตรงกับเงื่อนไข
          <div className="mt-3"><Link href="/jobs/new" className="btn btn-primary">เพิ่มงานใหม่</Link></div>
        </div>
      ) : hasDate ? (
        <div className="card overflow-hidden"><JobTable jobs={jobs} footer /></div>
      ) : (
        <ul className="card divide-y divide-stone-100 overflow-hidden">
          {vehicles.map((v) => (
            <li key={v.key}>
              <Link href={vehicleHref(v.plate, v.province)} className="flex items-center gap-4 px-5 py-4 hover:bg-stone-50">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {v.plate}
                    {v.province && <span className="font-normal text-stone-400"> {v.province}</span>}
                  </p>
                  <p className="text-sm text-stone-500">
                    {v.brand} · มา {v.visits} ครั้ง · ล่าสุด {thDate(v.last)}
                  </p>
                </div>
                <div className="num text-right text-sm">
                  <p>{bahtSign(v.revenue)}</p>
                  <p className={`text-xs ${profitClass(v.profit)}`}>กำไร {bahtSign(v.profit)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
