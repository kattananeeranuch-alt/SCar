'use client';
import {
  Bar, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { baht, bahtSign } from '@/lib/format';

const PALETTE = ['#1c1917', '#57534e', '#a8a29e', '#d6d3d1', '#059669', '#6ee7b7', '#e7e5e4'];
const tip = {
  contentStyle: { borderRadius: 12, border: '1px solid #e7e5e4', boxShadow: 'none', fontSize: 12 },
};
const axisTick = { fontSize: 12, fill: '#78716c' };
const short = (n: number) => (Math.abs(n) >= 1000 ? `${Math.round(n / 100) / 10}k` : String(n));

export function TrendChart({ data }: { data: { label: string; revenue: number; expense: number; net: number }[] }) {
  const empty = data.every((d) => !d.revenue && !d.expense);
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500">
        <Dot c="#1c1917" t="รายรับ" />
        <Dot c="#d6d3d1" t="รายจ่าย (ต้นทุน + อื่นๆ)" />
        <Dot c="#059669" t="กำไรสุทธิ" line />
      </div>
      <div className="h-64">
        {empty ? (
          <p className="flex h-full items-center justify-center text-sm text-stone-400">ยังไม่มีข้อมูลในช่วงนี้</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <CartesianGrid vertical={false} stroke="#e7e5e4" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={axisTick} interval="preserveStartEnd" />
              <YAxis tickLine={false} axisLine={false} tick={axisTick} tickFormatter={short} width={44} />
              <Tooltip
                {...tip}
                cursor={{ fill: '#f5f5f4' }}
                formatter={(v: unknown, n: unknown) => [bahtSign(Number(v)), String(n)] as [string, string]}
              />
              <Bar dataKey="revenue" name="รายรับ" fill="#1c1917" radius={[4, 4, 0, 0]} maxBarSize={20} />
              <Bar dataKey="expense" name="รายจ่าย" fill="#d6d3d1" radius={[4, 4, 0, 0]} maxBarSize={20} />
              <Line type="monotone" dataKey="net" name="กำไรสุทธิ" stroke="#059669" strokeWidth={2} dot={false} />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

function Dot({ c, t, line }: { c: string; t: string; line?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span style={{ background: c }} className={line ? 'h-0.5 w-3 rounded' : 'h-2.5 w-2.5 rounded-sm'} />
      {t}
    </span>
  );
}

export function DonutChart({
  data, emptyText = 'ยังไม่มีข้อมูลในช่วงนี้',
}: { data: { name: string; value: number; color?: string }[]; emptyText?: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (!total) return <p className="flex h-52 items-center justify-center text-sm text-stone-400">{emptyText}</p>;
  const col = (i: number) => data[i].color ?? PALETTE[i % PALETTE.length];
  return (
    <div>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="none">
              {data.map((_, i) => <Cell key={i} fill={col(i)} />)}
            </Pie>
            <Tooltip {...tip} formatter={(v: unknown) => bahtSign(Number(v))} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 space-y-1.5 text-sm">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: col(i) }} />
            <span className="truncate text-stone-600">{d.name}</span>
            <span className="num ml-auto text-stone-900">{baht(d.value)}</span>
            <span className="num w-10 text-right text-xs text-stone-400">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
