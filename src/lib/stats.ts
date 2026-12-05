import { differenceInCalendarDays, eachDayOfInterval, eachMonthOfInterval, format, parseISO } from 'date-fns';
import type { Period } from './period';
import type { Expense, JobWithItems } from './types';

export function jobTotals(j: JobWithItems) {
  let cost = 0;
  let price = 0;
  for (const i of j.job_items ?? []) {
    cost += Number(i.cost) || 0;
    price += Number(i.price) || 0;
  }
  return { cost, price, profit: price - cost };
}

export function summarize(jobs: JobWithItems[], expenses: Expense[]) {
  let revenue = 0;
  let cost = 0;
  for (const j of jobs) {
    const t = jobTotals(j);
    revenue += t.price;
    cost += t.cost;
  }
  const other = expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  return { revenue, cost, other, jobProfit: revenue - cost, net: revenue - cost - other, jobs: jobs.length };
}

export function buildSeries(p: Period, jobs: JobWithItems[], expenses: Expense[]) {
  const start = parseISO(p.from);
  const end = parseISO(p.to);
  const days = differenceInCalendarDays(end, start) + 1;
  const monthly = p.view === 'year' || (p.view === 'range' && days > 62);

  const buckets = new Map<string, { label: string; revenue: number; expense: number }>();
  if (monthly) {
    for (const m of eachMonthOfInterval({ start, end })) {
      buckets.set(format(m, 'yyyy-MM'), {
        label: m.toLocaleDateString('th-TH', { month: 'short' }),
        revenue: 0,
        expense: 0,
      });
    }
  } else {
    for (const d of eachDayOfInterval({ start, end })) {
      buckets.set(format(d, 'yyyy-MM-dd'), {
        label: p.view === 'week' ? d.toLocaleDateString('th-TH', { weekday: 'short' }) : String(d.getDate()),
        revenue: 0,
        expense: 0,
      });
    }
  }
  const keyOf = (s: string) => (monthly ? s.slice(0, 7) : s);

  for (const j of jobs) {
    const b = buckets.get(keyOf(j.job_date));
    if (!b) continue;
    const t = jobTotals(j);
    b.revenue += t.price;
    b.expense += t.cost;
  }
  for (const e of expenses) {
    const b = buckets.get(keyOf(e.expense_date));
    if (b) b.expense += Number(e.amount) || 0;
  }
  return Array.from(buckets.values()).map((b) => ({ ...b, net: b.revenue - b.expense }));
}

export function brandBreakdown(jobs: JobWithItems[], top = 6) {
  const m = new Map<string, { name: string; value: number }>();
  for (const j of jobs) {
    const key = j.brand.trim().toLowerCase();
    const cur = m.get(key) ?? { name: j.brand.trim(), value: 0 };
    cur.value += jobTotals(j).price;
    m.set(key, cur);
  }
  const arr = Array.from(m.values()).filter((x) => x.value > 0).sort((a, b) => b.value - a.value);
  const head = arr.slice(0, top);
  const rest = arr.slice(top).reduce((s, x) => s + x.value, 0);
  if (rest > 0) head.push({ name: 'อื่นๆ', value: rest });
  return head;
}
