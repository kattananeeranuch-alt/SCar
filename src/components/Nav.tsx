'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, LogOut, Plus, Receipt, Search, Wrench } from 'lucide-react';

const LINKS = [
  { href: '/', label: 'ภาพรวม', icon: LayoutDashboard },
  { href: '/jobs', label: 'งานซ่อม', icon: Wrench },
  { href: '/search', label: 'ค้นหารถ', icon: Search },
  { href: '/expenses', label: 'ค่าใช้จ่าย', icon: Receipt },
];

export default function Nav() {
  const path = usePathname();
  const router = useRouter();
  const active = (href: string) => {
    if (href === '/') return path === '/';
    if (href === '/search') return path.startsWith('/search') || path.startsWith('/vehicle');
    return path.startsWith(href);
  };

  async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    router.replace('/login');
    router.refresh();
  }

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-stone-50/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4">
          <Link href="/" className="text-[15px] font-semibold tracking-tight">S Car Home Garage</Link>
          <nav className="hidden gap-1 md:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-1.5 text-sm transition ${
                  active(l.href) ? 'bg-stone-900 text-white' : 'text-stone-500 hover:text-stone-900'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/jobs/new" className="btn btn-primary hidden md:inline-flex">
              <Plus size={16} /> เพิ่มงาน
            </Link>
            <button onClick={logout} className="btn !px-2.5" aria-label="ออกจากระบบ" title="ออกจากระบบ">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </header>

      <Link
        href="/jobs/new"
        aria-label="เพิ่มงาน"
        className="fixed bottom-20 right-4 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-stone-900 text-white shadow-lg md:hidden"
      >
        <Plus size={22} />
      </Link>

      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        {LINKS.map((l) => {
          const Icon = l.icon;
          return (
            <Link
              key={l.href}
              href={l.href}
              className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${
                active(l.href) ? 'text-stone-900' : 'text-stone-400'
              }`}
            >
              <Icon size={20} strokeWidth={active(l.href) ? 2.4 : 1.8} />
              {l.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
