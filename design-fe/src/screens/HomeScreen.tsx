import { useState } from 'react';
import { Card, SectionTitle, Chip, Avatar, Tag } from '../components/ui';
import { Icon } from '../components/Icon';
import { Tooltip } from '../components/Tooltip';
import { MOODS, AURA_COLORS, AMBIENT_SOUNDS, INTERESTS } from '../data';

export function HomeScreen() {
  const [mood, setMood] = useState('deadline');
  const [aura, setAura] = useState('indigo');
  const [sound, setSound] = useState<string | null>('rain');
  const [share, setShare] = useState(true);
  const [journal, setJournal] = useState('');

  const activeMood = MOODS.find((m) => m.id === mood)!;
  const activeAura = AURA_COLORS.find((a) => a.id === aura)!;

  return (
    <div className="animate-rise-in space-y-5 px-4 pb-6 pt-4">
      {/* Aura Orb — trung tâm hero */}
      <Card deep className="relative overflow-hidden p-6 text-center">
        <div
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            background: `radial-gradient(circle at 50% 30%, ${activeAura.hex}26, transparent 70%)`,
          }}
        />
        <div className="relative mx-auto flex flex-col items-center">
          <div className="relative flex h-40 w-40 items-center justify-center">
            <span
              className="animate-orb-breathe absolute inset-0 rounded-full blur-xl"
              style={{ background: `radial-gradient(circle, ${activeAura.hex}55, transparent 70%)` }}
            />
            <span
              className="absolute inset-3 rounded-full border opacity-60"
              style={{ borderColor: `${activeAura.hex}55` }}
            />
            <span
              className="animate-spin-slow absolute inset-6 rounded-full border-2 border-dashed"
              style={{ borderColor: `${activeAura.hex}44` }}
            />
            <span className="grad-brand relative flex h-24 w-24 items-center justify-center rounded-full font-display text-3xl font-bold text-white shadow-glow ring-4 ring-white">
              A
            </span>
            <span
              className="absolute -bottom-1 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-md ring-1 ring-soul-200"
              style={{ color: activeMood.tint }}
            >
              <Icon name={activeMood.icon} size={16} />
            </span>
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-mute">
            Tần số hiện tại
          </p>
          <p className="font-display text-lg font-bold text-ink">
            {activeMood.label}
          </p>
          <p className="mt-1 text-xs text-ink-mute">
            Aura:{' '}
            <span style={{ color: activeAura.hex }} className="font-semibold">
              {activeAura.label}
            </span>
          </p>
        </div>
      </Card>

      {/* Chọn tâm trạng */}
      <section>
        <SectionTitle title="Hôm nay bạn ở tần số nào?" hint="Chạm để đổi tần số aura" />
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {MOODS.map((m) => (
            <Chip
              key={m.id}
              label={m.label}
              tint={m.tint}
              active={mood === m.id}
              onClick={() => setMood(m.id)}
            />
          ))}
        </div>
      </section>

      {/* Màu aura */}
      <section>
        <SectionTitle title="Màu aura của bạn" />
        <Card className="flex items-center justify-between gap-2 p-3.5">
          {AURA_COLORS.map((a) => (
            <Tooltip key={a.id} label={a.label}>
              <button
                onClick={() => setAura(a.id)}
                aria-label={a.label}
                className={`tap-target h-11 w-11 rounded-full transition-all duration-300 active:scale-90 ${
                  aura === a.id ? 'scale-110' : 'opacity-80'
                }`}
                style={{
                  background: `radial-gradient(circle at 30% 30%, #fff8, ${a.hex})`,
                  boxShadow:
                    aura === a.id
                      ? `0 0 0 2px #fff, 0 0 0 4px ${a.hex}, 0 0 20px ${a.hex}88`
                      : `0 0 12px ${a.hex}44`,
                }}
              />
            </Tooltip>
          ))}
        </Card>
      </section>

      {/* Âm thanh nền */}
      <section>
        <SectionTitle title="Âm thanh nền" hint="Gợi ý khớp tần số" />
        <Card className="flex items-center gap-2 p-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-soul-50 text-soul-500">
            <Icon name="music" size={18} />
          </span>
          <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto">
            {AMBIENT_SOUNDS.map((s) => (
              <Chip
                key={s.id}
                label={s.label}
                active={sound === s.id}
                onClick={() => setSound(sound === s.id ? null : s.id)}
              />
            ))}
          </div>
          <Tooltip label={sound ? 'Tạm dừng' : 'Phát'}>
            <button
              className="tap-target grad-brand h-10 w-10 rounded-2xl text-white shadow-glow-soft transition-transform active:scale-90"
              aria-label={sound ? 'Tạm dừng' : 'Phát'}
            >
              <Icon name={sound ? 'pause' : 'play'} size={16} />
            </button>
          </Tooltip>
        </Card>
      </section>

      {/* Nhật ký nhẹ */}
      <section>
        <SectionTitle title="Nhật ký nhẹ" hint="Vài dòng cho tối nay" />
        <Card className="space-y-3 p-4">
          <textarea
            value={journal}
            onChange={(e) => setJournal(e.target.value)}
            rows={3}
            placeholder="Hôm nay bạn cảm thấy thế nào?"
            className="w-full resize-none rounded-2xl border border-soul-200/60 bg-white/70 p-3 text-sm text-ink placeholder:text-ink-mute/70 focus:border-soul-400 focus:outline-none focus:ring-2 focus:ring-soul-200"
          />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tooltip label="Ghi âm giọng nói">
                <button
                  aria-label="Ghi chú giọng nói"
                  className="tap-target h-11 w-11 rounded-2xl border border-soul-200/70 bg-white/80 text-soul-500 transition-all active:scale-90"
                >
                  <Icon name="mic" size={18} />
                </button>
              </Tooltip>
              <button
                onClick={() => setShare(!share)}
                aria-pressed={share}
                className={`tap-target min-h-[36px] gap-2 rounded-full border px-3 text-xs font-semibold transition-all active:scale-95 ${
                  share
                    ? 'border-transparent grad-brand text-white shadow-glow-soft'
                    : 'border-soul-200/70 bg-white/80 text-ink-mute'
                }`}
              >
                <Icon name={share ? 'check' : 'lock'} size={14} />
                Chia sẻ Inner Circle
              </button>
            </div>
            <Tooltip label="Lưu nhật ký">
              <button
                aria-label="Lưu nhật ký"
                className="tap-target grad-brand h-11 w-11 rounded-2xl text-white shadow-glow-soft transition-transform active:scale-90"
              >
                <Icon name="send" size={17} />
              </button>
            </Tooltip>
          </div>
        </Card>
      </section>

      {/* Sở thích */}
      <section>
        <SectionTitle
          title="Thẻ sở thích"
          hint="Giúp Radar tìm người đồng điệu"
        />
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((t, i) => (
            <Tag key={t} label={t} tint={i % 2 ? '#D16EFF' : undefined} />
          ))}
        </div>
      </section>
    </div>
  );
}
