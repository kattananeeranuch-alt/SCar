import Link from 'next/link';
import { Plus } from 'lucide-react';
import JobTable from '@/components/JobTable';
import PeriodPicker from '@/components/PeriodPicker';
import { jobsInRange } from '@/lib/data';
import { resolvePeriod, type RawParams } from '@/lib/period';

export const dynamic = 'force-dynamic';

export default async function JobsPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const period = resolvePeriod(await searchParams);
  const jobs = await jobsInRange(period.from, period.to);
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">งานซ่อม</h1>
        <Link href="/jobs/new" className="btn btn-primary"><Plus size={16} /> เพิ่มงาน</Link>
      </div>
      <PeriodPicker period={period} />
      <div className="card overflow-hidden"><JobTable jobs={jobs} footer /></div>
    </div>
  );
}
