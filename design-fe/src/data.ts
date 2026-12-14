export const MOODS = [
  { id: 'deadline', label: 'Chạy deadline khuya', icon: 'flame', tint: '#F59E0B' },
  { id: 'yen', label: 'Bình yên', icon: 'leaf', tint: '#34D399' },
  { id: 'hoi_ha', label: 'Hối hả', icon: 'sun', tint: '#38BDF8' },
  { id: 'mong_manh', label: 'Mong manh', icon: 'cloud', tint: '#FB7185' },
  { id: 'lanh_dia', label: 'Lãng đãng', icon: 'moon', tint: '#7C5CFF' },
] as const;

export const AURA_COLORS = [
  { id: 'indigo', label: 'Tím hoàng hôn', hex: '#7C5CFF' },
  { id: 'sky', label: 'Xanh eo biển', hex: '#38BDF8' },
  { id: 'emerald', label: 'Xanh chữa lành', hex: '#34D399' },
  { id: 'amber', label: 'Hổ phách ấm', hex: '#F59E0B' },
  { id: 'orchid', label: 'Hồng phong lan', hex: '#D16EFF' },
] as const;

export const AMBIENT_SOUNDS = [
  { id: 'rain', label: 'Mưa đêm' },
  { id: 'lofi', label: 'Lo-fi khuya' },
  { id: 'acoustic', label: 'Acoustic' },
] as const;

export const INTERESTS = [
  'Sách & cà phê',
  'Đêm mưa',
  'Ambient',
  'Kinh tế light',
  'Chữa lành',
  'Podcast',
  'Nhiếp ảnh',
  'Đi bộ muộn',
];

export interface Person {
  id: string;
  name: string;
  avatarTint: string;
  auraHex: string;
  match: number;
  friend: boolean;
  distanceKm: number;
  tags: string[];
  status: string;
}

export const PEOPLE: Person[] = [
  {
    id: 'p1',
    name: 'Mai Anh',
    avatarTint: '#7C5CFF',
    auraHex: '#7C5CFF',
    match: 92,
    friend: true,
    distanceKm: 1.2,
    tags: ['Đêm mưa', 'Lo-fi', 'Sách'],
    status: 'Đang đọc sách lúc 1:04 sáng',
  },
  {
    id: 'p2',
    name: 'Người lạ #A7',
    avatarTint: '#38BDF8',
    auraHex: '#38BDF8',
    match: 86,
    friend: false,
    distanceKm: 2.8,
    tags: ['Ambient', 'Chữa lành'],
    status: 'Cộng hưởng tần số “bình yên”',
  },
  {
    id: 'p3',
    name: 'Hoàng Vy',
    avatarTint: '#D16EFF',
    auraHex: '#D16EFF',
    match: 81,
    friend: true,
    distanceKm: 3.1,
    tags: ['Podcast', 'Đi bộ muộn'],
    status: 'Vừa tắt một cuộc deadline',
  },
  {
    id: 'p4',
    name: 'Người lạ #C2',
    avatarTint: '#F59E0B',
    auraHex: '#F59E0B',
    match: 74,
    friend: false,
    distanceKm: 5.6,
    tags: ['Cà phê', 'Kinh tế light'],
    status: 'Nghe mưa ngoài cửa sổ',
  },
  {
    id: 'p5',
    name: 'Khoa',
    avatarTint: '#34D399',
    auraHex: '#34D399',
    match: 69,
    friend: true,
    distanceKm: 7.4,
    tags: ['Nhiếp ảnh', 'Ambient'],
    status: 'Lang thang giữa thành phố',
  },
];

export interface Pulse {
  id: string;
  from: string;
  mine: boolean;
  text?: string;
  time: string;
}

export const THREAD: Pulse[] = [
  { id: 'c1', from: 'Mai Anh', mine: false, time: '23:41', text: 'Hôm nay mệt quá, nhưng nghe mưa thấy nhẹ hơn chút.' },
  { id: 'c2', from: 'Bạn', mine: true, time: '23:44', text: 'Ừ, tôi cũng đang ngồi nghe đấy. Cứ giữ tần số này một lúc nhé.' },
  { id: 'c3', from: 'Mai Anh', mine: false, time: '23:46' },
];

export interface ChatPeer {
  id: string;
  name: string;
  auraHex: string;
  match: number;
  online: boolean;
}

export const CHAT_PEERS: ChatPeer[] = [
  { id: 'p1', name: 'Mai Anh', auraHex: '#7C5CFF', match: 92, online: true },
  { id: 'p3', name: 'Hoàng Vy', auraHex: '#D16EFF', match: 81, online: true },
  { id: 'p5', name: 'Khoa', auraHex: '#34D399', match: 69, online: false },
];

export const WEEK_MOODS = [
  { day: 'T2', value: 62 },
  { day: 'T3', value: 74 },
  { day: 'T4', value: 48 },
  { day: 'T5', value: 80 },
  { day: 'T6', value: 68 },
  { day: 'T7', value: 90 },
  { day: 'CN', value: 84 },
];

export const HEALING_TASKS = [
  {
    n: 1,
    title: 'Buông lời nặng trước 23:00',
    desc: 'Tuần này bạn viết “deadline” 14 lần lúc đêm khuya. Thử gác lại công việc sớm 30 phút.',
    icon: 'moon',
  },
  {
    n: 2,
    title: 'Một vòng đi bộ không nhạc',
    desc: 'Tần số của bạn thường lên cao nhất sau những buổi đi bộ. Dành 15 phút cho riêng mình.',
    icon: 'footprints',
  },
  {
    n: 3,
    title: 'Nhắn Pulse cho Mai Anh',
    desc: 'Hai bạn cùng tần số “đêm mưa” 5 ngày tuần này. Một tín hiệu im lặng cũng đủ ấm.',
    icon: 'radio',
  },
];

export const ICEBREAKERS = [
  'Nếu tối nay chỉ được nghe đúng một bản nhạc, bạn chọn gì?',
  'Điều gì làm bạn thấy “được bình thường hóa” dạo này?',
  'Kể mình nghe về một khoảnh khắc nhỏ khiến bạn mỉm cười hôm nay.',
];

export const WORLD_NODES = [
  { id: 'n1', name: 'Mai Anh', friend: true, auraHex: '#7C5CFF', match: 92, dist: 42 },
  { id: 'n2', name: 'Hoàng Vy', friend: true, auraHex: '#D16EFF', match: 81, dist: 66 },
  { id: 'n3', name: 'Người lạ #A7', friend: false, auraHex: '#38BDF8', match: 86, dist: 30 },
  { id: 'n4', name: 'Khoa', friend: true, auraHex: '#34D399', match: 69, dist: 78 },
  { id: 'n5', name: 'Người lạ #C2', friend: false, auraHex: '#F59E0B', match: 74, dist: 58 },
  { id: 'n6', name: 'Người lạ #F1', friend: false, auraHex: '#38BDF8', match: 63, dist: 84 },
];

export const SMALL_WORLD_NODES = [
  { id: 'w1', label: 'Sách & cà phê', x: 22, y: 30 },
  { id: 'w2', label: 'Đêm mưa', x: 70, y: 22 },
  { id: 'w3', label: 'Lo-fi khuya', x: 84, y: 58 },
  { id: 'w4', label: 'Chữa lành', x: 50, y: 74 },
  { id: 'w5', label: 'Đi bộ muộn', x: 14, y: 66 },
];
