import { NextRequest, NextResponse } from 'next/server';
import { COOKIE, makeToken, safeEqual } from '@/lib/auth';

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === '/login' || pathname === '/api/login') return NextResponse.next();

  const pin = process.env.APP_PIN?.trim();
  if (!pin) return new NextResponse('ยังไม่ได้ตั้งค่า APP_PIN ใน environment variables', { status: 500 });

  const cookie = req.cookies.get(COOKIE)?.value ?? '';
  if (cookie && safeEqual(cookie, await makeToken(pin))) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.svg).*)'],
};
