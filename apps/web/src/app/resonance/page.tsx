'use client';

import { useEffect, useState } from 'react';
import { MOOD_DEFINITIONS, MoodTag, ResonancePeer } from '@soulsync/shared';
import { apiFetch } from '@/lib/api';

interface ResonanceSnapshot {
  currentMood: MoodTag;
  auraColor: string;
  resonatingPeers: ResonancePeer[];
}

export default function ResonancePage() {
  const [snapshot, setSnapshot] = useState<ResonanceSnapshot>({
    currentMood: 'deadline',
    auraColor: '#6366F1',
    resonatingPeers: [
      {
        userId: 'user-vy',
        displayLabel: 'Thảo Vy',
        auraColor: '#A855F7',
        currentMood: 'deadline',
        isInnerCircle: true,
        resonatingSince: new Date().toISOString(),
      },
      {
        userId: 'user-lan',
        displayLabel: 'Tần số ẩn danh #LAN',
        auraColor: '#F59E0B',
        currentMood: 'deadline',
        isInnerCircle: false,
        resonatingSince: new Date().toISOString(),
      },
    ],
  });
  const [pulseNotice, setPulseNotice] = useState('');

  useEffect(() => {
    apiFetch<ResonanceSnapshot>('/resonance/peers')
      .then(setSnapshot)
      .catch(() => {
        // Fallback demo peers
      });
  }, []);

  async function sendSilentPulse(peer: ResonancePeer) {
    try {
      await apiFetch('/resonance/pulse', {
        method: 'POST',
        body: JSON.stringify({
          targetUserId: peer.userId,
          auraColor: snapshot.auraColor,
        }),
      });
    } catch {
      // Optimistic confirmation in offline demo mode
    }
    setPulseNotice(`Đã gửi Tín hiệu chạm (Silent Pulse) nhẹ nhàng tới ${peer.displayLabel}.`);
  }

  const moodLabel =
    MOOD_DEFINITIONS.find((m) => m.id === snapshot.currentMood)?.labelVi ?? snapshot.currentMood;

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-slate-800 bg-[#131A2E] p-5">
        <h1 className="text-xl font-bold text-white">Cộng Hưởng Tần Số</h1>
        <p className="mt-1 text-sm text-slate-300">
          Những tâm hồn đang cùng trạng thái <strong className="text-white">{moodLabel}</strong> với
          bạn ngay lúc này. Chạm nhẹ để gửi Silent Pulse mà không cần mở lời.
        </p>
      </section>

      {pulseNotice && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-400/40 bg-emerald-950/60 px-4 py-3 text-xs text-emerald-100"
        >
          {pulseNotice}
        </div>
      )}

      <ul className="space-y-3">
        {snapshot.resonatingPeers.map((peer) => (
          <li
            key={peer.userId}
            className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#131A2E] p-4"
          >
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-12 w-12 items-center justify-center rounded-full border-2 bg-[#0B1020] text-sm font-bold text-white"
                style={{
                  borderColor: peer.auraColor,
                  boxShadow: `0 0 18px ${peer.auraColor}80`,
                }}
              >
                ◎
              </div>
              <div>
                <p className="text-sm font-semibold text-white">{peer.displayLabel}</p>
                <p className="text-xs text-slate-300">
                  {peer.isInnerCircle ? 'Vòng tròn Thân thiết' : 'Cộng hưởng cùng tần số'} ·{' '}
                  {moodLabel}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void sendSilentPulse(peer)}
              className="min-h-11 rounded-xl border border-indigo-400/60 bg-indigo-600/20 px-3 text-xs font-semibold text-indigo-100 transition hover:bg-indigo-600/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
            >
              Gửi Pulse
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
