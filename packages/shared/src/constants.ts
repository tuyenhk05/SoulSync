export const MAX_INNER_CIRCLE_SIZE = 15;
export const RADAR_MIN_RADIUS_KM = 1;
export const RADAR_MAX_RADIUS_KM = 10;
export const RADAR_SIMILARITY_THRESHOLD = 0.75;
export const EMBEDDING_DIMENSION = 384;

export interface MoodDefinition {
  id: MoodTag;
  labelVi: string;
  descriptionVi: string;
  defaultAura: string;
  symbol: string;
}

export type MoodTag =
  | 'chill'
  | 'deadline'
  | 'healing'
  | 'creative'
  | 'nostalgic'
  | 'focused';

export type AmbientSoundId = 'rain' | 'lofi' | 'acoustic' | 'night_wind' | 'silent';

export interface AmbientSoundDefinition {
  id: AmbientSoundId;
  labelVi: string;
  descriptionVi: string;
}

export const MOOD_DEFINITIONS: readonly MoodDefinition[] = [
  {
    id: 'chill',
    labelVi: 'Thư giãn nhẹ',
    descriptionVi: 'Thả lỏng đầu óc, hít thở chậm',
    defaultAura: '#38BDF8',
    symbol: '☁',
  },
  {
    id: 'deadline',
    labelVi: 'Chạy deadline khuya',
    descriptionVi: 'Tập trung cao độ cùng những cú đêm',
    defaultAura: '#F59E0B',
    symbol: '⚡',
  },
  {
    id: 'healing',
    labelVi: 'Cần chữa lành',
    descriptionVi: 'Tĩnh lặng, cần một tín hiệu chạm dịu nhẹ',
    defaultAura: '#34D399',
    symbol: '✦',
  },
  {
    id: 'creative',
    labelVi: 'Đầy cảm hứng',
    descriptionVi: 'Sẵn sàng viết, vẽ hoặc sáng tạo',
    defaultAura: '#A855F7',
    symbol: '✧',
  },
  {
    id: 'nostalgic',
    labelVi: 'Hoài niệm',
    descriptionVi: 'Nhớ một kỷ niệm cũ trong đêm mưa',
    defaultAura: '#818CF8',
    symbol: '☾',
  },
  {
    id: 'focused',
    labelVi: 'Sâu lắng & Tập trung',
    descriptionVi: 'Học tập hoặc đọc sách không bị làm phiền',
    defaultAura: '#2DD4BF',
    symbol: '◎',
  },
] as const;

export const AMBIENT_SOUNDS: readonly AmbientSoundDefinition[] = [
  { id: 'rain', labelVi: 'Mưa đêm', descriptionVi: 'Tiếng mưa rơi êm dịu trên mái hiên' },
  { id: 'lofi', labelVi: 'Lo-fi khuya', descriptionVi: 'Giai điệu Lo-fi ấm áp dễ tập trung' },
  { id: 'acoustic', labelVi: 'Acoustic mộc', descriptionVi: 'Guitar nhẹ nhàng thư thái' },
  { id: 'night_wind', labelVi: 'Gió đêm', descriptionVi: 'Không gian tĩnh mịch, sâu lắng' },
  { id: 'silent', labelVi: 'Yên tĩnh', descriptionVi: 'Tắt âm thanh nền' },
] as const;

export const AURA_PALETTE = [
  { hex: '#6366F1', nameVi: 'Chàm tĩnh tại' },
  { hex: '#38BDF8', nameVi: 'Xanh bầu trời' },
  { hex: '#34D399', nameVi: 'Ngọc chữa lành' },
  { hex: '#A855F7', nameVi: 'Tím cảm hứng' },
  { hex: '#F59E0B', nameVi: 'Hổ phách ấm' },
  { hex: '#F472B6', nameVi: 'Hồng hoàng hôn' },
] as const;

export const SOCKET_EVENTS = {
  PRESENCE_UPDATE: 'presence:update',
  RESONANCE_MATCHED: 'resonance:matched',
  SILENT_PULSE_SEND: 'pulse:send',
  SILENT_PULSE_RECEIVED: 'pulse:received',
  CHAT_MESSAGE_SEND: 'chat:send',
  CHAT_MESSAGE_RECEIVED: 'chat:received',
} as const;
