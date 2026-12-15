'use client';

import { useEffect, useState } from 'react';

interface FocusTimerCardProps {
  recommendedMinutes?: 25 | 50;
  soundLabel: string;
}

export function FocusTimerCard({
  recommendedMinutes = 25,
  soundLabel,
}: FocusTimerCardProps) {
  const [preset, setPreset] = useState<25 | 50>(recommendedMinutes);
  const [secondsLeft, setSecondsLeft] = useState(recommendedMinutes * 60);
  const [running, setRunning] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setCompletedCount((c) => c + 1);
          return preset * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, preset]);

  function selectPreset(minutes: 25 | 50) {
    setRunning(false);
    setPreset(minutes);
    setSecondsLeft(minutes * 60);
  }

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const progressPct = Math.round(((preset * 60 - secondsLeft) / (preset * 60)) * 100);

  return (
    <section aria-labelledby="focus-heading" className="glass rounded-3xl p-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 id="focus-heading" className="font-display text-sm font-semibold text-white">
            Phiên Tập Trung (Chrono-Focus)
          </h2>
          <p className="text-xs text-slate-300">Âm thanh nền: {soundLabel}</p>
        </div>
        <span className="tnum rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-medium text-indigo-200">
          {completedCount} phiên xong
        </span>
      </div>

      <div className="mt-4 flex flex-col items-center">
        <p
          aria-live="off"
          className="font-display tnum text-4xl font-bold tracking-tight text-white"
        >
          {mm}:{ss}
        </p>
        <div
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Tiến độ phiên tập trung"
          className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800"
        >
          <div
            className="grad-brand h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {([25, 50] as const).map((min) => (
            <button
              key={min}
              type="button"
              aria-pressed={preset === min}
              onClick={() => selectPreset(min)}
              className={`tap-target tnum rounded-xl border px-3 text-xs font-medium transition ${
                preset === min
                  ? 'border-indigo-400 bg-indigo-500/20 text-white'
                  : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-500'
              }`}
            >
              {min}p
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="tap-target grad-brand rounded-xl px-4 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:opacity-95"
          >
            {running ? 'Tạm dừng' : 'Bắt đầu'}
          </button>
          <button
            type="button"
            onClick={() => selectPreset(preset)}
            className="tap-target rounded-xl border border-slate-700 px-3 text-xs font-medium text-slate-200 transition hover:border-slate-500"
          >
            Đặt lại
          </button>
        </div>
      </div>
    </section>
  );
}
