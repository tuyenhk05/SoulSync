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

  return (
    <nav
      aria-label="Điều hướng chính SoulSync"
      className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-slate-800 bg-[#0E1426]/95 px-2 py-2 backdrop-blur"
    >
      <ul className="grid grid-cols-5 gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-12 flex-col items-center justify-center rounded-xl px-1 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  isActive
                    ? 'bg-indigo-500/20 text-indigo-200 ring-1 ring-indigo-400/50'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <span aria-hidden="true" className="text-base leading-none">
                  {item.symbol}
                </span>
                <span className="mt-1 truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
