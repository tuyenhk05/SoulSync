'use client';

import { useEffect, useState } from 'react';
import {
  AMBIENT_SOUNDS,
  AURA_PALETTE,
  AmbientSoundId,
  MOOD_DEFINITIONS,
  MoodEntry,
  MoodTag,
} from '@soulsync/shared';
import { apiFetch } from '@/lib/api';

interface SanctuaryResponse {
  profile: {
    displayName: string;
    auraColor: string;
    currentMood: MoodTag;
    ambientSound: AmbientSoundId;
    interestTags: string[];
  };
  entries: MoodEntry[];
}

export default function SoulSanctuaryPage() {
  const [auraColor, setAuraColor] = useState('#6366F1');
  const [currentMood, setCurrentMood] = useState<MoodTag>('deadline');
  const [ambientSound, setAmbientSound] = useState<AmbientSoundId>('rain');
  const [interestTags, setInterestTags] = useState<string[]>([
    'lofi',
    'coffee',
    'indie-film',
    'late-night-coding',
    'journaling',
  ]);
  const [entries, setEntries] = useState<MoodEntry[]>([
    {
      id: 'local-1',
      userId: 'user-me',
      content: 'Trời mưa đêm, mở chút Lo-fi chạy nốt sprint cho đồ án. Thấy lòng nhẹ hơn nhiều.',
      moodTag: 'deadline',
      auraSnapshot: '#F59E0B',
      isSharedToCircle: true,
      createdAt: new Date().toISOString(),
    },
  ]);
  const [journalText, setJournalText] = useState('');
  const [shareToCircle, setShareToCircle] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    apiFetch<SanctuaryResponse>('/sanctuary')
      .then((data) => {
        setAuraColor(data.profile.auraColor);
        setCurrentMood(data.profile.currentMood);
        setAmbientSound(data.profile.ambientSound);
        setInterestTags(data.profile.interestTags);
        setEntries(data.entries);
      })
      .catch(() => {
        // Giữ dữ liệu demo cục bộ khi API chưa bật
      });
  }, []);

  const currentMoodInfo =
    MOOD_DEFINITIONS.find((m) => m.id === currentMood) ?? MOOD_DEFINITIONS[0];

  async function syncEnergyMap(next: {
    auraColor?: string;
    currentMood?: MoodTag;
    ambientSound?: AmbientSoundId;
  }) {
    if (next.auraColor) setAuraColor(next.auraColor);
    if (next.currentMood) setCurrentMood(next.currentMood);
    if (next.ambientSound) setAmbientSound(next.ambientSound);

    try {
      await apiFetch('/sanctuary/energy-map', {
        method: 'PATCH',
        body: JSON.stringify(next),
      });
      setStatusMessage('Đã đồng bộ Bản đồ Năng lượng lên hệ thống.');
    } catch {
      setStatusMessage('Đã cập nhật trạng thái nội tâm cục bộ.');
    }
  }

  async function handleAddJournal(e: React.FormEvent) {
    e.preventDefault();
    if (!journalText.trim()) return;

    const payload = {
      content: journalText.trim(),
      moodTag: currentMood,
      isSharedToCircle: shareToCircle,
    };

    try {
      const created = await apiFetch<MoodEntry>('/sanctuary/entries', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setEntries((prev) => [created, ...prev]);
    } catch {
      setEntries((prev) => [
        {
          id: `local-${Date.now()}`,
          userId: 'user-me',
          content: payload.content,
          moodTag: payload.moodTag,
          auraSnapshot: auraColor,
          isSharedToCircle: payload.isSharedToCircle,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }

    setJournalText('');
    setStatusMessage('Đã lưu nhật ký vi mô vào Không gian Nội tâm.');
  }

  return (
    <div className="space-y-6">
      <section
        aria-label="Hào quang Năng lượng Hiện tại"
        className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#131A2E] p-6 text-center"
      >
        <div
          aria-hidden="true"
          className="aura-orb pointer-events-none mx-auto h-36 w-36 rounded-full blur-2xl"
          style={{
            background: `radial-gradient(circle, ${auraColor} 0%, transparent 72%)`,
          }}
        />
        <div className="-mt-28 flex flex-col items-center">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-full border-2 bg-[#0B1020] text-2xl font-semibold text-white shadow-lg"
            style={{ borderColor: auraColor, boxShadow: `0 0 28px ${auraColor}66` }}
          >
            <span aria-hidden="true">{currentMoodInfo.symbol}</span>
          </div>
          <h1 className="mt-4 text-xl font-bold text-white">Không Gian Nội Tâm</h1>
          <p className="mt-1 text-sm text-slate-200">
            Trạng thái: <strong>{currentMoodInfo.labelVi}</strong>
          </p>
          <p className="mt-1 text-xs text-slate-300">{currentMoodInfo.descriptionVi}</p>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {interestTags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-slate-700 bg-slate-900/70 px-3 py-1 text-xs text-slate-200"
            >
              #{tag}
            </span>
          ))}
        </div>
      </section>

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-xl border border-indigo-400/40 bg-indigo-950/60 px-4 py-2.5 text-xs text-indigo-100"
        >
          {statusMessage}
        </p>
      )}

      <section aria-labelledby="mood-heading" className="rounded-2xl border border-slate-800 bg-[#131A2E] p-4">
        <h2 id="mood-heading" className="text-sm font-semibold text-white">
          1. Chọn Tâm trạng & Tần số hiện tại
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {MOOD_DEFINITIONS.map((mood) => {
            const active = mood.id === currentMood;
            return (
              <button
                key={mood.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  void syncEnergyMap({ currentMood: mood.id, auraColor: mood.defaultAura })
                }
                className={`flex min-h-12 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  active
                    ? 'border-indigo-400 bg-indigo-500/20 text-white'
                    : 'border-slate-700/80 bg-slate-900/60 text-slate-200 hover:border-slate-500'
                }`}
              >
                <span aria-hidden="true" className="text-base">
                  {mood.symbol}
                </span>
                <span>{mood.labelVi}</span>
              </button>
            );
          })}
        </div>

        <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-300">
          Màu hào quang
        </h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {AURA_PALETTE.map((c) => {
            const active = auraColor === c.hex;
            return (
              <button
                key={c.hex}
                type="button"
                aria-label={`Chọn màu hào quang ${c.nameVi}`}
                aria-pressed={active}
                onClick={() => void syncEnergyMap({ auraColor: c.hex })}
                className={`flex min-h-11 items-center gap-2 rounded-full border px-3 text-xs text-slate-100 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  active ? 'border-white bg-slate-800' : 'border-slate-700 bg-slate-900/60'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 rounded-full"
                  style={{ backgroundColor: c.hex }}
                />
                <span>{c.nameVi}</span>
              </button>
            );
          })}
        </div>

        <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-300">
          Âm thanh nền chữa lành
        </h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {AMBIENT_SOUNDS.map((sound) => {
            const active = ambientSound === sound.id;
            return (
              <button
                key={sound.id}
                type="button"
                aria-pressed={active}
                onClick={() => void syncEnergyMap({ ambientSound: sound.id })}
                className={`min-h-11 rounded-xl border px-3 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  active
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                    : 'border-slate-700 bg-slate-900/60 text-slate-200'
                }`}
              >
                {sound.labelVi}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="journal-heading" className="rounded-2xl border border-slate-800 bg-[#131A2E] p-4">
        <h2 id="journal-heading" className="text-sm font-semibold text-white">
          2. Nhật ký vi mô (Micro-Journaling)
        </h2>
        <form onSubmit={handleAddJournal} className="mt-3 space-y-3">
          <label htmlFor="journal-input" className="sr-only">
            Ghi lại cảm xúc hiện tại
          </label>
          <textarea
            id="journal-input"
            rows={3}
            value={journalText}
            onChange={(e) => setJournalText(e.target.value)}
            placeholder="Viết vài dòng nhẹ nhàng cho chính mình tối nay..."
            className="w-full rounded-xl border border-slate-700 bg-[#0B1020] p-3 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/50"
          />
          <div className="flex items-center justify-between gap-2">
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={shareToCircle}
                onChange={(e) => setShareToCircle(e.target.checked)}
                className="h-4 w-4 rounded border-slate-600 accent-indigo-500"
              />
              Chia sẻ nhanh tới Inner Circle
            </label>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
            >
              Lưu nhật ký
            </button>
          </div>
        </form>

        <ul className="mt-4 space-y-3">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="rounded-xl border border-slate-800 bg-[#0B1020] p-3 text-sm"
            >
              <div className="flex items-center justify-between text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: entry.auraSnapshot }}
                  />
                  {MOOD_DEFINITIONS.find((m) => m.id === entry.moodTag)?.labelVi ?? entry.moodTag}
                </span>
                <span>{entry.isSharedToCircle ? 'Inner Circle' : 'Riêng tư'}</span>
              </div>
              <p className="mt-2 text-slate-100">{entry.content}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
