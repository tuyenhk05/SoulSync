'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AMBIENT_SOUNDS,
  AmbientSoundId,
  BioRhythmCompass,
  ChronotypeInput,
  MOOD_DEFINITIONS,
  MoodEntry,
  MoodTag,
  UserProfile,
} from '@soulsync/shared';
import { EmptyState, ErrorBanner, SkeletonCard } from '@/components/UiStates';
import { BioRhythmCard } from '@/components/sanctuary/BioRhythmCard';
import { EnergyMapPicker } from '@/components/sanctuary/EnergyMapPicker';
import { EphemeralReleaseModal } from '@/components/sanctuary/EphemeralReleaseModal';
import { FocusTimerCard } from '@/components/sanctuary/FocusTimerCard';
import { clientSanctuaryService } from '@/services/client/sanctuary.service';
import { ApiClientError } from '@/services/http';

export default function SoulSanctuaryPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [compass, setCompass] = useState<BioRhythmCompass | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [journalText, setJournalText] = useState('');
  const [shareToCircle, setShareToCircle] = useState(false);
  const [savingEntry, setSavingEntry] = useState(false);
  const [releaseOpen, setReleaseOpen] = useState(false);

  const loadSanctuary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [state, bio] = await Promise.all([
        clientSanctuaryService.getState(),
        clientSanctuaryService.getBioRhythm(),
      ]);
      setProfile(state.profile);
      setEntries(state.entries);
      setCompass(bio);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Chưa kết nối được API SoulSync (hãy chạy pnpm dev hoặc đăng nhập tại /auth).',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSanctuary();
  }, [loadSanctuary]);

  const auraColor = profile?.auraColor ?? '#6366F1';
  const currentMood: MoodTag = profile?.currentMood ?? 'chill';
  const ambientSound: AmbientSoundId = profile?.ambientSound ?? 'rain';
  const currentMoodInfo =
    MOOD_DEFINITIONS.find((m) => m.id === currentMood) ?? MOOD_DEFINITIONS[0];
  const currentSoundInfo =
    AMBIENT_SOUNDS.find((s) => s.id === ambientSound) ?? AMBIENT_SOUNDS[0];

  async function syncEnergyMap(next: {
    auraColor?: string;
    currentMood?: MoodTag;
    ambientSound?: AmbientSoundId;
  }) {
    setProfile((prev) => (prev ? { ...prev, ...next } : prev));
    try {
      const res = await clientSanctuaryService.updateEnergyMap(next);
      setProfile(res.profile);
      setStatusMessage('Đã đồng bộ Bản đồ Năng lượng lên hệ thống.');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Không thể cập nhật trạng thái.');
    }
  }

  async function handleSaveChronotype(input: ChronotypeInput) {
    const res = await clientSanctuaryService.updateChronotype(input);
    setProfile(res.profile);
    const bio = await clientSanctuaryService.getBioRhythm();
    setCompass(bio);
    setStatusMessage('Đã hiệu chuẩn Nhịp Sinh học µMCTQ & cập nhật Giờ Vàng 24h.');
  }

  async function handleAddJournal(e: React.FormEvent) {
    e.preventDefault();
    if (!journalText.trim()) return;
    setSavingEntry(true);
    try {
      const created = await clientSanctuaryService.createMoodEntry({
        content: journalText.trim(),
        moodTag: currentMood,
        isSharedToCircle: shareToCircle,
      });
      setEntries((prev) => [created, ...prev]);
      setJournalText('');
      setStatusMessage('Đã lưu nhật ký vi mô vào Không gian Nội tâm.');
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Không thể lưu nhật ký lúc này.');
    } finally {
      setSavingEntry(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={3} />
        <SkeletonCard lines={3} />
      </div>
    );
  }

  return (
    <div className="animate-rise-in space-y-5">
      {error && <ErrorBanner message={error} onRetry={() => void loadSanctuary()} />}

      <section
        aria-label="Hào quang Năng lượng Hiện tại"
        className="glass relative overflow-hidden rounded-3xl p-5 text-center"
      >
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="text-slate-300">
            Xin chào, <strong className="text-white">{profile?.displayName ?? 'Bạn mới'}</strong>
          </span>
          <Link
            href="/auth"
            className="tap-target rounded-xl border border-slate-700/80 px-3 text-xs font-medium text-indigo-200 transition hover:border-indigo-400"
          >
            Tài khoản
          </Link>
        </div>

        <div
          aria-hidden="true"
          className="aura-orb pointer-events-none mx-auto h-32 w-32 rounded-full blur-2xl"
          style={{ background: `radial-gradient(circle, ${auraColor} 0%, transparent 72%)` }}
        />
        <div className="-mt-24 flex flex-col items-center">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-full border-2 bg-[#0B1020] text-2xl text-white shadow-lg"
            style={{ borderColor: auraColor, boxShadow: `0 0 28px ${auraColor}66` }}
          >
            <span aria-hidden="true">{currentMoodInfo.symbol}</span>
          </div>
          <h1 className="font-display mt-3 text-xl font-bold text-white">Không Gian Nội Tâm</h1>
          <p className="mt-1 text-xs text-slate-200">
            Trạng thái: <strong>{currentMoodInfo.labelVi}</strong> · {currentMoodInfo.descriptionVi}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => setReleaseOpen(true)}
            className="tap-target grad-brand rounded-2xl px-4 text-xs font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:opacity-95"
          >
            ✦ Thả trôi tâm sự (60s)
          </button>
        </div>
      </section>

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-indigo-400/40 bg-indigo-950/60 px-4 py-2.5 text-xs text-indigo-100"
        >
          ✓ {statusMessage}
        </p>
      )}

      <FocusTimerCard
        recommendedMinutes={compass?.recommendedFocusMinutes ?? 25}
        soundLabel={currentSoundInfo.labelVi}
      />

      <BioRhythmCard compass={compass} onSaveChronotype={handleSaveChronotype} />

      <EnergyMapPicker
        currentMood={currentMood}
        auraColor={auraColor}
        ambientSound={ambientSound}
        onSync={syncEnergyMap}
      />

      <section aria-labelledby="journal-heading" className="glass rounded-3xl p-4">
        <h2 id="journal-heading" className="font-display text-sm font-semibold text-white">
          Nhật ký vi mô (Micro-Journaling)
        </h2>
        <form onSubmit={handleAddJournal} className="mt-3 space-y-3">
          <textarea
            rows={3}
            maxLength={600}
            value={journalText}
            onChange={(e) => setJournalText(e.target.value)}
            placeholder="Viết vài dòng nhẹ nhàng cho chính mình tối nay..."
            className="w-full rounded-2xl border border-slate-700 bg-[#0B1020] p-3 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
          />
          <div className="flex items-center justify-between gap-2">
            <label className="tap-target cursor-pointer gap-2 text-xs text-slate-200">
              <input
                type="checkbox"
                checked={shareToCircle}
                onChange={(e) => setShareToCircle(e.target.checked)}
                className="h-4 w-4 accent-indigo-500"
              />
              Chia sẻ Inner Circle
            </label>
            <button
              type="submit"
              disabled={savingEntry || !journalText.trim()}
              className="tap-target grad-brand rounded-xl px-4 text-xs font-semibold text-white disabled:opacity-50"
            >
              {savingEntry ? 'Đang lưu...' : 'Lưu nhật ký'}
            </button>
          </div>
        </form>

        <div className="mt-4">
          {entries.length === 0 ? (
            <EmptyState
              icon="☾"
              title="Chưa có dòng nhật ký nào"
              description="Ghi lại một cảm xúc ngắn để AI Soul Mirror hiểu nhịp cảm xúc tuần này của bạn."
            />
          ) : (
            <ul className="space-y-2.5">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-2xl border border-slate-800 bg-[#0B1020]/80 p-3 text-sm"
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
                  <p className="mt-1.5 text-slate-100">{entry.content}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <EphemeralReleaseModal
        open={releaseOpen}
        defaultMood={currentMood}
        onClose={() => setReleaseOpen(false)}
      />
    </div>
  );
}
