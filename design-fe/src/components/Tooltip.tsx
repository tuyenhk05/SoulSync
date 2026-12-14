import { useState } from 'react';

export function Tooltip({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-flex">
      <span
        onPointerEnter={() => setOpen(true)}
        onPointerLeave={() => setOpen(false)}
        onPointerDown={() => setOpen((v) => !v)}
        className="inline-flex"
      >
        {children}
      </span>
      {open && (
        <span
          role="tooltip"
          className="pointer-events-none absolute -top-2 left-1/2 z-50 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full border border-soul-400/40 bg-[linear-gradient(120deg,rgba(124,92,255,0.96),rgba(209,110,255,0.96))] px-3 py-1.5 text-[11px] font-semibold text-white shadow-[0_8px_24px_-6px_rgba(124,92,255,0.65)]"
        >
          {label}
          <svg
            width="10"
            height="6"
            viewBox="0 0 10 6"
            className="absolute left-1/2 top-full -ml-[5px]"
          >
            <path d="M0 0h10L5 6z" fill="rgba(180,140,255,0.98)" />
          </svg>
        </span>
      )}
    </span>
  );
}
