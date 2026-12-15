'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { href: '/', label: 'Nội tâm', symbol: '✦' },
  { href: '/resonance', label: 'Cộng hưởng', symbol: '◎' },
  { href: '/radar', label: 'Radar', symbol: '◈' },
  { href: '/mirror', label: 'AI Mirror', symbol: '☾' },
  { href: '/chat', label: 'Chat', symbol: '✉' },
] as const;

export function MobileNav() {
  const pathname = usePathname();

  // Tách biệt hoàn toàn luồng Admin (/admin) khỏi thanh điều hướng Client
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  return (
    <nav
      aria-label="Điều hướng chính SoulSync"
      className="glass-deep safe-bottom fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-slate-800/80 px-2 py-2"
    >
      <ul className="grid grid-cols-5 gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`tap-target w-full flex-col rounded-xl px-1 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  isActive
                    ? 'grad-brand text-white shadow-md shadow-indigo-500/25'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <span aria-hidden="true" className="text-base leading-none">
                  {item.symbol}
                </span>
                <span className="mt-1 truncate text-[11px]">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
