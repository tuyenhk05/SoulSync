'use client';

import { useState } from 'react';
import { BioRhythmCompass, CHRONOTYPE_GROUP_LABELS_VI, ChronotypeInput } from '@soulsync/shared';

interface BioRhythmCardProps {
  compass: BioRhythmCompass | null;
  onSaveChronotype: (input: ChronotypeInput) => Promise<void>;
}

function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return ((Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0)) % 1440;
}

const JETLAG_LABEL: Record<BioRhythmCompass['socialJetlagStatus'], string> = {
  BALANCED: '✓ Cân bằng tốt',
  MILD_SHIFT: '△ Lệch nhịp nhẹ',
  HIGH_JETLAG: '! Lệch nhịp cao',
};

export function BioRhythmCard({ compass, onSaveChronotype }: BioRhythmCardProps) {
  const [editing, setEditing] = useState(false);
  const [workSleep, setWorkSleep] = useState('23:30');
  const [workWake, setWorkWake] = useState('06:30');
  const [freeSleep, setFreeSleep] = useState('01:00');
  const [freeWake, setFreeWake] = useState('09:30');
  const [saving, setSaving] = useState(false);

  async function handleCalibrate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveChronotype({
        workDaysPerWeek: 5,
        workSleepOnsetMin: parseTimeToMinutes(workSleep),
        workSleepEndMin: parseTimeToMinutes(workWake),
        freeSleepOnsetMin: parseTimeToMinutes(freeSleep),
        freeSleepEndMin: parseTimeToMinutes(freeWake),
        usesAlarmOnFreeDays: false,
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="bio-heading" className="glass rounded-3xl p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 id="bio-heading" className="font-display text-sm font-semibold text-white">
            La bàn Nhịp Sinh học 24h (µMCTQ)
          </h2>
          <p className="mt-0.5 text-xs text-slate-300">
            {compass
              ? `Nhóm: ${CHRONOTYPE_GROUP_LABELS_VI[compass.chronotypeGroup]}`
              : 'Hiệu chuẩn 60 giây để biết khung giờ Vàng của bạn'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="tap-target rounded-xl border border-slate-700 px-3 text-xs font-medium text-indigo-200 transition hover:border-indigo-400"
        >
          {editing ? 'Đóng' : 'Hiệu chuẩn 60s'}
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleCalibrate}
          className="mt-3 space-y-3 rounded-2xl border border-indigo-400/30 bg-[#0B1020]/90 p-3"
        >
          <p className="text-xs text-slate-300">
            Nhập giờ ngủ / thức trung bình ngày làm việc và ngày nghỉ cuối tuần:
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label className="space-y-1 text-slate-200">
              <span>Ngủ ngày thường</span>
              <input
                type="time"
                value={workSleep}
                onChange={(e) => setWorkSleep(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 text-white"
              />
            </label>
            <label className="space-y-1 text-slate-200">
              <span>Thức ngày thường</span>
              <input
                type="time"
                value={workWake}
                onChange={(e) => setWorkWake(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 text-white"
              />
            </label>
            <label className="space-y-1 text-slate-200">
              <span>Ngủ ngày nghỉ</span>
              <input
                type="time"
                value={freeSleep}
                onChange={(e) => setFreeSleep(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 text-white"
              />
            </label>
            <label className="space-y-1 text-slate-200">
              <span>Thức ngày nghỉ</span>
              <input
                type="time"
                value={freeWake}
                onChange={(e) => setFreeWake(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-700 bg-slate-900 px-2.5 text-white"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="tap-target grad-brand w-full rounded-xl text-xs font-semibold text-white disabled:opacity-50"
          >
            {saving ? 'Đang tính toán...' : 'Lưu nhịp sinh học µMCTQ'}
          </button>
        </form>
      )}

      {compass && (
        <div className="mt-4 space-y-3">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-2xl border border-slate-800 bg-[#0B1020]/80 p-3">
              <p className="text-slate-400">Giờ Vàng Deep Work</p>
              <p className="font-display tnum mt-1 font-semibold text-emerald-300">
                {compass.deepWorkWindow.label}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-[#0B1020]/80 p-3">
              <p className="text-slate-400">Social Jetlag</p>
              <p className="font-display tnum mt-1 font-semibold text-amber-200">
                {compass.socialJetlagHours}h · {JETLAG_LABEL[compass.socialJetlagStatus]}
              </p>
            </div>
          </div>

          <div
            aria-label="Biểu đồ năng lượng 24 giờ"
            className="flex h-20 items-end gap-0.5 rounded-2xl border border-slate-800 bg-[#0B1020]/80 px-2 pb-2 pt-3"
          >
            {compass.energyCurve24h.map((pt) => (
              <div
                key={pt.hour}
                title={`${String(pt.hour).padStart(2, '0')}:00 — ${pt.energy}% (${pt.phase})`}
                className={`flex-1 rounded-t-sm ${
                  pt.phase === 'DEEP_WORK'
                    ? 'bg-emerald-400'
                    : pt.phase === 'RECOVERY'
                      ? 'bg-amber-400/80'
                      : pt.phase === 'SLEEP'
                        ? 'bg-slate-700/70'
                        : 'bg-indigo-400/80'
                }`}
                style={{ height: `${Math.max(12, pt.energy)}%` }}
              />
            ))}
          </div>
          <div className="tnum flex justify-between text-[10px] text-slate-400">
            <span>00:00</span>
            <span>06:00</span>
            <span>12:00</span>
            <span>18:00</span>
            <span>23:00</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">{compass.guidance}</p>
        </div>
      )}
    </section>
  );
}
