import {
  ChatMessage,
  ConnectionRecord,
  DEFAULT_PERSONALITY_TRAITS,
  MoodEntry,
  SafetyReport,
  buildDeterministicInterestVector,
  encodeGeohash,
} from '@soulsync/shared';
import { StoredUser } from './database.service';

export function buildInMemoryDemoSeed(): {
  users: StoredUser[];
  moodEntries: MoodEntry[];
  connections: ConnectionRecord[];
  messages: ChatMessage[];
  reports: SafetyReport[];
} {
  const now = new Date().toISOString();
  const hcmCenter = encodeGeohash(10.7769, 106.7009, 7);
  const hcmNearby = encodeGeohash(10.7855, 106.6952, 7);
  const hcmNearby2 = encodeGeohash(10.7681, 106.7064, 7);

  const users: StoredUser[] = [
    {
      id: 'user-me',
      username: 'minh_an',
      displayName: 'Minh An',
      email: 'minhan@soulsync.app',
      role: 'USER',
      auraColor: '#6366F1',
      currentMood: 'deadline',
      ambientSound: 'rain',
      interestTags: ['lofi', 'coffee', 'indie-film', 'late-night-coding', 'journaling'],
      personalityVector: buildDeterministicInterestVector(
        ['lofi', 'coffee', 'indie-film', 'late-night-coding', 'journaling'],
        'deadline',
      ),
      personalityTraits: {
        conscientiousness: 0.75,
        extraversion: 0.4,
        openness: 0.8,
        agreeableness: 0.75,
        emotionalStability: 0.65,
      },
      msfSc: 4.79,
      socialJetlag: 1.2,
      chronotypeGroup: 'NIGHT_OWL',
      chronotypeConfidence: 'HIGH',
      geohash: hcmCenter,
      isRadarActive: true,
      isBanned: false,
      createdAt: now,
    },
    {
      id: 'user-lan',
      username: 'ha_lan',
      displayName: 'Hà Lan',
      email: 'halan@soulsync.app',
      role: 'USER',
      auraColor: '#F59E0B',
      currentMood: 'deadline',
      ambientSound: 'lofi',
      interestTags: ['lofi', 'coffee', 'indie-film', 'late-night-coding', 'sketching'],
      personalityVector: buildDeterministicInterestVector(
        ['lofi', 'coffee', 'indie-film', 'late-night-coding', 'sketching'],
        'deadline',
      ),
      personalityTraits: {
        conscientiousness: 0.72,
        extraversion: 0.45,
        openness: 0.78,
        agreeableness: 0.7,
        emotionalStability: 0.68,
      },
      msfSc: 5.1,
      socialJetlag: 1.0,
      chronotypeGroup: 'NIGHT_OWL',
      chronotypeConfidence: 'HIGH',
      geohash: hcmNearby,
      isRadarActive: true,
      isBanned: false,
      createdAt: now,
    },
    {
      id: 'user-khoa',
      username: 'anh_khoa',
      displayName: 'Anh Khoa',
      email: 'anhkhoa@soulsync.app',
      role: 'USER',
      auraColor: '#34D399',
      currentMood: 'focused',
      ambientSound: 'acoustic',
      interestTags: ['lofi', 'coffee', 'journaling', 'indie-film', 'late-night-coding'],
      personalityVector: buildDeterministicInterestVector(
        ['lofi', 'coffee', 'journaling', 'indie-film', 'late-night-coding'],
        'focused',
      ),
      personalityTraits: {
        conscientiousness: 0.8,
        extraversion: 0.35,
        openness: 0.72,
        agreeableness: 0.78,
        emotionalStability: 0.72,
      },
      msfSc: 4.4,
      socialJetlag: 0.8,
      chronotypeGroup: 'INTERMEDIATE',
      chronotypeConfidence: 'HIGH',
      geohash: hcmNearby2,
      isRadarActive: true,
      isBanned: false,
      createdAt: now,
    },
    {
      id: 'user-mismatch',
      username: 'early_bird',
      displayName: 'Nam Khánh',
      email: 'namkhanh@soulsync.app',
      role: 'USER',
      auraColor: '#38BDF8',
      currentMood: 'chill',
      ambientSound: 'silent',
      interestTags: ['football', 'bbq', 'motorsport'],
      personalityVector: buildDeterministicInterestVector(
        ['football', 'bbq', 'motorsport'],
        'chill',
      ),
      personalityTraits: {
        conscientiousness: 0.2,
        extraversion: 0.95,
        openness: 0.2,
        agreeableness: 0.3,
        emotionalStability: 0.3,
      },
      msfSc: 11.5,
      socialJetlag: 0.4,
      chronotypeGroup: 'SHIFT_LATE',
      chronotypeConfidence: 'HIGH',
      geohash: hcmNearby,
      isRadarActive: true,
      isBanned: false,
      createdAt: now,
    },
    {
      id: 'user-vy',
      username: 'thao_vy',
      displayName: 'Thảo Vy',
      email: 'thaovy@soulsync.app',
      role: 'USER',
      auraColor: '#A855F7',
      currentMood: 'deadline',
      ambientSound: 'rain',
      interestTags: ['acoustic', 'reading', 'tea', 'journaling'],
      personalityVector: buildDeterministicInterestVector(
        ['acoustic', 'reading', 'tea', 'journaling'],
        'deadline',
      ),
      personalityTraits: { ...DEFAULT_PERSONALITY_TRAITS },
      msfSc: 4.65,
      socialJetlag: 0.95,
      chronotypeGroup: 'NIGHT_OWL',
      chronotypeConfidence: 'HIGH',
      geohash: hcmNearby,
      isRadarActive: true,
      isBanned: false,
      createdAt: now,
    },
    {
      id: 'user-admin',
      username: 'soulsync_admin',
      displayName: 'Quản trị viên',
      email: 'admin@soulsync.app',
      role: 'ADMIN',
      auraColor: '#38BDF8',
      currentMood: 'focused',
      ambientSound: 'silent',
      interestTags: ['safety', 'community'],
      personalityVector: buildDeterministicInterestVector(['safety', 'community'], 'focused'),
      personalityTraits: { ...DEFAULT_PERSONALITY_TRAITS },
      geohash: hcmCenter,
      isRadarActive: false,
      isBanned: false,
      createdAt: now,
    },
  ];

  const moodEntries: MoodEntry[] = [
    {
      id: 'entry-1',
      userId: 'user-me',
      content: 'Trời mưa đêm, mở chút Lo-fi chạy nốt sprint cho đồ án. Thấy lòng nhẹ hơn nhiều.',
      moodTag: 'deadline',
      auraSnapshot: '#F59E0B',
      isSharedToCircle: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    },
    {
      id: 'entry-2',
      userId: 'user-me',
      content: 'Uống tách trà ấm và tạm rời mạng xã hội ồn ào một buổi tối.',
      moodTag: 'healing',
      auraSnapshot: '#34D399',
      isSharedToCircle: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    },
  ];

  const innerCircleConn: ConnectionRecord = {
    id: 'conn-inner-1',
    requesterId: 'user-me',
    addresseeId: 'user-vy',
    connectionType: 'INNER_CIRCLE',
    status: 'ACCEPTED',
    resonanceScore: 88,
    peerDisplayName: 'Thảo Vy',
    peerAuraColor: '#A855F7',
    peerMood: 'deadline',
    createdAt: now,
  };

  const messages: ChatMessage[] = [
    {
      id: 'msg-1',
      connectionId: innerCircleConn.id,
      senderId: 'user-vy',
      messageType: 'SILENT_PULSE',
      content: 'Đã gửi một Tín hiệu chạm (Silent Pulse) đồng điệu tần số khuya.',
      pulseColor: '#A855F7',
      isRead: false,
      createdAt: now,
    },
  ];

  const reports: SafetyReport[] = [
    {
      id: 'report-1',
      reporterId: 'user-vy',
      reportedUserId: 'user-khoa',
      reason: 'SPAM',
      details: 'Gửi nhiều tín hiệu chạm liên tiếp trong thời gian ngắn.',
      status: 'OPEN',
      createdAt: now,
    },
  ];

  return {
    users,
    moodEntries,
    connections: [innerCircleConn],
    messages,
    reports,
  };
}
