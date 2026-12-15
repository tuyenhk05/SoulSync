'use client';

import React from 'react';

export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Đang tải dữ liệu"
      className="glass animate-pulse space-y-3 rounded-2xl p-4"
    >
      <div className="h-4 w-2/5 rounded-lg bg-slate-700/70" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`h-3 rounded-lg bg-slate-800/80 ${idx === lines - 1 ? 'w-3/5' : 'w-full'}`}
        />
      ))}
      <span className="sr-only">Đang tải nội dung...</span>
    </div>
  );
}

export function EmptyState({
  icon = '✦',
  title,
  description,
  actionLabel,
  onAction,
}: {
  icon?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div
      role="status"
      className="glass flex flex-col items-center justify-center rounded-2xl px-5 py-8 text-center"
    >
      <span
        aria-hidden="true"
        className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-xl text-indigo-300 ring-1 ring-indigo-400/30"
      >
        {icon}
      </span>
      <h3 className="font-display text-sm font-semibold text-white">{title}</h3>
      <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-300">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="tap-target grad-brand mt-4 rounded-xl px-4 text-xs font-semibold text-white transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="flex items-start justify-between gap-3 rounded-2xl border border-rose-400/40 bg-rose-950/50 p-4 text-rose-100"
    >
      <div className="space-y-1">
        <p className="text-xs font-semibold text-rose-200">! Đã xảy ra lỗi</p>
        <p className="text-xs leading-relaxed text-rose-100/90">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="tap-target shrink-0 rounded-xl border border-rose-300/40 px-3 text-xs font-medium text-rose-100 transition hover:bg-rose-900/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-300"
        >
          Thử lại
        </button>
      )}
    </div>
  );
}
