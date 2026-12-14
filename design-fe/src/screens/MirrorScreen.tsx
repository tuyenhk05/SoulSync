import { useState } from 'react';
import { Card, SectionTitle } from '../components/ui';
import { Icon } from '../components/Icon';
import { Tooltip } from '../components/Tooltip';
import { WEEK_MOODS, HEALING_TASKS, ICEBREAKERS } from '../data';

export function MirrorScreen() {
  const [breaker, setBreaker] = useState(0);
  const [done, setDone] = useState<number[]>([]);

  return (
    <div className="animate-rise-in space-y-5 px-4 pb-6 pt-4">
      {/* Tổng kết tuần */}
      <Card deep className="relative overflow-hidden p-5">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(circle at 90% 0%, rgba(209,110,255,0.18), transparent 60%)',
          }}
        />
        <div className="relative">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl grad-brand text-white shadow-glow-soft">
              <Icon name="journal" size={19} />
            </span>
            <div>
              <p className="font-display text-base font-bold text-ink">
                Tổng kết cảm xúc tuần
              </p>
              <p className="text-xs text-ink-mute">24 – 30 tháng 11 · 21 lần ghi nhận</p>
            </div>
          </div>

          <div className="mt-4 flex h-24 items-end gap-2">
            {WEEK_MOODS.map((d) => (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-16 w-full items-end overflow-hidden rounded-full bg-soul-100/70">
                  <div
                    className="w-full rounded-full bg-gradient-to-t from-soul-500 to-orchid-500 transition-all duration-700"
                    style={{ height: `${d.value}%` }}
                  />
                </div>
                <span className="text-[10px] font-semibold text-ink-mute">{d.day}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              { label: 'Bình yên', v: 38, c: '#34D399' },
              { label: 'Hơi hả', v: 31, c: '#38BDF8' },
              { label: 'Mệt mỏi', v: 23, c: '#F59E0B' },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/70 p-2.5 ring-1 ring-soul-200/60">
                <p className="tnum font-display text-base font-bold" style={{ color: s.c }}>
                  {s.v}%
                </p>
                <p className="text-[10px] font-medium text-ink-mute">{s.label}</p>
              </div>
            ))}
          </div>

          <p className="mt-4 rounded-2xl bg-soul-50/80 p-3 text-xs leading-relaxed text-ink-soft ring-1 ring-soul-200/70">
            Tuần này bạn dịu dàng với bản thân hơn 18% so với tuần trước. Những buổi
            tối nghe “Mưa đêm” giúp tần số của bạn ổn định nhất.
          </p>
        </div>
      </Card>

      {/* Hoạt động chữa lành */}
      <section>
        <SectionTitle title="3 việc nhỏ chữa lành" hint="Gợi ý riêng cho tuần tới" />
        <div className="space-y-3">
          {HEALING_TASKS.map((t) => {
            const isDone = done.includes(t.n);
            return (
              <Card key={t.n} className={`p-4 transition-all ${isDone ? 'opacity-70' : ''}`}>
                <div className="flex items-start gap-3">
                  <span
                    className={`tnum flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-bold ${
                      isDone
                        ? 'bg-heal/15 text-heal ring-1 ring-heal/40'
                        : 'bg-soul-50 text-soul-500 ring-1 ring-soul-200/70'
                    }`}
                  >
                    {isDone ? <Icon name="check" size={17} /> : t.n}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={`font-display text-sm font-semibold text-ink ${isDone ? 'line-through' : ''}`}>
                      {t.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-mute">{t.desc}</p>
                  </div>
                  <Tooltip label="Đánh dấu hoàn thành">
                    <button
                      onClick={() =>
                        setDone((d) => (d.includes(t.n) ? d.filter((x) => x !== t.n) : [...d, t.n]))
                      }
                      aria-label="Đánh dấu hoàn thành"
                      className={`tap-target h-10 w-10 shrink-0 rounded-2xl border transition-all active:scale-90 ${
                        isDone
                          ? 'border-heal/40 bg-heal/10 text-heal'
                          : 'border-soul-200/70 bg-white/80 text-ink-mute'
                      }`}
                    >
                      <Icon name={isDone ? 'check' : 'plus'} size={16} />
                    </button>
                  </Tooltip>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Ice-breaker */}
      <section>
        <SectionTitle title="Câu mở lời AI" hint="Dùng khi không biết bắt đầu từ đâu" />
        <Card className="relative overflow-hidden p-5 text-center">
          <div
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              background:
                'radial-gradient(circle at 50% 110%, rgba(124,92,255,0.16), transparent 65%)',
            }}
          />
          <p className="relative text-[15px] font-medium leading-relaxed text-ink">
            “{ICEBREAKERS[breaker]}”
          </p>
          <div className="relative mt-4 flex items-center justify-center gap-2">
            <Tooltip label="Gợi ý câu khác">
              <button
                onClick={() => setBreaker((b) => (b + 1) % ICEBREAKERS.length)}
                className="tap-target gap-2 rounded-2xl border border-soul-200/70 bg-white/80 px-4 text-xs font-semibold text-soul-600 transition-transform active:scale-95"
              >
                <Icon name="mirror" size={14} /> Câu khác
              </button>
            </Tooltip>
            <button className="tap-target gap-2 rounded-2xl grad-brand px-4 text-xs font-semibold text-white shadow-glow-soft transition-transform active:scale-95">
              <Icon name="pulseSend" size={14} /> Dùng câu này
            </button>
          </div>
        </Card>
      </section>
    </div>
  );
}
