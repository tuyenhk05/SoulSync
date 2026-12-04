'use client';

import { useEffect, useState } from 'react';
import { MAX_INNER_CIRCLE_SIZE, RadarCandidate } from '@soulsync/shared';
import { apiFetch } from '@/lib/api';

interface InnerCircleData {
  count: number;
  maxMembers: number;
  members: Array<{
    id: string;
    peerDisplayName?: string;
    peerAuraColor?: string;
    peerMood?: string;
  }>;
}

export default function RadarPage() {
  const [radiusKm, setRadiusKm] = useState(5);
  const [candidates, setCandidates] = useState<RadarCandidate[]>([]);
  const [innerCircle, setInnerCircle] = useState<InnerCircleData>({
    count: 1,
    maxMembers: MAX_INNER_CIRCLE_SIZE,
    members: [
      { id: 'conn-inner-1', peerDisplayName: 'Thảo Vy', peerAuraColor: '#A855F7', peerMood: 'deadline' },
    ],
  });
  const [notice, setNotice] = useState('');

  async function scanRadar(radius: number) {
    try {
      const data = await apiFetch<{ candidates: RadarCandidate[] }>(`/radar/scan?radiusKm=${radius}`);
      setCandidates(data.candidates);
    } catch {
      setCandidates([
        {
          candidateId: 'user-lan',
          anonymousAlias: 'Hào quang #LAN',
          auraColor: '#F59E0B',
          currentMood: 'deadline',
          similarityScore: 86,
          sharedInterests: ['lofi', 'coffee', 'indie-film', 'late-night-coding'],
          approximateDistanceLabel: `< ${radius} km`,
          connectionStatus: 'NONE',
        },
        {
          candidateId: 'user-khoa',
          anonymousAlias: 'Hào quang #KHOA',
          auraColor: '#34D399',
          currentMood: 'healing',
          similarityScore: 81,
          sharedInterests: ['lofi', 'coffee', 'journaling'],
          approximateDistanceLabel: `< ${radius} km`,
          connectionStatus: 'NONE',
        },
      ]);
    }
  }

  useEffect(() => {
    void scanRadar(radiusKm);
    apiFetch<InnerCircleData>('/radar/inner-circle')
      .then(setInnerCircle)
      .catch(() => {});
  }, [radiusKm]);

  async function handleConnect(candidate: RadarCandidate) {
    try {
      const req = await apiFetch<{ id: string }>('/radar/connect', {
        method: 'POST',
        body: JSON.stringify({ targetUserId: candidate.candidateId, connectionType: 'SOUL_MATCH' }),
      });
      const accepted = await apiFetch<{ aiIcebreaker?: string }>(
        `/radar/connections/${req.id}/accept`,
        { method: 'POST' },
      );
      setNotice(
        `Đã mở khóa hồ sơ cùng ${candidate.anonymousAlias}! Gợi ý mở lời: "${accepted.aiIcebreaker ?? 'Xin chào!'}"`,
      );
      void scanRadar(radiusKm);
    } catch {
      setNotice(`Đã gửi tín hiệu ẩn danh tới ${candidate.anonymousAlias}. Chỉ mở khóa chat khi cả hai đồng ý.`);
    }
  }

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-slate-800 bg-[#131A2E] p-5">
        <h1 className="text-xl font-bold text-white">Vibe Radar & Vòng tròn Thân thiết</h1>
        <p className="mt-1 text-xs text-slate-300">
          Quét ẩn danh theo 9 ô Geohash lân cận & độ tương đồng vector sở thích &gt; 75%. Không tiết
          lộ tọa độ chính xác.
        </p>

        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-slate-200">
            <label htmlFor="radar-radius">Bán kính quét Radar</label>
            <strong>{radiusKm} km</strong>
          </div>
          <input
            id="radar-radius"
            type="range"
            min={1}
            max={10}
            value={radiusKm}
            onChange={(e) => setRadiusKm(Number(e.target.value))}
            className="mt-2 h-2 w-full cursor-pointer accent-indigo-500"
          />
        </div>
      </section>

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-indigo-400/40 bg-indigo-950/60 p-3 text-xs text-indigo-100"
        >
          {notice}
        </div>
      )}

      <section aria-labelledby="radar-results-heading" className="space-y-3">
        <h2 id="radar-results-heading" className="text-sm font-semibold text-white">
          Tri kỷ đồng điệu lân cận ({candidates.length})
        </h2>
        {candidates.map((c) => (
          <article
            key={c.candidateId}
            className="rounded-2xl border border-slate-800 bg-[#131A2E] p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  aria-hidden="true"
                  className="h-11 w-11 rounded-full border-2 bg-[#0B1020]"
                  style={{ borderColor: c.auraColor, boxShadow: `0 0 16px ${c.auraColor}80` }}
                />
                <div>
                  <h3 className="text-sm font-semibold text-white">{c.anonymousAlias}</h3>
                  <p className="text-xs text-slate-300">
                    Độ tương đồng: <strong className="text-emerald-300">{c.similarityScore}%</strong>{' '}
                    · {c.approximateDistanceLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleConnect(c)}
                className="min-h-11 rounded-xl bg-indigo-600 px-3 text-xs font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
              >
                {c.connectionStatus === 'ACCEPTED' ? 'Đã mở khóa' : 'Gửi tín hiệu'}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {c.sharedInterests.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-0.5 text-xs text-slate-200"
                >
                  #{tag}
                </span>
              ))}
            </div>
            {c.aiIcebreaker && (
              <p className="mt-3 rounded-xl border border-amber-400/30 bg-amber-950/40 p-2.5 text-xs text-amber-100">
                AI Ice-breaker: {c.aiIcebreaker}
              </p>
            )}
          </article>
        ))}
      </section>

      <section aria-labelledby="inner-circle-heading" className="rounded-2xl border border-slate-800 bg-[#131A2E] p-4">
        <div className="flex items-center justify-between">
          <h2 id="inner-circle-heading" className="text-sm font-semibold text-white">
            Vòng tròn Thân thiết (Inner Circle)
          </h2>
          <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-medium text-indigo-200">
            {innerCircle.count}/{innerCircle.maxMembers} bạn
          </span>
        </div>
        <ul className="mt-3 space-y-2">
          {innerCircle.members.map((m) => (
            <li
              key={m.id}
              className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#0B1020] px-3 py-2.5 text-xs"
            >
              <span className="font-medium text-white">{m.peerDisplayName}</span>
              <span className="text-slate-300">Tần số: {m.peerMood}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
