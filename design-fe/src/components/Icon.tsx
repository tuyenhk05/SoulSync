import {
  SoulCore,
  Resonance,
  FrequencyScan,
  SoulMirror,
  Whisper,
  SilentPulse,
  LittleWorld,
  PulseSend,
  NightFlame,
  SerenityLeaf,
  BrightSky,
  FragileCloud,
  DriftMoon,
  JournalVoice,
  VoiceNote,
  InnerShare,
  SaveSoul,
  AmbientWave,
  GlyphPlay,
  GlyphPause,
  GlyphPlus,
  GlyphCheck,
  GlyphClose,
  GlyphChevronDown,
  AnonymousVeil,
  PrivacyLock,
  SafetyShield,
  CloseCircle,
  SignalBeam,
  ClockPulse,
  WeekChart,
  SlowWalk,
  Broadcast,
} from './SoulIcons';

const REGISTRY = {
  soul: SoulCore,
  resonance: Resonance,
  radar: FrequencyScan,
  mirror: SoulMirror,
  whisper: Whisper,
  pulse: SilentPulse,
  world: LittleWorld,
  pulseSend: PulseSend,
  flame: NightFlame,
  leaf: SerenityLeaf,
  sun: BrightSky,
  cloud: FragileCloud,
  moon: DriftMoon,
  journal: JournalVoice,
  mic: VoiceNote,
  share: InnerShare,
  save: SaveSoul,
  music: AmbientWave,
  play: GlyphPlay,
  pause: GlyphPause,
  plus: GlyphPlus,
  check: GlyphCheck,
  close: GlyphClose,
  chevron: GlyphChevronDown,
  lock: PrivacyLock,
  anon: AnonymousVeil,
  shield: SafetyShield,
  users: CloseCircle,
  zap: SignalBeam,
  clock: ClockPulse,
  chart: WeekChart,
  footprints: SlowWalk,
  radio: Broadcast,
} as const;

export type SoulIconName = keyof typeof REGISTRY;

export function Icon({
  name,
  size = 20,
  className,
  strokeWidth = 1.7,
}: {
  name: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const C = REGISTRY[(name as SoulIconName) in REGISTRY ? (name as SoulIconName) : 'soul'];
  return <C size={size} className={className} {...{ strokeWidth }} />;
}
