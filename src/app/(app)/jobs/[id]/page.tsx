import { notFound } from 'next/navigation';
import JobForm from '@/components/JobForm';
import DeleteButton from '@/components/DeleteButton';
import { JOB_SELECT } from '@/lib/data';
import { db } from '@/lib/supabase';
import { todayStr } from '@/lib/period';
import { vehicleHref } from '@/lib/format';
import type { JobWithItems } from '@/lib/types';
import Link from 'next/link';
import { deleteJob, updateJob } from '../actions';

export const dynamic = 'force-dynamic';

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data, error } = await db().from('jobs').select(JOB_SELECT).eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const job = data as JobWithItems;
  job.job_items = [...(job.job_items ?? [])].sort((a, b) => a.sort - b.sort);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">แก้ไขงานซ่อม</h1>
          <Link href={vehicleHref(job.plate, job.province)} className="text-sm text-stone-500 underline">
            ดูประวัติรถคันนี้
          </Link>
        </div>
        <DeleteButton action={deleteJob.bind(null, id)} confirmText="ลบงานนี้ถาวร?" label="ลบงาน" />
      </div>
      <JobForm job={job} action={updateJob.bind(null, id)} today={todayStr()} />
    </div>
  );
}
