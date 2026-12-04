'use client';

import { useEffect, useState } from 'react';
import { AiWeeklyReflection } from '@soulsync/shared';
import { apiFetch } from '@/lib/api';

export default function AiMirrorPage() {
  const [reflection, setReflection] = useState<AiWeeklyReflection>({
    id: 'local-refl',
    userId: 'user-me',
    weekStart: '2026-11-28',
    weekEnd: '2026-12-04',
    dominantMood: 'deadline',
    moodSummary:
      'Tuần này bạn có xu hướng tập trung cao vào đêm muộn nhưng vẫn duy trì thói quen lắng nghe bản thân qua nhật ký vi mô.',
    healingSuggestions: [
      'Dành 15 phút nghe tiếng mưa đêm trước khi ngủ không dùng điện thoại.',
      'Gửi một Tín hiệu chạm (Silent Pulse) cho một người bạn thân.',
      'Ghi lại 3 điều nhỏ giúp bạn thấy nhẹ lòng vào tối Chủ nhật.',
    ],
    modelUsed: 'gemini-2.0-flash',
    source: 'fallback',
    createdAt: new Date().toISOString(),
  });
  const [icebreaker, setIcebreaker] = useState('');

  useEffect(() => {
    apiFetch<AiWeeklyReflection>('/ai-mirror/weekly-reflection')
      .then(setReflection)
      .catch(() => {});
  }, []);

  async function handleGenerateIcebreaker() {
    try {
      const res = await apiFetch<{ icebreaker: string }>('/ai-mirror/icebreaker', {
        method: 'POST',
        body: JSON.stringify({
          sharedInterests: ['lofi', 'coffee', 'indie-film'],
          sharedMood: reflection.dominantMood,
        }),
      });
      setIcebreaker(res.icebreaker);
    } catch {
      setIcebreaker(
        'Tụi mình đều thích Lo-fi và phim indie — dạo này bạn có bộ phim hay quán cà phê yên tĩnh nào muốn gợi ý không?',
      );
    }
  }

  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-slate-800 bg-[#131A2E] p-5">
        <span className="inline-block rounded-full border border-indigo-400/40 bg-indigo-500/15 px-3 py-1 text-xs font-medium text-indigo-200">
          Gemini Flash · {reflection.weekStart} → {reflection.weekEnd}
        </span>
        <h1 className="mt-3 text-xl font-bold text-white">AI Soul Mirror</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-200">{reflection.moodSummary}</p>
      </section>

      <section aria-labelledby="healing-heading" className="rounded-2xl border border-slate-800 bg-[#131A2E] p-4">
        <h2 id="healing-heading" className="text-sm font-semibold text-white">
          Gợi ý hoạt động chữa lành cá nhân hóa
        </h2>
        <ul className="mt-3 space-y-2.5 text-sm text-slate-200">
          {reflection.healingSuggestions.map((item, idx) => (
            <li
              key={idx}
              className="flex gap-2.5 rounded-xl border border-slate-800 bg-[#0B1020] p-3"
            >
              <span aria-hidden="true" className="font-bold text-emerald-300">
                0{idx + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="icebreaker-heading" className="rounded-2xl border border-slate-800 bg-[#131A2E] p-4">
        <h2 id="icebreaker-heading" className="text-sm font-semibold text-white">
          Trình tạo câu mở lời (Ice-breaker)
        </h2>
        <p className="mt-1 text-xs text-slate-300">
          Sinh gợi ý mở đầu cuộc trò chuyện dựa trên sở thích chung của hai người.
        </p>
        <button
          type="button"
          onClick={() => void handleGenerateIcebreaker()}
          className="mt-3 min-h-11 w-full rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white transition hover:bg-indigo-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
        >
          Tạo câu mở lời bằng AI
        </button>
        {icebreaker && (
          <blockquote className="mt-3 rounded-xl border border-indigo-400/40 bg-indigo-950/60 p-3 text-sm text-indigo-100">
            “{icebreaker}”
          </blockquote>
        )}
      </section>
    </div>
  );
}
