import { AmbientSoundId, MoodTag } from './constants';

export type UserRole = 'USER' | 'ADMIN';
export type ConnectionType = 'INNER_CIRCLE' | 'SOUL_MATCH';
export type ConnectionStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'BLOCKED';
export type MessageType = 'TEXT' | 'SILENT_PULSE' | 'VOICE';
export type ReportReason =
  | 'HARASSMENT'
  | 'SPAM'
  | 'IMPERSONATION'
  | 'UNSAFE_CONTENT'
  | 'OTHER';
export type ReportStatus = 'OPEN' | 'REVIEWING' | 'RESOLVED' | 'DISMISSED';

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
  similarityScore: number; // 0..100 percentage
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
