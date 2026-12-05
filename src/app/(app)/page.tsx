import Link from 'next/link';
import JobTable from '@/components/JobTable';
import PeriodPicker from '@/components/PeriodPicker';
import StatCard from '@/components/StatCard';
import { DonutChart, TrendChart } from '@/components/Charts';
import { expensesInRange, jobsInRange } from '@/lib/data';
import { bahtSign } from '@/lib/format';
import { resolvePeriod, type RawParams } from '@/lib/period';
import { brandBreakdown, buildSeries, summarize } from '@/lib/stats';

export const dynamic = 'force-dynamic';

export default async function Dashboard({ searchParams }: { searchParams: Promise<RawParams> }) {
  const period = resolvePeriod(await searchParams);
  const [jobs, expenses] = await Promise.all([
    jobsInRange(period.from, period.to),
    expensesInRange(period.from, period.to),
  ]);

  const s = summarize(jobs, expenses);
  const series = buildSeries(period, jobs, expenses);
  const brands = brandBreakdown(jobs);
  const margin = s.revenue > 0 ? Math.round((s.net / s.revenue) * 100) : 0;
  const share = [
    { name: 'ต้นทุนงาน', value: s.cost, color: '#a8a29e' },
    { name: 'ค่าใช้จ่ายอื่น', value: s.other, color: '#d6d3d1' },
    { name: 'กำไรสุทธิ', value: Math.max(0, s.net), color: '#059669' },
  ].filter((x) => x.value > 0);

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-semibold tracking-tight">ภาพรวม</h1>
      <PeriodPicker period={period} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="รายรับ" value={bahtSign(s.revenue)} sub={`${s.jobs} งาน`} />
        <StatCard label="ต้นทุนงาน" value={bahtSign(s.cost)} sub={`กำไรจากงาน ${bahtSign(s.jobProfit)}`} />
        <StatCard label="ค่าใช้จ่ายอื่น" value={bahtSign(s.other)} sub="ค่าเช่า ค่าไฟ ค่าแรง ฯลฯ" />
        <StatCard label="กำไรสุทธิ" value={bahtSign(s.net)} sub={s.revenue > 0 ? `${margin}% ของรายรับ` : undefined} dark />
      </div>

      <section className="card p-5">
        <h2 className="mb-4 text-sm font-semibold">รายรับ รายจ่าย และกำไร</h2>
        <TrendChart data={series} />
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-4 text-sm font-semibold">สัดส่วนรายรับ</h2>
          <DonutChart data={share} />
        </section>
        <section className="card p-5">
          <h2 className="mb-4 text-sm font-semibold">รายรับแยกตามยี่ห้อรถ</h2>
          <DonutChart data={brands} />
        </section>
      </div>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 className="text-sm font-semibold">งานล่าสุด</h2>
          <Link href="/jobs" className="text-sm text-stone-500 underline">ดูทั้งหมด</Link>
        </div>
        <div className="mt-2"><JobTable jobs={jobs.slice(0, 6)} /></div>
      </section>
    </div>
  );
}
