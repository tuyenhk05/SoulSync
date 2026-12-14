import { useState } from 'react';
import { AuroraBackground } from './components/AuroraBackground';
import { Icon } from './components/Icon';
import { BottomNav, TopHeader } from './components/Navigation';
import type { TabId } from './components/Navigation';
import { HomeScreen } from './screens/HomeScreen';
import { ResonanceScreen } from './screens/ResonanceScreen';
import { RadarScreen } from './screens/RadarScreen';
import { MirrorScreen } from './screens/MirrorScreen';
import { ChatScreen } from './screens/ChatScreen';
import { WorldScreen } from './screens/WorldScreen';

type WorldTab = TabId | 'world';

const TAB_META: Record<WorldTab, { title: string; badge?: string }> = {
  home: { title: 'Không gian nội tâm' },
  resonance: { title: 'Cộng hưởng tần số', badge: '12 live' },
  radar: { title: 'Vibe Radar', badge: '1–10 km' },
  mirror: { title: 'AI Soul Mirror', badge: 'Tuần 48' },
  chat: { title: 'Chat 1-1', badge: '3' },
  world: { title: 'Thế giới nhỏ', badge: 'Mới' },
};

export default function App() {
  const [tab, setTab] = useState<TabId>('home');
  const [world, setWorld] = useState(false);
  const current: WorldTab = world ? 'world' : tab;

  return (
    <div className="relative min-h-screen">
      <AuroraBackground />

      <div className="relative mx-auto flex min-h-screen max-w-md flex-col">
        {current !== 'chat' && (
          <TopHeader
            title={TAB_META[current].title}
            badge={TAB_META[current].badge}
          />
        )}

        <main className="flex flex-1 flex-col pb-[92px]">
          {world ? (
            <WorldScreen />
          ) : (
            <>
              {tab === 'home' && <HomeScreen />}
              {tab === 'resonance' && <ResonanceScreen />}
              {tab === 'radar' && <RadarScreen />}
              {tab === 'mirror' && <MirrorScreen />}
              {tab === 'chat' && <ChatScreen />}
            </>
          )}
        </main>

        {/* Nút lơ lửng mở Thế giới nhỏ */}
        {!world && (
          <button
            onClick={() => setWorld(true)}
            aria-label="Mở Thế giới nhỏ"
            className="grad-brand fixed bottom-[96px] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-glow ring-4 ring-white/70 transition-transform duration-200 active:scale-90"
          >
            <span className="animate-ripple absolute inset-0 rounded-full border-2 border-orchid-400/70" />
            <Icon name="world" size={24} />
          </button>
        )}

        <BottomNav
          active={tab}
          onChange={(t) => {
            setWorld(false);
            setTab(t);
          }}
        />
      </div>
    </div>
  );
}
