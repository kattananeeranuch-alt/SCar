import DeleteButton from '@/components/DeleteButton';
import PeriodPicker from '@/components/PeriodPicker';
import { expensesInRange } from '@/lib/data';
import { baht, bahtSign, thDate } from '@/lib/format';
import { EXPENSE_CATEGORIES } from '@/lib/lists';
import { resolvePeriod, todayStr, type RawParams } from '@/lib/period';
import { addExpense, deleteExpense } from './actions';

export const dynamic = 'force-dynamic';

export default async function ExpensesPage({ searchParams }: { searchParams: Promise<RawParams> }) {
  const period = resolvePeriod(await searchParams);
  const list = await expensesInRange(period.from, period.to);
  const total = list.reduce((s, e) => s + Number(e.amount), 0);

  const byCat = new Map<string, number>();
  for (const e of list) byCat.set(e.category, (byCat.get(e.category) ?? 0) + Number(e.amount));
  const cats = Array.from(byCat.entries()).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">ค่าใช้จ่ายอื่น</h1>
        <p className="text-sm text-stone-500">ค่าใช้จ่ายของอู่ที่ไม่ได้ผูกกับงานซ่อม เช่น ค่าเช่า ค่าไฟ ค่าแรง</p>
      </div>

      <form action={addExpense} className="card grid gap-3 p-5 sm:grid-cols-[9rem_1fr_9rem_1fr_auto] sm:items-end">
        <div>
          <label className="label" htmlFor="expense_date">วันที่</label>
          <input id="expense_date" name="expense_date" type="date" required defaultValue={todayStr()} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="category">หมวด</label>
          <input id="category" name="category" list="cats" required placeholder="ค่าไฟ" className="input" />
          <datalist id="cats">{EXPENSE_CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
        </div>
        <div>
          <label className="label" htmlFor="amount">จำนวนเงิน</label>
          <input id="amount" name="amount" type="number" inputMode="decimal" min="0.01" step="any" required className="input num" />
        </div>
        <div>
          <label className="label" htmlFor="note">หมายเหตุ</label>
          <input id="note" name="note" className="input" />
        </div>
        <button className="btn btn-primary">เพิ่ม</button>
      </form>

      <PeriodPicker period={period} />

      <div className="grid gap-5 md:grid-cols-[1fr_16rem]">
        <section className="card overflow-hidden">
          {list.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-stone-400">ยังไม่มีค่าใช้จ่ายในช่วงนี้</p>
          ) : (
            <ul className="divide-y divide-stone-100">
              {list.map((e) => (
                <li key={e.id} className="flex items-center gap-3 px-5 py-3 text-sm">
                  <span className="w-20 shrink-0 text-stone-400">{thDate(e.expense_date)}</span>
                  <span className="min-w-0 flex-1 truncate">
                    {e.category}
                    {e.note && <span className="text-stone-400"> · {e.note}</span>}
                  </span>
                  <span className="num font-medium">{bahtSign(Number(e.amount))}</span>
                  <DeleteButton iconOnly action={deleteExpense.bind(null, e.id)} confirmText="ลบรายการนี้?" />
                </li>
              ))}
            </ul>
          )}
          <div className="flex justify-between border-t border-stone-200 bg-stone-50 px-5 py-3 text-sm font-medium">
            <span>รวม</span><span className="num">{bahtSign(total)}</span>
          </div>
        </section>

        <aside className="card h-fit p-5">
          <h2 className="mb-3 text-sm font-semibold">แยกตามหมวด</h2>
          {cats.length === 0 ? (
            <p className="text-sm text-stone-400">–</p>
          ) : (
            <ul className="space-y-3">
              {cats.map(([name, v]) => (
                <li key={name} className="text-sm">
                  <div className="flex justify-between"><span className="truncate">{name}</span><span className="num">{baht(v)}</span></div>
                  <div className="mt-1 h-1 rounded bg-stone-100"><div className="h-1 rounded bg-stone-900" style={{ width: `${(v / total) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
