import { Tooltip } from './Tooltip';
import { Icon } from './Icon';

export type TabId = 'home' | 'resonance' | 'radar' | 'mirror' | 'chat';

const TABS: { id: TabId; label: string; icon: string; tip: string }[] = [
  { id: 'home', label: 'Nội tâm', icon: 'soul', tip: 'Không gian nội tâm' },
  { id: 'resonance', label: 'Cộng hưởng', icon: 'resonance', tip: 'Cộng hưởng tần số' },
  { id: 'radar', label: 'Radar', icon: 'radar', tip: 'Vibe Radar & Vòng tròn thân thiết' },
  { id: 'mirror', label: 'AI Mirror', icon: 'mirror', tip: 'Gương soi tâm hồn AI' },
  { id: 'chat', label: 'Chat', icon: 'whisper', tip: 'Trò chuyện 1-1' },
];

export function BottomNav({
  active,
  onChange,
}: {
  active: TabId;
  onChange: (t: TabId) => void;
}) {
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-soul-200/50 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-md items-stretch justify-between px-2 pb-1.5 pt-1.5">
        {TABS.map(({ id, label, icon, tip }) => {
          const isActive = active === id;
          return (
            <Tooltip key={id} label={tip}>
              <button
                onClick={() => onChange(id)}
                aria-current={isActive ? 'page' : undefined}
                className="tap-target relative w-[64px] flex-col gap-0.5 rounded-2xl transition-transform duration-200 active:scale-90"
              >
                {isActive && (
                  <span className="absolute inset-x-3 -top-1.5 h-[3px] rounded-full bg-gradient-to-r from-soul-500 to-orchid-500 shadow-glow-soft" />
                )}
                <span
                  className={`relative flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-300 ${
                    isActive
                      ? 'grad-brand text-white shadow-glow-soft'
                      : 'text-ink-mute'
                  }`}
                >
                  <Icon name={icon} size={19} />
                  {id === 'chat' && !isActive && (
                    <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-white bg-blush" />
                  )}
                </span>
                <span
                  className={`text-[10px] font-semibold tracking-tight transition-colors ${
                    isActive ? 'text-soul-600' : 'text-ink-mute'
                  }`}
                >
                  {label}
                </span>
              </button>
            </Tooltip>
          );
        })}
      </div>
    </nav>
  );
}

export function TopHeader({ title, badge }: { title: string; badge?: string }) {
  return (
    <header className="sticky top-0 z-30 border-b border-soul-200/40 bg-white/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="grad-brand flex h-9 w-9 items-center justify-center rounded-2xl shadow-glow-soft">
            <Icon name="world" size={18} />
          </span>
          <div className="leading-tight">
            <p className="font-display text-[17px] font-bold tracking-tight text-ink">
              Soul<span className="text-grad">Sync</span>
            </p>
            <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-ink-mute">
              {title}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {badge && (
            <span className="tnum rounded-full border border-soul-200/70 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-soul-600">
              {badge}
            </span>
          )}
          <button
            aria-label="Hồ sơ cá nhân"
            className="grad-brand flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-bold text-white shadow-glow-soft ring-2 ring-white transition-transform active:scale-90"
          >
            A
          </button>
        </div>
      </div>
    </header>
  );
}
