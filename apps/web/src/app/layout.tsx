import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { MobileNav } from '@/components/MobileNav';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-jakarta',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-space',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SoulSync — Không gian Nội tâm & Cộng hưởng Tần số',
  description:
    'Nền tảng mạng xã hội phản chiếu nội tâm, hào quang cộng hưởng thời gian thực và Radar đồng điệu.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  themeColor: '#0B1020',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${plusJakarta.variable} ${spaceGrotesk.variable}`}>
      <body className="antialiased">
        <div className="relative mx-auto flex min-h-dvh max-w-md flex-col overflow-x-clip border-x border-slate-800/70 bg-[#0B1020] shadow-2xl">
          <div
            aria-hidden="true"
            className="animate-aura-drift pointer-events-none fixed left-1/2 top-[-120px] z-0 h-72 w-72 -translate-x-1/2 rounded-full bg-indigo-500/20 blur-3xl"
          />

          <header className="glass-deep sticky top-0 z-20 flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-grad">
                SoulSync
              </span>
              <p className="text-xs text-slate-300">Không gian Nội tâm · Cộng hưởng Tần số</p>
            </div>
            <a
              href="/admin"
              className="tap-target rounded-xl border border-slate-700/80 px-3 text-xs font-medium text-slate-200 transition hover:border-indigo-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              aria-label="Mở cổng Kiểm duyệt Quản trị viên"
            >
              Admin
            </a>
          </header>

          <main className="relative z-10 flex-1 px-4 pb-24 pt-5">{children}</main>

          <MobileNav />
        </div>
      </body>
    </html>
  );
}
