import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number, props: SVGProps<SVGSVGElement>) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  ...props,
});

/* Nội tâm — hồn tại tâm, sóng aura tỏa quanh */
export const SoulCore = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M12 15.5c-1.9 0-3.4-1.5-3.4-3.5S10.1 8.5 12 8.5s3.4 1.5 3.4 3.5-1.5 3.5-3.4 3.5Z" />
    <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5" opacity=".7" />
  </svg>
);

/* Cộng hưởng — hai sóng tâm hồn giao thoa */
export const Resonance = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M6.5 9c-1.6 1.9-1.6 6.1 0 8" />
    <path d="M3.5 7c-2.4 3-2.4 9 0 12" opacity=".55" />
    <path d="M17.5 9c1.6 1.9 1.6 6.1 0 8" />
    <path d="M20.5 7c2.4 3 2.4 9 0 12" opacity=".55" />
    <circle cx="12" cy="13" r="2" />
  </svg>
);

/* Radar — bán kính ẩn danh, vòng cung quét */
export const FrequencyScan = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="12" cy="12" r="8.5" opacity=".4" />
    <circle cx="12" cy="12" r="4.5" opacity=".7" />
    <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    <path d="M12 12l5.8-6" />
    <path d="M20.5 12a8.5 8.5 0 0 1-2.4 6" />
  </svg>
);

/* AI Mirror — gương soi tâm hồn */
export const SoulMirror = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M5.5 4.5h13a1.5 1.5 0 0 1 1.5 1.5v7.5A7.5 7.5 0 0 1 12.5 21h-1A7.5 7.5 0 0 1 4 13.5V6a1.5 1.5 0 0 1 1.5-1.5Z" />
    <path d="M12 8v6M9.2 11h5.6" opacity=".8" />
    <path d="M8.5 21h7" opacity=".6" />
  </svg>
);

/* Chat 1-1 — bong bóng mang đuôi sóng pulse */
export const Whisper = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M20 11.5a7.5 7.5 0 0 1-7.9 7.5c-1.1 0-2.2-.2-3.1-.7L4 19.5l1.3-4A7.5 7.5 0 1 1 20 11.5Z" />
    <path d="M8.8 11.2h.01M12 11.2h.01M15.2 11.2h.01" strokeWidth="2.1" />
  </svg>
);

/* Silent Pulse — tín hiệu im lặng lan toả */
export const SilentPulse = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M2.5 12h3l2-4.5 3 9 2.5-6.5 1.5 2h7" />
  </svg>
);

/* Thế giới nhỏ — tiểu hành tinh có vành đai ngôi sao */
export const LittleWorld = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="12" cy="12" r="5.2" />
    <path d="M4.2 16.8c3.8 2.6 12.4.8 16-3.6" opacity=".7" />
    <path d="M19.8 7.4c-1.4-1.6-3.3-2.7-5.3-3.1" opacity=".45" />
    <circle cx="5.4" cy="8.2" r="1" fill="currentColor" stroke="none" />
    <circle cx="19.4" cy="17.6" r="1" fill="currentColor" stroke="none" />
  </svg>
);

/* Gửi Pulse — chấm tại tâm, gợn sóng lan */
export const PulseSend = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
    <path d="M8.8 15.2a4.5 4.5 0 0 1 0-6.4M15.2 8.8a4.5 4.5 0 0 1 0 6.4" opacity=".75" />
    <path d="M6.2 17.8a8.2 8.2 0 0 1 0-11.6M17.8 6.2a8.2 8.2 0 0 1 0 11.6" opacity=".4" />
  </svg>
);

/* Tâm trạng: deadline / lửa đêm */
export const NightFlame = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M12 20.5c-3.3 0-5.5-2.2-5.5-5.3 0-3.4 3.3-5 4.2-9.2 2.8 1.4 4.3 3.3 4.3 5.4 1-.6 1.6-1.4 1.9-2.4 1.7 5-.5 11.5-4.9 11.5Z" />
  </svg>
);

/* Tâm trạng: bình yên */
export const SerenityLeaf = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M19.5 4.5C12 4.5 6 8 5 15.5c-.2 1.6.4 3 .8 3.5C13.5 19.5 19.5 14 19.5 4.5Z" />
    <path d="M5.5 19.5C9 15 13 11.5 17 9" opacity=".6" />
  </svg>
);

/* Tâm trạng: hơi hả */
export const BrightSky = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3.5V6M12 18v2.5M3.5 12H6M18 12h2.5M5.9 5.9l1.7 1.7M16.4 16.4l1.7 1.7M18.1 5.9l-1.7 1.7M7.6 16.4l-1.7 1.7" opacity=".7" />
  </svg>
);

/* Tâm trạng: mong manh */
export const FragileCloud = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M7 17.5a4 4 0 0 1-.6-7.9A5.5 5.5 0 0 1 17 8.6a3.8 3.8 0 0 1 .3 7.6" />
    <path d="M12 13.5v5.5" opacity=".6" />
  </svg>
);

/* Tâm trạng: lãng địa */
export const DriftMoon = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M19.5 14.5A8 8 0 0 1 9.5 4.6a8 8 0 1 0 10 9.9Z" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" opacity=".7" />
  </svg>
);

/* Sổ nhật ký + mic */
export const JournalVoice = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <rect x="5" y="3.5" width="14" height="17" rx="2.5" />
    <path d="M9 3.5v17" opacity=".5" />
    <path d="M12.8 9.5a1.8 1.8 0 1 1 3.6 0v3a1.8 1.8 0 0 1-3.6 0Z" />
    <path d="M14.6 15v2" opacity=".7" />
  </svg>
);

/* Ghi âm */
export const VoiceNote = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <rect x="9" y="3.5" width="6" height="11" rx="3" />
    <path d="M5.5 12.5a6.5 6.5 0 0 0 13 0M12 19v2.5" opacity=".7" />
  </svg>
);

/* Chia sẻ nội bộ */
export const InnerShare = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="12" cy="8" r="3" />
    <circle cx="5.5" cy="17" r="2.6" opacity=".6" />
    <circle cx="18.5" cy="17" r="2.6" opacity=".6" />
    <path d="M9.6 10.3 7 14.6M14.4 10.3l2.6 4.3" opacity=".6" />
  </svg>
);

/* Lưu */
export const SaveSoul = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M12 20.5s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7.4a4.5 4.5 0 0 1 7.5 3.1c0 5.4-7.5 10-7.5 10Z" />
  </svg>
);

/* Âm thanh nền */
export const AmbientWave = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M4 12h1.5M8 8.5v7M12 5.5v13M16 8.5v7M20 11h-1.5" />
  </svg>
);

/* Play / Pause / Plus / Check / Đóng */
export const GlyphPlay = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M8.5 5.5v13l10-6.5-10-6.5Z" fill="currentColor" strokeWidth="1" />
  </svg>
);
export const GlyphPause = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M8.5 5.5v13M15.5 5.5v13" strokeWidth="2.4" />
  </svg>
);
export const GlyphPlus = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M12 5.5v13M5.5 12h13" />
  </svg>
);
export const GlyphCheck = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M5 12.5l4.5 4.5L19 7.5" strokeWidth="2.1" />
  </svg>
);
export const GlyphClose = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
  </svg>
);
export const GlyphChevronDown = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M6.5 9.5 12 15l5.5-5.5" />
  </svg>
);

/* Ẩn danh */
export const AnonymousVeil = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M4 9.5h16M6 9.5c0 4 2 8.5 6 8.5s6-4.5 6-8.5" />
    <path d="M4 9.5C4 6.5 7.6 4.5 12 4.5s8 2 8 5" opacity=".6" />
  </svg>
);

/* Khóa riêng tư */
export const PrivacyLock = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <rect x="5.5" y="10.5" width="13" height="9" rx="2.5" />
    <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" opacity=".7" />
    <circle cx="12" cy="15" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);

/* Bảo mật & an toàn khi chat */
export const SafetyShield = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M12 3.5 5 6v6c0 4.6 3 7.6 7 9 4-1.4 7-4.4 7-9V6l-7-2.5Z" />
    <path d="M9.3 11.5v-1.7a2.7 2.7 0 0 1 5.4 0v1.7" opacity=".7" />
    <path d="M9.3 11.5h5.4v4.5H9.3z" opacity=".7" />
  </svg>
);

/* Bạn thân thiết */
export const CloseCircle = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="9.5" cy="8.5" r="3" />
    <circle cx="16.5" cy="10" r="2.4" opacity=".6" />
    <path d="M3.5 19c.7-3 3-4.5 6-4.5 1.3 0 2.5.3 3.4.9" />
    <path d="M15 16.5h5M17.5 14v5" opacity=".6" />
  </svg>
);

/* Gửi tín hiệu */
export const SignalBeam = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
    <path d="M12 5.5v3M12 15.5v3M5.5 12h3M15.5 12h3" opacity=".6" />
    <path d="M7.5 7.5l2 2M14.5 14.5l2 2M16.5 7.5l-2 2M9.5 14.5l-2 2" opacity=".35" />
  </svg>
);

/* Đồng hồ */
export const ClockPulse = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" opacity=".7" />
  </svg>
);

/* Cột biểu đồ tuần */
export const WeekChart = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <path d="M5 19.5h14" opacity=".5" />
    <path d="M7.5 15.5v4M12 9.5v10M16.5 5.5v14" />
  </svg>
);

/* Bước chân di chuyển nhẹ */
export const SlowWalk = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="13" cy="5" r="1.8" />
    <path d="M12 8.5 10.5 13l-3 6.5M10.5 13l4 2.5 1 5M12 8.5l3 2 2.5-1" opacity=".8" />
  </svg>
);

/* Sóng phát */
export const Broadcast = ({ size = 20, ...p }: P) => (
  <svg {...base(size, p)}>
    <circle cx="12" cy="12" r="2" />
    <path d="M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4" opacity=".6" />
    <path d="M5 19a10 10 0 0 1 0-14M19 5a10 10 0 0 1 0 14" opacity=".3" />
  </svg>
);
