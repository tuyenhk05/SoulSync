import type { ReactNode } from 'react';

export function Card({
  children,
  className = '',
  deep = false,
}: {
  children: ReactNode;
  className?: string;
  deep?: boolean;
}) {
  return (
    <div
      className={`${deep ? 'glass-deep' : 'glass'} rounded-3xl ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  title,
  hint,
  action,
}: {
  title: string;
  hint?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-3 flex items-end justify-between px-1">
      <div>
        <h2 className="font-display text-[15px] font-semibold tracking-tight text-ink">
          {title}
        </h2>
        {hint && <p className="mt-0.5 text-xs text-ink-mute">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

export function Chip({
  label,
  active = false,
  tint,
  onClick,
  className = '',
}: {
  label: string;
  active?: boolean;
  tint?: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      style={
        active && tint
          ? {
              background: `linear-gradient(120deg, ${tint}22, ${tint}33)`,
              borderColor: `${tint}66`,
              color: tint,
            }
          : undefined
      }
      className={`tap-target min-h-[36px] gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-[13px] font-medium transition-all duration-200 active:scale-95 ${
        active
          ? 'border-soul-300 bg-soul-50 text-soul-600 shadow-[0_4px_16px_-6px_rgba(124,92,255,0.5)]'
          : 'border-soul-200/60 bg-white/70 text-ink-soft hover:border-soul-300'
      } ${className}`}
    >
      {tint && (
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: tint, boxShadow: `0 0 8px ${tint}` }}
        />
      )}
      {label}
    </button>
  );
}

export function Avatar({
  tint,
  size = 44,
  name,
  ring = false,
}: {
  tint: string;
  size?: number;
  name: string;
  ring?: boolean;
}) {
  const initials = name
    .split(' ')
    .slice(-1)[0]
    .slice(0, 1)
    .toUpperCase();

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-full font-display font-semibold text-white ${
        ring ? 'ring-2 ring-white' : ''
      }`}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.36,
        background: `linear-gradient(135deg, ${tint}, ${tint}88)`,
        boxShadow: ring ? `0 0 0 2px #fff, 0 0 18px -2px ${tint}` : undefined,
      }}
    >
      {initials}
    </div>
  );
}

export function MatchBadge({ value }: { value: number }) {
  return (
    <span className="tnum inline-flex items-center gap-1 rounded-full bg-soul-50 px-2 py-0.5 text-[11px] font-bold text-soul-600 ring-1 ring-soul-200/70">
      {value}% đồng điệu
    </span>
  );
}

export function Tag({ label, tint }: { label: string; tint?: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-soul-200/70 bg-white/80 px-2 py-0.5 text-[11px] font-medium text-ink-soft"
      style={tint ? { borderColor: `${tint}44`, color: tint } : undefined}
    >
      {tint && (
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: tint }} />
      )}
      {label}
    </span>
  );
}

export function Progress({ value, tint = '#7C5CFF' }: { value: number; tint?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-soul-100/80">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{
          width: `${value}%`,
          background: `linear-gradient(90deg, ${tint}, #D16EFF)`,
          boxShadow: `0 0 12px ${tint}66`,
        }}
      />
    </div>
  );
}
