'use client';

import { useEffect, useState } from 'react';
import { ChatMessage } from '@soulsync/shared';
import { apiFetch } from '@/lib/api';

export default function ChatPage() {
  const connectionId = 'conn-inner-1';
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'local-msg-1',
      connectionId,
      senderId: 'user-vy',
      messageType: 'SILENT_PULSE',
      content: 'Đã gửi một Tín hiệu chạm (Silent Pulse) đồng điệu tần số khuya.',
      pulseColor: '#A855F7',
      isRead: false,
      createdAt: new Date().toISOString(),
    },
  ]);
  const [text, setText] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    apiFetch<ChatMessage[]>(`/chat/${connectionId}/messages`)
      .then(setMessages)
      .catch(() => {});
  }, []);

  async function sendMessage(type: 'TEXT' | 'SILENT_PULSE') {
    if (type === 'TEXT' && !text.trim()) return;
    const payload =
      type === 'SILENT_PULSE'
        ? {
            messageType: 'SILENT_PULSE',
            content: 'Đã gửi một Tín hiệu chạm dịu nhẹ ✨',
            pulseColor: '#6366F1',
          }
        : { messageType: 'TEXT', content: text.trim() };

    try {
      const saved = await apiFetch<ChatMessage>(`/chat/${connectionId}/messages`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setMessages((prev) => [...prev, saved]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `local-${Date.now()}`,
          connectionId,
          senderId: 'user-me',
          messageType: type,
          content: payload.content,
          pulseColor: payload.pulseColor,
          isRead: false,
          createdAt: new Date().toISOString(),
        },
      ]);
    }
    if (type === 'TEXT') setText('');
  }

  async function reportSafety() {
    try {
      await apiFetch('/moderation/reports', {
        method: 'POST',
        body: JSON.stringify({
          reportedUserId: 'user-vy',
          reason: 'UNSAFE_CONTENT',
          details: 'Báo cáo thử nghiệm từ giao diện Chat 1-1',
        }),
      });
    } catch {
      // ignore in demo
    }
    setFeedback('Đã gửi báo cáo tới đội ngũ Kiểm duyệt An toàn (Admin).');
  }

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between rounded-2xl border border-slate-800 bg-[#131A2E] p-4">
        <div>
          <h1 className="text-base font-bold text-white">Chat 1-1 · Thảo Vy</h1>
          <p className="text-xs text-slate-300">Vòng tròn Thân thiết · Đã mở khóa</p>
        </div>
        <button
          type="button"
          onClick={() => void reportSafety()}
          className="min-h-11 rounded-xl border border-rose-500/50 bg-rose-950/40 px-3 text-xs font-medium text-rose-200 transition hover:bg-rose-900/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
        >
          Báo cáo
        </button>
      </header>

      {feedback && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-xl border border-amber-400/40 bg-amber-950/50 p-3 text-xs text-amber-100"
        >
          {feedback}
        </p>
      )}

      <ul className="space-y-2.5">
        {messages.map((m) => {
          const isMine = m.senderId === 'user-me';
          return (
            <li
              key={m.id}
              className={`max-w-[85%] rounded-2xl p-3 text-sm ${
                isMine
                  ? 'ml-auto bg-indigo-600 text-white'
                  : 'border border-slate-800 bg-[#131A2E] text-slate-100'
              }`}
            >
              {m.messageType === 'SILENT_PULSE' && (
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-indigo-200">
                  ◎ Silent Pulse
                </span>
              )}
              <p>{m.content}</p>
            </li>
          );
        })}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage('TEXT');
        }}
        className="flex gap-2 pt-2"
      >
        <label htmlFor="chat-input" className="sr-only">
          Nhập tin nhắn
        </label>
        <input
          id="chat-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Nhắn tin 1-1..."
          className="min-h-11 flex-1 rounded-xl border border-slate-700 bg-[#131A2E] px-3 text-sm text-white placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none"
        />
        <button
          type="button"
          aria-label="Gửi tín hiệu chạm Silent Pulse"
          onClick={() => void sendMessage('SILENT_PULSE')}
          className="min-h-11 min-w-11 rounded-xl border border-indigo-400/50 bg-indigo-950/60 px-3 text-sm text-indigo-200"
        >
          ◎
        </button>
        <button
          type="submit"
          className="min-h-11 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          Gửi
        </button>
      </form>
    </div>
  );
}
