'use client';

import { useState } from 'react';
import { EphemeralReleaseResponse, MOOD_DEFINITIONS, MoodTag } from '@soulsync/shared';
import { ErrorBanner } from '@/components/UiStates';
import { clientSanctuaryService } from '@/services/client/sanctuary.service';
import { ApiClientError } from '@/services/http';

interface EphemeralReleaseModalProps {
  open: boolean;
  defaultMood: MoodTag;
  onClose: () => void;
}

export function EphemeralReleaseModal({
  open,
  defaultMood,
  onClose,
}: EphemeralReleaseModalProps) {
  const [moodTag, setMoodTag] = useState<MoodTag>(defaultMood);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<EphemeralReleaseResponse | null>(null);

  if (!open) return null;

  async function handleRelease(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setError(null);
    setLoading(true);
    try {
      const res = await clientSanctuaryService.ephemeralRelease({
        content: content.trim(),
        moodTag,
        energyLevel: 2,
      });
      setResult(res);
      setContent('');
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể thả trôi lúc này. Hãy thử lại sau vài giây.',
      );
    } finally {
      setLoading(false);
    }
  }

  function handleResetAndClose() {
    setResult(null);
    setError(null);
    setContent('');
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="release-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-4 backdrop-blur-sm sm:items-center"
    >
      <div className="glass-deep animate-rise-in w-full max-w-md rounded-3xl p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id="release-title" className="font-display text-base font-bold text-white">
              Nghi thức Thả trôi 60 giây
            </h2>
            <p className="mt-0.5 text-xs text-emerald-300">
              ✓ Cam kết riêng tư: Nội dung tan biến ngay, không lưu vào CSDL.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Đóng hộp thoại Thả trôi"
            className="tap-target rounded-xl border border-slate-700 px-3 text-xs text-slate-200 hover:border-slate-500"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="mt-3">
            <ErrorBanner message={error} />
          </div>
        )}

        {result ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-indigo-400/30 bg-indigo-950/40 p-4">
              <p className="text-sm leading-relaxed text-indigo-100">{result.empathyMessage}</p>
              <p className="mt-3 rounded-xl bg-slate-900/70 p-3 text-xs text-emerald-200">
                Nhịp thở gợi ý: {result.breathingTip}
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="tap-target grad-brand w-full rounded-xl text-xs font-semibold text-white"
            >
              Cảm thấy nhẹ lòng hơn · Đóng
            </button>
          </div>
        ) : (
          <form onSubmit={handleRelease} className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {MOOD_DEFINITIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={moodTag === m.id}
                  onClick={() => setMoodTag(m.id)}
                  className={`tap-target rounded-xl border px-2.5 text-xs transition ${
                    moodTag === m.id
                      ? 'border-indigo-400 bg-indigo-500/25 text-white'
                      : 'border-slate-700 bg-slate-900/60 text-slate-300'
                  }`}
                >
                  {m.symbol} {m.labelVi}
                </button>
              ))}
            </div>

            <textarea
              rows={4}
              maxLength={600}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Viết ra điều đang làm bạn nặng lòng để thả trôi ngay bây giờ..."
              className="w-full rounded-2xl border border-slate-700 bg-[#0B1020] p-3 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
            />

            <button
              type="submit"
              disabled={loading || !content.trim()}
              className="tap-target grad-brand w-full rounded-xl text-sm font-semibold text-white disabled:opacity-50"
            >
              {loading ? 'Đang thả trôi...' : '✦ Thả trôi ngay (Không lưu DB)'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
