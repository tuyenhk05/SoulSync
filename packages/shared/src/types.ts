import { AmbientSoundId, ChronotypeGroup, MoodTag } from './constants';

export type UserRole = 'USER' | 'ADMIN';
export type ConnectionType = 'INNER_CIRCLE' | 'SOUL_MATCH';
export type ConnectionStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'BLOCKED';
export type MessageType = 'TEXT' | 'SILENT_PULSE' | 'VOICE';
export type ChronotypeConfidence = 'NONE' | 'LOW' | 'HIGH';
export type ResonanceTier = 'DEEP_RESONANCE' | 'GOOD_RESONANCE' | 'LOW_RESONANCE';
export type ReportReason =
  | 'HARASSMENT'
  | 'SPAM'
  | 'IMPERSONATION'
  | 'UNSAFE_CONTENT'
  | 'OTHER';
export type ReportStatus = 'OPEN' | 'REVIEWING' | 'RESOLVED' | 'DISMISSED';

export interface ChronotypeInput {
  workDaysPerWeek: number;
  workSleepOnsetMin: number;
  workSleepEndMin: number;
  freeSleepOnsetMin: number;
  freeSleepEndMin: number;
  usesAlarmOnFreeDays?: boolean;
}

export interface ChronotypeProfile {
  workSleepDurationHours: number;
  freeSleepDurationHours: number;
  weeklySleepDurationHours: number;
  msw: number;
  msf: number;
  msfSc: number;
  socialJetlag: number;
  group: ChronotypeGroup;
  confidence: ChronotypeConfidence;
}

export interface PersonalityTraits {
  conscientiousness: number;
  extraversion: number;
  openness: number;
  agreeableness: number;
  emotionalStability: number;
}

export interface ResonanceWeights {
  version: string;
  chronotype: number;
  homophily: number;
  synchrony: number;
}

export interface ResonanceBreakdown {
  version: string;
  cMatch: number;
  hMatch: number;
  sMatch: number;
  pSim: number;
  mRealtime: number;
  isPartialChronotype: boolean;
}

export interface ResonanceEvaluation {
  score: number; // 0..100 rounded to 2 decimal places
  tier: ResonanceTier;
  breakdown: ResonanceBreakdown;
  explainableReason: string;
}

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  auraColor: string;
  currentMood: MoodTag;
  ambientSound: AmbientSoundId;
  interestTags: string[];
  isRadarActive: boolean;
  chronotypeGroup?: ChronotypeGroup;
  chronotypeConfidence?: ChronotypeConfidence;
  createdAt: string;
}

export interface MoodEntry {
  id: string;
  userId: string;
  content: string;
  voiceUrl?: string;
  moodTag: MoodTag;
  auraSnapshot: string;
  isSharedToCircle: boolean;
  createdAt: string;
}

export interface ResonancePeer {
  userId: string;
  displayLabel: string;
  auraColor: string;
  currentMood: MoodTag;
  isInnerCircle: boolean;
  resonatingSince: string;
}

export interface RadarCandidate {
  candidateId: string;
  anonymousAlias: string;
  auraColor: string;
  currentMood: MoodTag;
  similarityScore: number; // 0..100 percentage (R(A, B))
  tier?: ResonanceTier;
  explainableReason?: string;
  sharedInterests: string[];
  approximateDistanceLabel: string;
  connectionStatus: ConnectionStatus | 'NONE';
  connectionId?: string;
  aiIcebreaker?: string;
}

export interface ConnectionRecord {
  id: string;
  requesterId: string;
  addresseeId: string;
  connectionType: ConnectionType;
  status: ConnectionStatus;
  resonanceScore: number;
  resonanceBreakdown?: ResonanceBreakdown;
  aiIcebreaker?: string;
  peerDisplayName?: string;
  peerAuraColor?: string;
  peerMood?: MoodTag;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  connectionId: string;
  senderId: string;
  messageType: MessageType;
  content?: string;
  audioUrl?: string;
  pulseColor?: string;
  isRead: boolean;
  createdAt: string;
}

export interface AiWeeklyReflection {
  id: string;
  userId: string;
  weekStart: string;
  weekEnd: string;
  dominantMood: MoodTag;
  moodSummary: string;
  healingSuggestions: string[];
  modelUsed: string;
  source: 'gemini' | 'fallback';
  createdAt: string;
}

export interface SafetyReport {
  id: string;
  reporterId: string;
  reportedUserId: string;
  messageId?: string;
  reason: ReportReason;
  details?: string;
  status: ReportStatus;
  reviewedBy?: string;
  resolutionNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface BioRhythmHourPoint {
  hour: number; // 0..23
  energy: number; // 0..100
  phase: 'DEEP_WORK' | 'FLOW' | 'RECOVERY' | 'SLEEP';
}

export interface BioRhythmCompass {
  chronotypeGroup: ChronotypeGroup;
  chronotypeConfidence: ChronotypeConfidence;
  socialJetlagHours: number;
  socialJetlagStatus: 'BALANCED' | 'MILD_SHIFT' | 'HIGH_JETLAG';
  deepWorkWindow: { startHour: number; endHour: number; label: string };
  recoveryWindow: { startHour: number; endHour: number; label: string };
  recommendedFocusMinutes: 25 | 50;
  guidance: string;
  energyCurve24h: BioRhythmHourPoint[];
}

export interface EphemeralReleaseResponse {
  released: true;
  persisted: false;
  moodTag: MoodTag;
  empathyMessage: string;
  breathingTip: string;
  releasedAt: string;
}
