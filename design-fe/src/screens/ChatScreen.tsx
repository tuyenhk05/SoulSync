import { useState } from 'react';
import { Avatar } from '../components/ui';
import { Icon } from '../components/Icon';
import { Tooltip } from '../components/Tooltip';
import { THREAD } from '../data';
import type { Pulse } from '../data';

export function ChatScreen() {
  const [messages, setMessages] = useState<Pulse[]>(THREAD);
  const [draft, setDraft] = useState('');

  const send = () => {
    if (!draft.trim()) return;
    setMessages((m) => [
      ...m,
      { id: `m${Date.now()}`, from: 'Bạn', mine: true, text: draft.trim(), time: '01:12' },
    ]);
    setDraft('');
  };

  const sendSilentPulse = () =>
    setMessages((m) => [
      ...m,
      { id: `p${Date.now()}`, from: 'Bạn', mine: true, time: '01:12' },
    ]);

  return (
    <div className="animate-rise-in flex min-h-0 flex-1 flex-col pt-4">
      {/* Header chat */}
      <div className="mx-4 mb-2 flex items-center gap-3 rounded-3xl glass px-4 py-3">
        <div className="relative">
          <Avatar tint="#7C5CFF" name="Mai Anh" size={42} />
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-heal" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[15px] font-bold text-ink">Mai Anh</p>
          <p className="tnum text-[11px] text-soul-600">92% đồng điệu · đang Online</p>
        </div>
        <Tooltip label="Báo cáo & an toàn">
          <button
            aria-label="Báo cáo & an toàn"
            className="tap-target h-11 w-11 rounded-2xl text-ink-mute transition-colors hover:text-blush"
          >
            <Icon name="shield" size={19} />
          </button>
        </Tooltip>
      </div>

      {/* Tin nhắn */}
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-2">
        {messages.map((m) =>
          m.text === undefined ? (
            <div key={m.id} className={`flex ${m.mine ? 'justify-end' : 'justify-start'}`}>
              <div className="relative max-w-[75%] overflow-hidden rounded-3xl rounded-br-lg px-4 py-3.5 text-center ring-1 ring-soul-300/50"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(124,92,255,0.12), rgba(209,110,255,0.14))',
                }}
              >
                <span className="animate-ripple absolute inset-0 rounded-3xl border border-soul-400/60" />
                <Icon name="pulse" size={20} className="mx-auto text-soul-500" />
                <p className="mt-1.5 text-xs font-semibold text-soul-600">
                  Silent Pulse
                </p>
                <p className="text-[10px] text-ink-mute">
                  Một làn sóng im lặng, không cần trả lời
                </p>
              </div>
            </div>
          ) : (
            <div key={m.id} className={`flex ${m.mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[75%] rounded-3xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                  m.mine
                    ? 'grad-brand rounded-br-lg text-white'
                    : 'rounded-bl-lg border border-soul-200/60 bg-white/85 text-ink'
                }`}
              >
                {m.text}
                <span
                  className={`tnum mt-1 block text-right text-[10px] ${
                    m.mine ? 'text-white/70' : 'text-ink-mute'
                  }`}
                >
                  {m.time}
                </span>
              </div>
            </div>
          )
        )}
      </div>

      {/* Thanh nhập */}
      <div className="safe-bottom sticky bottom-[76px] mx-4 mb-3 flex items-center gap-2 rounded-3xl glass p-2">
        <Tooltip label="Gửi Silent Pulse">
          <button
            onClick={sendSilentPulse}
            aria-label="Gửi Silent Pulse"
            className="tap-target h-11 w-11 shrink-0 rounded-2xl bg-soul-50 text-soul-500 ring-1 ring-soul-200/70 transition-all active:scale-90"
          >
            <Icon name="pulse" size={18} />
          </button>
        </Tooltip>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Nhắn một điều dịu dàng…"
          className="h-11 min-w-0 flex-1 rounded-2xl border border-soul-200/60 bg-white/70 px-3.5 text-sm text-ink placeholder:text-ink-mute/70 focus:border-soul-400 focus:outline-none focus:ring-2 focus:ring-soul-200"
        />
        <button
          onClick={send}
          aria-label="Gửi tin nhắn"
          className="tap-target grad-brand h-11 w-11 shrink-0 rounded-2xl text-white shadow-glow-soft transition-transform active:scale-90"
        >
          <Icon name="pulseSend" size={17} />
        </button>
      </div>
    </div>
  );
}
