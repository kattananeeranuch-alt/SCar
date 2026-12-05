import Link from 'next/link';
import { bahtSign, profitClass, thDate } from '@/lib/format';
import { jobTotals } from '@/lib/stats';
import type { JobWithItems } from '@/lib/types';

export default function JobTable({ jobs, footer = false }: { jobs: JobWithItems[]; footer?: boolean }) {
  if (!jobs.length) {
    return <p className="px-5 py-10 text-center text-sm text-stone-400">ยังไม่มีงานในช่วงนี้</p>;
  }
  let sc = 0, sp = 0;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-stone-100 text-left text-xs text-stone-400">
            <th className="px-4 py-2.5 font-normal">วันที่</th>
            <th className="px-4 py-2.5 font-normal">รถ</th>
            <th className="hidden px-4 py-2.5 font-normal md:table-cell">รายการ</th>
            <th className="hidden px-4 py-2.5 text-right font-normal sm:table-cell">ต้นทุน</th>
            <th className="px-4 py-2.5 text-right font-normal">ราคาสุทธิ</th>
            <th className="px-4 py-2.5 text-right font-normal">กำไร</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {jobs.map((j) => {
            const t = jobTotals(j);
            sc += t.cost; sp += t.price;
            const items = [...(j.job_items ?? [])].sort((a, b) => a.sort - b.sort).map((i) => i.name).filter(Boolean).join(', ');
            return (
              <tr key={j.id} className="hover:bg-stone-50">
                <td className="whitespace-nowrap px-4 py-3 text-stone-500">
                  <Link href={`/jobs/${j.id}`} className="block">{thDate(j.job_date)}</Link>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/jobs/${j.id}`} className="block">
                    <span className="font-medium">{j.plate}</span>
                    {j.province && <span className="text-stone-400"> {j.province}</span>}
                    <span className="block text-xs text-stone-400">{j.brand}</span>
                  </Link>
                </td>
                <td className="hidden max-w-[16rem] truncate px-4 py-3 text-stone-500 md:table-cell">{items || '–'}</td>
                <td className="num hidden px-4 py-3 text-right text-stone-500 sm:table-cell">{bahtSign(t.cost)}</td>
                <td className="num px-4 py-3 text-right">{bahtSign(t.price)}</td>
                <td className={`num px-4 py-3 text-right font-medium ${profitClass(t.profit)}`}>{bahtSign(t.profit)}</td>
              </tr>
            );
          })}
        </tbody>
        {footer && (
          <tfoot>
            <tr className="border-t border-stone-200 bg-stone-50 font-medium">
              <td className="px-4 py-3" colSpan={2}>รวม {jobs.length} งาน</td>
              <td className="hidden md:table-cell" />
              <td className="num hidden px-4 py-3 text-right sm:table-cell">{bahtSign(sc)}</td>
              <td className="num px-4 py-3 text-right">{bahtSign(sp)}</td>
              <td className={`num px-4 py-3 text-right ${profitClass(sp - sc)}`}>{bahtSign(sp - sc)}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
