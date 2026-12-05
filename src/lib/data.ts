import 'server-only';
import { db } from './supabase';
import type { Expense, JobWithItems } from './types';

export const JOB_SELECT = '*, job_items(id,name,cost,price,note,sort)';
const PAGE = 1000;

type Res = PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>;

async function fetchAll<T>(build: (from: number, to: number) => Res): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await build(from, from + PAGE - 1);
    if (error) throw new Error(error.message);
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < PAGE) break;
  }
  return out;
}

export function jobsInRange(from: string, to: string) {
  return fetchAll<JobWithItems>((a, b) =>
    db()
      .from('jobs')
      .select(JOB_SELECT)
      .gte('job_date', from)
      .lte('job_date', to)
      .order('job_date', { ascending: false })
      .order('created_at', { ascending: false })
      .range(a, b),
  );
}

export function expensesInRange(from: string, to: string) {
  return fetchAll<Expense>((a, b) =>
    db()
      .from('expenses')
      .select('*')
      .gte('expense_date', from)
      .lte('expense_date', to)
      .order('expense_date', { ascending: false })
      .order('created_at', { ascending: false })
      .range(a, b),
  );
}
