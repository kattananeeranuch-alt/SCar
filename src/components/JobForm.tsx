'use client';
import { useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import { Plus, X } from 'lucide-react';
import { BRANDS, PROVINCES } from '@/lib/lists';
import { bahtSign, profitClass, thDate, vehicleHref } from '@/lib/format';
import type { JobWithItems } from '@/lib/types';

let n = 0;
const uid = () => `r${++n}`;
type Row = { key: string; name: string; cost: string; price: string; note: string };
const blank = (): Row => ({ key: uid(), name: '', cost: '', price: '', note: '' });
type Hint = {
  count: number; last_date?: string; brand?: string;
  province?: string | null; customer_name?: string | null; phone?: string | null; total?: number;
};

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn btn-primary">
      {pending ? 'กำลังบันทึก…' : label}
    </button>
  );
}

export default function JobForm({
  job, defaults, action, today, lookup = false,
}: {
  job?: JobWithItems;
  defaults?: { brand?: string; plate?: string; province?: string };
  action: (fd: FormData) => Promise<void>;
  today: string;
  lookup?: boolean;
}) {
  const [brand, setBrand] = useState(job?.brand ?? defaults?.brand ?? '');
  const [plate, setPlate] = useState(job?.plate ?? defaults?.plate ?? '');
  const [province, setProvince] = useState(job?.province ?? defaults?.province ?? '');
  const [customer, setCustomer] = useState(job?.customer_name ?? '');
  const [phone, setPhone] = useState(job?.phone ?? '');
  const [hint, setHint] = useState<Hint | null>(null);
  const [rows, setRows] = useState<Row[]>(() =>
    job?.job_items?.length
      ? job.job_items.map((i) => ({
          key: uid(), name: i.name, cost: i.cost ? String(i.cost) : '', price: i.price ? String(i.price) : '', note: i.note ?? '',
        }))
      : [blank()],
  );

  useEffect(() => {
    if (!lookup) return;
    if (plate.replace(/[\s-]/g, '').length < 3) { setHint(null); return; }
    const t = setTimeout(async () => {
      try {
        const r = await fetch(`/api/vehicle?plate=${encodeURIComponent(plate)}&province=${encodeURIComponent(province)}`);
        if (r.ok) setHint(await r.json());
      } catch { /* ignore */ }
    }, 350);
    return () => clearTimeout(t);
  }, [plate, province, lookup]);

  const num = (s: string) => Number(s) || 0;
  const upd = (key: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const tCost = rows.reduce((s, r) => s + num(r.cost), 0);
  const tPrice = rows.reduce((s, r) => s + num(r.price), 0);
  const itemsJson = JSON.stringify(rows.map(({ name, cost, price, note }) => ({ name, cost, price, note })));

  function fill() {
    if (!hint) return;
    if (hint.brand) setBrand(hint.brand);
    if (hint.province && !province) setProvince(hint.province);
    if (hint.customer_name && !customer) setCustomer(hint.customer_name);
    if (hint.phone && !phone) setPhone(hint.phone);
  }

  const grid = 'grid grid-cols-2 gap-2 sm:grid-cols-[1fr_7rem_7rem_6rem_1fr_2rem]';

  return (
    <form action={action} className="space-y-6">
      <input type="hidden" name="items" value={itemsJson} />

      <section className="card space-y-4 p-5">
        <h2 className="text-sm font-semibold">ข้อมูลรถ</h2>
        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className="label" htmlFor="job_date">วันที่</label>
            <input id="job_date" name="job_date" type="date" required defaultValue={job?.job_date ?? today} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="brand">ยี่ห้อรถ</label>
            <input id="brand" name="brand" required list="brands" value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Toyota" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="plate">ทะเบียน</label>
            <input id="plate" name="plate" required value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="1กข 1234" className="input" />
          </div>
          <div>
            <label className="label" htmlFor="province">จังหวัด</label>
            <input id="province" name="province" list="provinces" value={province} onChange={(e) => setProvince(e.target.value)} placeholder="กรุงเทพมหานคร" className="input" />
          </div>
        </div>

        {lookup && hint && hint.count > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            <span>
              ลูกค้าเก่า: {hint.brand} เข้ามาแล้ว {hint.count} ครั้ง
              {hint.last_date ? ` (ล่าสุด ${thDate(hint.last_date)})` : ''}
            </span>
            <button type="button" onClick={fill} className="font-medium underline">ใช้ข้อมูลเดิม</button>
            <Link href={vehicleHref(plate, province)} target="_blank" className="font-medium underline">ดูประวัติ</Link>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="customer_name">ชื่อลูกค้า (ไม่บังคับ)</label>
            <input id="customer_name" name="customer_name" value={customer} onChange={(e) => setCustomer(e.target.value)} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="phone">เบอร์โทร (ไม่บังคับ)</label>
            <input id="phone" name="phone" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" />
          </div>
        </div>
      </section>

      <section className="card p-5">
        <h2 className="mb-3 text-sm font-semibold">รายการซ่อม</h2>
        <div className={`${grid} mb-1.5 hidden text-xs text-stone-400 sm:grid`}>
          <span>รายการ</span><span>ต้นทุน</span><span>ราคาสุทธิ</span><span className="text-right">กำไร</span><span>หมายเหตุ</span><span />
        </div>
        <div className="space-y-3 sm:space-y-2">
          {rows.map((r) => {
            const profit = num(r.price) - num(r.cost);
            return (
              <div key={r.key} className={`${grid} items-center border-b border-stone-100 pb-3 sm:border-0 sm:pb-0`}>
                <input value={r.name} onChange={(e) => upd(r.key, { name: e.target.value })} placeholder="เช่น เปลี่ยนหัวเทียน" aria-label="รายการ" className="input col-span-2 sm:col-span-1" />
                <input type="number" inputMode="decimal" min="0" step="any" value={r.cost} onChange={(e) => upd(r.key, { cost: e.target.value })} placeholder="ต้นทุน" aria-label="ต้นทุน" className="input num" />
                <input type="number" inputMode="decimal" min="0" step="any" value={r.price} onChange={(e) => upd(r.key, { price: e.target.value })} placeholder="ราคาสุทธิ" aria-label="ราคาสุทธิ" className="input num" />
                <span className={`num text-right text-sm font-medium ${profitClass(profit)} col-span-2 sm:col-span-1`}>
                  <span className="mr-2 text-xs font-normal text-stone-400 sm:hidden">กำไร</span>{bahtSign(profit)}
                </span>
                <input value={r.note} onChange={(e) => upd(r.key, { note: e.target.value })} placeholder="หมายเหตุ" aria-label="หมายเหตุ" className="input col-span-1" />
                <button type="button" onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((x) => x.key !== r.key) : [blank()]))} className="justify-self-end rounded-md p-1.5 text-stone-300 hover:bg-stone-100 hover:text-stone-700" aria-label="ลบแถว">
                  <X size={16} />
                </button>
              </div>
            );
          })}
        </div>

        <button type="button" onClick={() => setRows((rs) => [...rs, blank()])} className="btn mt-3">
          <Plus size={16} /> เพิ่มรายการ
        </button>

        <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-stone-200 pt-4 text-sm">
          <div><dt className="text-xs text-stone-400">รวมต้นทุน</dt><dd className="num mt-0.5 font-medium">{bahtSign(tCost)}</dd></div>
          <div><dt className="text-xs text-stone-400">รวมราคาสุทธิ</dt><dd className="num mt-0.5 font-medium">{bahtSign(tPrice)}</dd></div>
          <div><dt className="text-xs text-stone-400">รวมกำไร</dt><dd className={`num mt-0.5 text-base font-semibold ${profitClass(tPrice - tCost)}`}>{bahtSign(tPrice - tCost)}</dd></div>
        </dl>
      </section>

      <section className="card p-5">
        <label className="label" htmlFor="note">หมายเหตุงาน</label>
        <textarea id="note" name="note" rows={2} defaultValue={job?.note ?? ''} className="input" />
      </section>

      <div className="flex items-center gap-2">
        <Submit label="บันทึก" />
        <Link href="/jobs" className="btn">ยกเลิก</Link>
      </div>

      <datalist id="brands">{BRANDS.map((b) => <option key={b} value={b} />)}</datalist>
      <datalist id="provinces">{PROVINCES.map((p) => <option key={p} value={p} />)}</datalist>
    </form>
  );
}
