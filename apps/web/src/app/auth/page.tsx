'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ErrorBanner } from '@/components/UiStates';
import { clientAuthService } from '@/services/client/auth.service';
import { ApiClientError } from '@/services/http';

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        await clientAuthService.login(email.trim(), password);
      } else {
        await clientAuthService.register({
          email: email.trim(),
          username: username.trim(),
          displayName: displayName.trim() || undefined,
          password,
        });
      }
      router.push('/');
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể kết nối máy chủ xác thực. Vui lòng thử lại.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-rise-in space-y-5">
      <section className="glass rounded-3xl p-6 text-center">
        <p className="text-xs font-medium uppercase tracking-widest text-indigo-300">
          SoulSync Identity
        </p>
        <h1 className="font-display mt-2 text-2xl font-bold text-white">
          {mode === 'login' ? 'Chào mừng trở lại' : 'Tạo Không gian Nội tâm'}
        </h1>
        <p className="mt-1.5 text-xs text-slate-300">
          {mode === 'login'
            ? 'Đăng nhập để đồng bộ hào quang, nhật ký và nhịp sinh học của bạn.'
            : 'Chỉ mất 30 giây để bắt đầu hành trình cộng hưởng tần số.'}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-slate-900/70 p-1">
          <button
            type="button"
            aria-pressed={mode === 'login'}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`tap-target rounded-xl text-xs font-semibold transition ${
              mode === 'login' ? 'grad-brand text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            Đăng nhập
          </button>
          <button
            type="button"
            aria-pressed={mode === 'register'}
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`tap-target rounded-xl text-xs font-semibold transition ${
              mode === 'register' ? 'grad-brand text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            Đăng ký mới
          </button>
        </div>
      </section>

      {error && <ErrorBanner message={error} />}

      <form onSubmit={handleSubmit} className="glass space-y-4 rounded-3xl p-5">
        <div>
          <label htmlFor="auth-email" className="block text-xs font-medium text-slate-200">
            Email
          </label>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ban@soulsync.app"
            className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-700 bg-[#0B1020] px-3.5 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
          />
        </div>

        {mode === 'register' && (
          <>
            <div>
              <label htmlFor="auth-username" className="block text-xs font-medium text-slate-200">
                Tên tài khoản (username)
              </label>
              <input
                id="auth-username"
                type="text"
                required
                minLength={3}
                maxLength={50}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="minh_an_2026"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-700 bg-[#0B1020] px-3.5 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
              />
            </div>
            <div>
              <label htmlFor="auth-display" className="block text-xs font-medium text-slate-200">
                Tên hiển thị (tùy chọn)
              </label>
              <input
                id="auth-display"
                type="text"
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Minh An"
                className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-700 bg-[#0B1020] px-3.5 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
              />
            </div>
          </>
        )}

        <div>
          <label htmlFor="auth-password" className="block text-xs font-medium text-slate-200">
            Mật khẩu
          </label>
          <input
            id="auth-password"
            type="password"
            required
            minLength={4}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-700 bg-[#0B1020] px-3.5 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="tap-target grad-brand w-full rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-50"
        >
          {loading
            ? 'Đang xác thực...'
            : mode === 'login'
              ? 'Đăng nhập vào SoulSync'
              : 'Tạo tài khoản & Bắt đầu'}
        </button>

        <p className="text-center text-xs text-slate-400">
          Hoặc{' '}
          <Link href="/" className="text-indigo-300 underline underline-offset-2 hover:text-white">
            quay lại Không gian Nội tâm
          </Link>
        </p>
      </form>
    </div>
  );
}
