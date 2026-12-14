import { useEffect, useMemo, useState } from 'react';
import { Card, SectionTitle, Avatar, MatchBadge, Tag } from '../components/ui';
import { Icon } from '../components/Icon';
import { Tooltip } from '../components/Tooltip';
import { WORLD_NODES, SMALL_WORLD_NODES } from '../data';

interface Node3D {
  id: string;
  name: string;
  friend: boolean;
  auraHex: string;
  match: number;
  x: number;
  y: number;
  z: number;
  scale: number;
  opacity: number;
}

const FILTERS = [
  { id: 'all' as const, label: 'Tất cả' },
  { id: 'friends' as const, label: 'Bạn thân thiết' },
];

export function WorldScreen() {
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'friends'>('all');

  // Hệ tọa độ 3D giả lập — quay quanh trục Y (chỉ hiện người lạ >= 70% hoặc bạn Inner Circle)
  const nodes = useMemo<Node3D[]>(() => {
    const visible = WORLD_NODES.filter((n) => n.friend || n.match >= 70);
    const filtered =
      filter === 'friends' ? visible.filter((n) => n.friend) : visible;
    return filtered.map((n, i) => {
      const golden = (i * 137.5 * Math.PI) / 180;
      const r = 20 + ((i * 29) % 60); // bán kính khác nhau tạo chiều sâu
      return {
        ...n,
        x: 50 + r * Math.cos(golden),
        z: r * Math.sin(golden),
        y: 42 + (((i * 53) % 60) - 30) * 0.7,
        scale: 1,
        opacity: 1,
      };
    });
  }, [filter]);

  const [angle, setAngle] = useState(0);
  const [auto, setAuto] = useState(true);

  // auto-rotate loop (dùng useEffect để dọn dẹp interval chuẩn tránh memory leak)
  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => setAngle((a) => a + 0.6), 50);
    return () => window.clearInterval(id);
  }, [auto]);

  const projected = nodes
    .map((n) => {
      const rad = (n.x - 50) * (Math.PI / 180);
      const rx = (n.x - 50) * Math.cos((angle * Math.PI) / 180);
      const depth = (Math.sin((angle * Math.PI) / 180 + rad) + 1) / 2; // 0..1
      const px = 50 + rx * 0.92;
      const scale = 0.62 + depth * 0.5;
      const opacity = 0.45 + depth * 0.55;
      return { ...n, px, depth, scale, opacity };
    })
    .sort((a, b) => a.depth - b.depth);

  const sel = projected.find((n) => n.id === selected);

  return (
    <div className="animate-rise-in space-y-4 px-4 pb-6 pt-4">
      <Card deep className="relative overflow-hidden p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl grad-brand text-white shadow-glow-soft">
              <Icon name="world" size={19} />
            </span>
            <div>
              <p className="font-display text-base font-bold text-ink">
                Thế giới nhỏ của bạn
              </p>
              <p className="text-xs text-ink-mute">
                Chạm một ngôi sao để xem tần số · xoay để khám phá
              </p>
            </div>
          </div>
          <Tooltip label={auto ? 'Tạm dừng xoay' : 'Tự động xoay'}>
            <button
              onClick={() => setAuto((a) => !a)}
              aria-label={auto ? 'Tạm dừng xoay' : 'Tự động xoay'}
              className="tap-target h-10 w-10 rounded-2xl border border-soul-200/70 bg-white/80 text-soul-500 transition-transform active:scale-90"
            >
              <Icon name={auto ? 'pause' : 'play'} size={15} />
            </button>
          </Tooltip>
        </div>
      </Card>

      {/* Canvas thiên hà 3D giả lập */}
      <div
        className="relative h-[420px] cursor-grab overflow-hidden rounded-3xl glass-deep active:cursor-grabbing"
        onPointerDown={() => setAuto(false)}
        onTouchMove={(e) => {
          const t = e.touches[0];
          setAngle((a) => a + (t.clientX % 2 === 0 ? 1.2 : -1.2));
        }}
      >
        {/* tinh vân nền */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(124,92,255,0.16), rgba(56,189,248,0.07) 45%, transparent 70%)',
          }}
        />
        {/* vòng quỹ đạo */}
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="pointer-events-none absolute rounded-full border border-soul-300/30"
            style={{
              left: `${8 + i * 6}%`,
              top: `${14 + i * 9}%`,
              right: `${8 + i * 6}%`,
              bottom: `${14 + i * 9}%`,
              transform: `rotate(${i * 24 - 12}deg)`,
            }}
          />
        ))}
        {/* sao lấp lánh */}
        {Array.from({ length: 18 }, (_, i) => (
          <span
            key={`s${i}`}
            className="animate-twinkle pointer-events-none absolute rounded-full bg-soul-400"
            style={{
              left: `${(i * 61) % 100}%`,
              top: `${(i * 37) % 100}%`,
              width: 2 + (i % 2),
              height: 2 + (i % 2),
              animationDelay: `${(i % 5) * 0.7}s`,
            }}
          />
        ))}

        {/* nhân trung tâm — người dùng */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <span
            className="animate-orb-breathe absolute inset-0 -m-4 rounded-full blur-lg"
            style={{ background: 'radial-gradient(circle, rgba(124,92,255,0.5), transparent 70%)' }}
          />
          <span className="grad-brand flex h-14 w-14 items-center justify-center rounded-full font-display font-bold text-white shadow-glow ring-4 ring-white/80">
            A
          </span>
        </div>

        {/* các node */}
        {projected.map((n) => (
          <button
            key={n.id}
            onClick={() => setSelected(n.id === selected ? null : n.id)}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center transition-none"
            style={{
              left: `${n.px}%`,
              top: `${n.y}%`,
              zIndex: Math.round(n.depth * 10),
              transform: `translate(-50%,-50%) scale(${n.scale})`,
              opacity: n.opacity,
            }}
          >
            <span className="relative">
              <span
                className="absolute inset-0 -m-1 rounded-full"
                style={{ boxShadow: `0 0 14px ${n.auraHex}77`, border: `1px solid ${n.auraHex}55` }}
              />
              <Avatar tint={n.auraHex} name={n.name} size={n.friend ? 40 : 32} />
              {n.friend && (
                <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-soul-500 shadow ring-1 ring-soul-200">
                  <Icon name="users" size={9} />
                </span>
              )}
            </span>
            <span className="mt-1 max-w-[72px] truncate rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-ink-soft shadow-sm ring-1 ring-soul-200/60">
              {n.friend ? n.name : 'Ẩn danh'}
            </span>
          </button>
        ))}

        {/* nhãn nhỏ hành tinh xung quanh */}
        <div className="pointer-events-none absolute inset-0">
          {SMALL_WORLD_NODES.map((w) => (
            <span
              key={w.id}
              className="absolute rounded-full bg-white/70 px-2 py-0.5 text-[9px] font-medium text-ink-mute ring-1 ring-soul-200/50"
              style={{ left: `${w.x}%`, top: `${w.y + 88 > 100 ? w.y - 6 : w.y}%` }}
            >
              {w.label}
            </span>
          ))}
        </div>

        {selected && sel && (
          <div className="absolute inset-x-3 bottom-3 animate-rise-in rounded-2xl glass p-3">
            <div className="flex items-center gap-3">
              <Avatar tint={sel.auraHex} name={sel.name} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-sm font-bold text-ink">
                  {sel.name}
                </p>
                <MatchBadge value={sel.match} />
              </div>
              <button
                onClick={() => setSelected(null)}
                aria-label="Đóng"
                className="tap-target h-9 w-9 rounded-xl text-ink-mute"
              >
                <Icon name="close" size={16} />
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <Tag label={sel.friend ? 'Vòng tròn thân thiết' : 'Ẩn danh'} tint={sel.auraHex} />
              <Tag label={sel.match >= 85 ? 'Cộng hưởng sâu' : 'Đồng điệu tốt'} />
            </div>
          </div>
        )}
      </div>

      {/* Bộ lọc */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`tap-target min-h-[36px] whitespace-nowrap rounded-full border px-3.5 text-[13px] font-medium transition-all active:scale-95 ${
              filter === f.id
                ? 'grad-brand border-transparent text-white shadow-glow-soft'
                : 'border-soul-200/60 bg-white/70 text-ink-soft'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <SectionTitle
        title="Mạng lưới quanh bạn"
        hint="Kéo nhẹ trên thiên hà để tự xoay"
      />
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          { n: nodes.length, l: 'Kết nối' },
          { n: nodes.filter((x) => x.friend).length, l: 'Thân thiết' },
          { n: `${Math.round(nodes.reduce((s, x) => s + x.match, 0) / nodes.length)}%`, l: 'Đồng điệu' },
        ].map((s) => (
          <Card key={s.l} className="p-3">
            <p className="tnum font-display text-lg font-bold text-grad">{s.n}</p>
            <p className="text-[10px] font-medium text-ink-mute">{s.l}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
