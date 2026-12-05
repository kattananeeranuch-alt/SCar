import JobForm from '@/components/JobForm';
import { one, todayStr, type RawParams } from '@/lib/period';
import { createJob } from '../actions';

export default async function NewJobPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-5 text-xl font-semibold tracking-tight">เพิ่มงานซ่อม</h1>
      <JobForm
        action={createJob}
        today={todayStr()}
        lookup
        defaults={{ brand: one(sp.brand), plate: one(sp.plate), province: one(sp.province) }}
      />
    </div>
  );
}
