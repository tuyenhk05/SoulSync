import { useState } from 'react';
import { Card, SectionTitle, Avatar, MatchBadge, Tag } from '../components/ui';
import { Icon } from '../components/Icon';
import { Tooltip } from '../components/Tooltip';
import { PEOPLE } from '../data';

export function RadarScreen() {
  const [radius, setRadius] = useState(5);
  const [signals, setSignals] = useState<string[]>([]);

  const inRange = PEOPLE.filter(
    (p) => p.distanceKm <= radius && (p.friend || p.match >= 70)
  );

  const sendSignal = (id: string) =>
    setSignals((s) => (s.includes(id) ? s : [...s, id]));

  return (
    <div className="animate-rise-in space-y-5 px-4 pb-6 pt-4">
      {/* Bán kính */}
      <Card deep className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-soul-50 text-soul-500">
              <Icon name="radar" size={19} />
            </span>
            <div>
              <p className="font-display text-[15px] font-bold text-ink">
                Bán kính ẩn danh
              </p>
              <p className="text-xs text-ink-mute">Không dùng định vị chính xác</p>
            </div>
          </div>
          <span className="tnum font-display text-lg font-bold text-grad">
            {radius} km
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={10}
          value={radius}
          onChange={(e) => setRadius(Number(e.target.value))}
          className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-soul-100 accent-soul-500"
          aria-label="Bán kính khám phá"
        />
        <div className="tnum mt-1 flex justify-between text-[10px] font-medium text-ink-mute">
          <span>1 km</span>
          <span>10 km</span>
        </div>
        <p className="mt-3 rounded-2xl bg-calm/10 px-3 py-2 text-[11px] leading-relaxed text-ink-soft ring-1 ring-calm/20">
          <Icon name="lock" size={11} className="mr-1 inline" />
          Chỉ hiện khoảng cách gần đúng — không ai thấy vị trí thật của bạn.
        </p>
      </Card>

      <SectionTitle
        title={`${inRange.length} linh hồn trong bán kính`}
        hint="Theo độ đồng điệu tần số"
      />

      <div className="grid grid-cols-2 gap-3">
        {inRange.map((p) => {
          const signaled = signals.includes(p.id);
          return (
            <Card key={p.id} className="relative flex flex-col items-center p-4 text-center">
              <div className="relative mb-2">
                <span
                  className="absolute inset-0 -m-1.5 rounded-full"
                  style={{
                    boxShadow: `0 0 18px ${p.auraHex}66`,
                    border: `1.5px solid ${p.auraHex}55`,
                  }}
                />
                <Avatar tint={p.avatarTint} name={p.name} size={52} />
              </div>
              <p className="max-w-full truncate font-display text-sm font-semibold text-ink">
                {p.name}
              </p>
              <div className="mt-1">
                <MatchBadge value={p.match} />
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-1">
                {p.tags.slice(0, 2).map((t) => (
                  <Tag key={t} label={t} tint={p.auraHex} />
                ))}
              </div>
              <p className="tnum mt-2 text-[11px] text-ink-mute">
                ~{p.distanceKm} km · {p.friend ? 'bạn bè' : 'ẩn danh'}
              </p>
              <Tooltip label={signaled ? 'Chờ đối phương phản hồi' : 'Gửi tín hiệu — mở khoá khi cả hai cùng gửi'}>
                <button
                  onClick={() => sendSignal(p.id)}
                  disabled={signaled}
                  className={`tap-target mt-2 w-full gap-1.5 rounded-2xl px-3 text-xs font-semibold transition-all active:scale-95 ${
                    signaled
                      ? 'border border-heal/40 bg-heal/10 text-heal'
                      : 'grad-brand text-white shadow-glow-soft'
                  }`}
                >
                  <Icon name={signaled ? 'check' : 'zap'} size={13} />
                  {signaled ? 'Đã gửi' : 'Gửi tín hiệu'}
                </button>
              </Tooltip>
            </Card>
          );
        })}
      </div>

      {/* Vòng tròn thân thiết */}
      <section>
        <SectionTitle
          title="Vòng tròn Thân thiết"
          hint="Chia sẻ nhanh với người thân thiết"
          action={
            <span className="tnum rounded-full bg-soul-50 px-2.5 py-1 text-[11px] font-bold text-soul-600 ring-1 ring-soul-200/70">
              3/15 bạn
            </span>
          }
        />
        <Card className="p-4">
          <div className="flex items-center -space-x-2">
            {PEOPLE.filter((p) => p.friend).map((p) => (
              <Avatar key={p.id} tint={p.avatarTint} name={p.name} size={40} ring />
            ))}
            <button
              aria-label="Mời thêm bạn"
              className="tap-target flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed border-soul-300 bg-white/70 text-soul-500 transition-transform active:scale-90"
            >
              <Icon name="plus" size={16} />
            </button>
          </div>
          <div className="mt-3 flex gap-2">
            <button className="tap-target flex-1 gap-2 rounded-2xl grad-brand px-3 text-xs font-semibold text-white shadow-glow-soft transition-transform active:scale-95">
              <Icon name="pulse" size={14} /> Chia sẻ tần số
            </button>
            <button className="tap-target flex-1 gap-2 rounded-2xl border border-soul-200/70 bg-white/80 px-3 text-xs font-semibold text-ink-soft transition-transform active:scale-95">
              <Icon name="users" size={14} /> Mời bạn
            </button>
          </div>
        </Card>
      </section>
    </div>
  );
}
