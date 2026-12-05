import { NextResponse } from 'next/server';
import { COOKIE, makeToken, safeEqual } from '@/lib/auth';

export async function POST(req: Request) {
  const expected = process.env.APP_PIN?.trim();
  if (!expected) return NextResponse.json({ error: 'ยังไม่ได้ตั้งค่า APP_PIN' }, { status: 500 });

  const body = await req.json().catch(() => ({}));
  const pin = typeof body?.pin === 'string' ? body.pin.trim() : '';
  const ok = safeEqual(await makeToken(pin), await makeToken(expected));

  if (!ok) {
    await new Promise((r) => setTimeout(r, 800)); // หน่วงเล็กน้อยกันเดา PIN
    return NextResponse.json({ error: 'PIN ไม่ถูกต้อง' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await makeToken(expected), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
