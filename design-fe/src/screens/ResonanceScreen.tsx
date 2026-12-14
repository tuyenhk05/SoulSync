import { useState } from 'react';
import { Card, SectionTitle, Avatar, Tag } from '../components/ui';
import { Icon } from '../components/Icon';
import { Tooltip } from '../components/Tooltip';
import { PEOPLE } from '../data';

export function ResonanceScreen() {
  const [sent, setSent] = useState<string[]>([]);
  const [rippled, setRippled] = useState<string | null>(null);

  const sendPulse = (id: string) => {
    if (sent.includes(id)) return;
    setSent((s) => [...s, id]);
    setRippled(id);
    window.setTimeout(() => setRippled(null), 2600);
  };

  return (
    <div className="animate-rise-in space-y-4 px-4 pb-6 pt-4">
      {/* Banner trạng thái */}
      <Card deep className="relative overflow-hidden p-4">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(circle at 85% 20%, rgba(124,92,255,0.18), transparent 65%)',
          }}
        />
        <div className="relative flex items-center gap-3">
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl grad-brand text-white shadow-glow-soft">
            <Icon name="broadcast" size={20} />
            <span className="animate-ripple absolute inset-0 rounded-2xl border-2 border-soul-400" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-bold text-ink">
              12 người đang cùng tần số
            </p>
            <p className="text-xs text-ink-mute">
              “Chạy deadline khuya” · cập nhật lúc 01:07
            </p>
          </div>
          <span className="tnum flex items-center gap-1 rounded-full bg-heal/10 px-2 py-1 text-[11px] font-bold text-heal ring-1 ring-heal/30">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-heal" />
            LIVE
          </span>
        </div>
        {rippled && (
          <p className="relative mt-3 rounded-2xl bg-soul-50 px-3 py-2 text-center text-xs font-medium text-soul-600 ring-1 ring-soul-200">
            Đã gửi một Pulse im lặng — họ sẽ cảm nhận, không cần trả lời.
          </p>
        )}
      </Card>

      <SectionTitle
        title="Cộng hưởng ngay bây giờ"
        hint="Xếp theo độ đồng điệu tần số"
      />

      <div className="space-y-3">
        {PEOPLE.map((p) => {
          const isSent = sent.includes(p.id);
          return (
            <Card key={p.id} className="relative p-4">
              <div className="flex items-start gap-3">
                <div className="relative">
                  <Avatar tint={p.avatarTint} name={p.name} size={48} />
                  <span
                    className="absolute inset-0 -m-1 rounded-full border opacity-70"
                    style={{ borderColor: `${p.auraHex}66` }}
                  />
                  {p.friend && (
                    <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white text-soul-500 shadow ring-1 ring-soul-200">
                      <Icon name="users" size={11} />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-display text-[15px] font-semibold text-ink">
                      {p.name}
                    </p>
                    {!p.friend && (
                      <Tooltip label="Người ẩn danh trong bán kính của bạn">
                        <span className="flex items-center gap-0.5 rounded-full bg-calm/10 px-1.5 py-0.5 text-[10px] font-semibold text-calm">
                  <Icon name="anon" size={10} /> Ẩn danh
                        </span>
                      </Tooltip>
                    )}
                  </div>
                  <p className="tnum mt-0.5 text-xs font-semibold text-soul-600">
                    {p.match}% đồng điệu
                  </p>
                  <p className="mt-1 truncate text-xs text-ink-mute">{p.status}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {p.tags.map((t) => (
                      <Tag key={t} label={t} tint={p.auraHex} />
                    ))}
                  </div>
                </div>
              </div>
              <button
                onClick={() => sendPulse(p.id)}
                disabled={isSent}
                className={`tap-target mt-3 w-full gap-2 rounded-2xl text-sm font-semibold transition-all duration-300 active:scale-[0.98] ${
                  isSent
                    ? 'border border-heal/40 bg-heal/10 text-heal'
                    : 'grad-brand text-white shadow-glow-soft hover:opacity-95'
                }`}
              >
                <Icon name={isSent ? 'check' : 'waves'} size={16} />
                {isSent ? 'Đã gửi Pulse' : 'Gửi Pulse'}
              </button>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
