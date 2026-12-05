import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Plus } from 'lucide-react';
import StatCard from '@/components/StatCard';
import { JOB_SELECT } from '@/lib/data';
import { bahtSign, normalizePlate, profitClass, thDate } from '@/lib/format';
import { one, type RawParams } from '@/lib/period';
import { jobTotals } from '@/lib/stats';
import { db } from '@/lib/supabase';
import type { JobWithItems } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function VehiclePage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const sp = await searchParams;
  const plateRaw = one(sp.plate) ?? '';
  const plate = normalizePlate(plateRaw);
  const province = (one(sp.province) ?? '').trim();
  if (!plate) notFound();

  let q = db().from('jobs').select(JOB_SELECT).eq('plate_key', plate).order('job_date', { ascending: false }).limit(500);
  if (province) q = q.eq('province', province);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  const jobs = (data ?? []) as JobWithItems[];

  const addHref = `/jobs/new?plate=${encodeURIComponent(plateRaw)}&province=${encodeURIComponent(province)}&brand=${encodeURIComponent(jobs[0]?.brand ?? '')}`;
  let revenue = 0, profit = 0;
  for (const j of jobs) { const t = jobTotals(j); revenue += t.price; profit += t.profit; }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            {jobs[0]?.plate ?? plateRaw}
            {province && <span className="font-normal text-stone-400"> {province}</span>}
          </h1>
          <p className="text-sm text-stone-500">
            {jobs[0]?.brand ?? '–'}
            {jobs[0]?.customer_name ? ` · ${jobs[0].customer_name}` : ''}
            {jobs[0]?.phone ? ` · ${jobs[0].phone}` : ''}
          </p>
        </div>
        <Link href={addHref} className="btn btn-primary"><Plus size={16} /> เพิ่มงาน</Link>
      </div>

      {jobs.length === 0 ? (
        <div className="card px-5 py-10 text-center text-sm text-stone-400">
          ยังไม่เคยมีประวัติซ่อมของรถคันนี้ ถือเป็นลูกค้าใหม่
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="เข้าซ่อม" value={`${jobs.length} ครั้ง`} sub={`ครั้งแรก ${thDate(jobs[jobs.length - 1].job_date)}`} />
            <StatCard label="รายรับรวม" value={bahtSign(revenue)} />
            <StatCard label="กำไรรวม" value={bahtSign(profit)} dark />
          </div>

          <ul className="space-y-3">
            {jobs.map((j) => {
              const t = jobTotals(j);
              const items = [...(j.job_items ?? [])].sort((a, b) => a.sort - b.sort);
              return (
                <li key={j.id} className="card p-5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{thDate(j.job_date)}</p>
                    <Link href={`/jobs/${j.id}`} className="text-sm text-stone-500 underline">แก้ไข</Link>
                  </div>
                  <ul className="mt-3 divide-y divide-stone-100 text-sm">
                    {items.map((i) => (
                      <li key={i.id} className="flex items-center justify-between gap-3 py-1.5">
                        <span className="min-w-0 truncate">{i.name || '(ไม่ระบุ)'}</span>
                        <span className="num shrink-0 text-stone-500">{bahtSign(Number(i.price))}</span>
                      </li>
                    ))}
                  </ul>
                  {j.note && <p className="mt-2 text-sm text-stone-400">{j.note}</p>}
                  <div className="num mt-3 flex justify-between border-t border-stone-200 pt-3 text-sm">
                    <span className="text-stone-500">ราคาสุทธิ {bahtSign(t.price)}</span>
                    <span className={`font-medium ${profitClass(t.profit)}`}>กำไร {bahtSign(t.profit)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
