'use client';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Period } from '@/lib/period';

const VIEWS = [
  ['day', 'วัน'],
  ['week', 'สัปดาห์'],
  ['month', 'เดือน'],
  ['year', 'ปี'],
  ['range', 'กำหนดเอง'],
] as const;

export default function PeriodPicker({ period: p }: { period: Period }) {
  const path = usePathname();
  const sp = useSearchParams();
  const router = useRouter();

  const href = (patch: Record<string, string | undefined>) => {
    const q = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === undefined) q.delete(k);
      else q.set(k, v);
    }
    return `${path}?${q.toString()}`;
  };
  const go = (patch: Record<string, string | undefined>) => router.push(href(patch));

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="inline-flex w-full overflow-x-auto rounded-xl border border-stone-200 bg-white p-1 sm:w-auto">
        {VIEWS.map(([v, label]) => (
          <Link
            key={v}
            href={href({
              view: v,
              date: p.anchor,
              from: v === 'range' ? p.from : undefined,
              to: v === 'range' ? p.to : undefined,
            })}
            className={`flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-center text-sm transition sm:flex-none ${
              p.view === v ? 'bg-stone-900 text-white' : 'text-stone-500 hover:text-stone-900'
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      {p.view === 'range' ? (
        <div className="flex flex-wrap items-center gap-2">
          <input type="date" className="input !w-auto" value={p.from} onChange={(e) => e.target.value && go({ view: 'range', from: e.target.value, to: p.to })} />
          <span className="text-stone-400">–</span>
          <input type="date" className="input !w-auto" value={p.to} onChange={(e) => e.target.value && go({ view: 'range', from: p.from, to: e.target.value })} />
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-1.5">
          <Link href={href({ view: p.view, date: p.prev ?? undefined })} className="btn !px-2" aria-label="ก่อนหน้า"><ChevronLeft size={16} /></Link>
          <span className="min-w-[8.5rem] text-center text-sm font-medium">{p.label}</span>
          <Link href={href({ view: p.view, date: p.next ?? undefined })} className="btn !px-2" aria-label="ถัดไป"><ChevronRight size={16} /></Link>
          <Link href={href({ view: p.view, date: undefined })} className="btn">วันนี้</Link>
          <input
            type="date"
            aria-label="ไปที่วันที่"
            className="input !w-auto"
            value={p.anchor}
            onChange={(e) => e.target.value && go({ view: p.view, date: e.target.value })}
          />
        </div>
      )}
    </div>
  );
}
