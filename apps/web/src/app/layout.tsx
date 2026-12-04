import type { Metadata, Viewport } from 'next';
import './globals.css';
import { MobileNav } from '@/components/MobileNav';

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
    <html lang="vi">
      <body className="antialiased selection:bg-indigo-500/40 selection:text-white">
        <div className="mx-auto flex min-h-dvh max-w-md flex-col border-x border-slate-800/70 bg-[#0B1020] shadow-2xl">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-800/80 bg-[#0B1020]/90 px-4 py-3 backdrop-blur">
            <div>
              <span className="text-lg font-bold tracking-tight text-white">SoulSync</span>
              <p className="text-xs text-slate-300">Phản chiếu Nội tâm · MVP $0</p>
            </div>
            <a
              href="/admin"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-slate-700 px-3 text-xs font-medium text-slate-200 transition hover:border-indigo-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              aria-label="Mở trang Kiểm duyệt Quản trị viên"
            >
              Admin
            </a>
          </header>

          <main className="flex-1 px-4 pb-24 pt-5">{children}</main>

          <MobileNav />
        </div>
      </body>
    </html>
  );
}
