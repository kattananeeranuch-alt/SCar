import {
  addDays, addMonths, addYears, endOfMonth, endOfWeek, endOfYear,
  format, parseISO, startOfMonth, startOfWeek, startOfYear,
} from 'date-fns';

export type View = 'day' | 'week' | 'month' | 'year' | 'range';
export type Period = {
  view: View;
  anchor: string;
  from: string;
  to: string;
  label: string;
  prev: string | null;
  next: string | null;
};
export type RawParams = Record<string, string | string[] | undefined>;

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const f = (d: Date) => format(d, 'yyyy-MM-dd');
const validDate = (s?: string) => !!s && ISO.test(s) && !Number.isNaN(parseISO(s).getTime());
const short = (d: Date) =>
  d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });

export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
export const todayStr = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' });

export function resolvePeriod(raw: RawParams, defaultView: View = 'month'): Period {
  const v = one(raw.view);
  const view: View =
    v === 'day' || v === 'week' || v === 'month' || v === 'year' || v === 'range' ? v : defaultView;
  const d = one(raw.date);
  const anchor = validDate(d) ? (d as string) : todayStr();
  const a = parseISO(anchor);

  let start: Date;
  let end: Date;
  let label: string;
  let prev: string | null = null;
  let next: string | null = null;

  if (view === 'day') {
    start = a; end = a;
    label = a.toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' });
    prev = f(addDays(a, -1)); next = f(addDays(a, 1));
  } else if (view === 'week') {
    start = startOfWeek(a, { weekStartsOn: 1 });
    end = endOfWeek(a, { weekStartsOn: 1 });
    label = `${short(start)} – ${short(end)}`;
    prev = f(addDays(a, -7)); next = f(addDays(a, 7));
  } else if (view === 'month') {
    start = startOfMonth(a); end = endOfMonth(a);
    label = a.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });
    prev = f(addMonths(a, -1)); next = f(addMonths(a, 1));
  } else if (view === 'year') {
    start = startOfYear(a); end = endOfYear(a);
    label = `ปี ${a.getFullYear() + 543}`;
    prev = f(addYears(a, -1)); next = f(addYears(a, 1));
  } else {
    const from = one(raw.from);
    const to = one(raw.to);
    start = validDate(from) ? parseISO(from as string) : startOfMonth(a);
    end = validDate(to) ? parseISO(to as string) : a;
    if (end < start) [start, end] = [end, start];
    label = `${short(start)} – ${short(end)}`;
  }

  return { view, anchor, from: f(start), to: f(end), label, prev, next };
}
