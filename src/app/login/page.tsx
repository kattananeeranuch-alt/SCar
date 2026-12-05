'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!pin) return;
    setBusy(true);
    setErr('');
    const r = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });
    if (r.ok) {
      router.replace('/');
      router.refresh();
    } else {
      const j = await r.json().catch(() => ({}));
      setErr(j.error || 'เข้าสู่ระบบไม่สำเร็จ');
      setPin('');
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="card w-full max-w-xs p-7 text-center">
        <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900">
          <svg viewBox="0 0 32 32" className="h-6 w-6"><path d="M7 19l2.2-5.2A2 2 0 0111 12.6h10a2 2 0 011.8 1.2L25 19v4h-3v-1.5H10V23H7z" fill="#fff" /></svg>
        </div>
        <h1 className="text-lg font-semibold">S Car Home Garage</h1>
        <p className="mt-1 text-sm text-stone-500">กรอก PIN เพื่อเข้าใช้งาน</p>
        <input
          type="password"
          autoFocus
          autoComplete="current-password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          className="input mt-5 text-center text-lg tracking-[0.4em]"
          aria-label="PIN"
        />
        {err && <p className="mt-2 text-sm text-rose-600">{err}</p>}
        <button className="btn btn-primary mt-4 w-full" disabled={busy || !pin}>
          {busy ? 'กำลังตรวจสอบ…' : 'เข้าสู่ระบบ'}
        </button>
      </form>
    </main>
  );
}
