import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Pool, QueryResult, QueryResultRow } from 'pg';
import {
  AiWeeklyReflection,
  ChatMessage,
  ConnectionRecord,
  MoodEntry,
  SafetyReport,
  UserProfile,
  buildDeterministicInterestVector,
  encodeGeohash,
} from '@soulsync/shared';

export interface StoredUser extends UserProfile {
  passwordHash?: string;
  geohash: string;
  personalityVector: number[];
  isBanned: boolean;
}

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private pool: Pool | null = null;
  public readonly isPostgresEnabled: boolean;

  // In-memory store cho chế độ phát triển cục bộ không cần thiết lập DB trước
  public readonly users = new Map<string, StoredUser>();
  public readonly moodEntries: MoodEntry[] = [];
  public readonly connections = new Map<string, ConnectionRecord>();
  public readonly messages: ChatMessage[] = [];
  public readonly aiReflections = new Map<string, AiWeeklyReflection>();
  public readonly reports = new Map<string, SafetyReport>();

  constructor() {
    const dbUrl = process.env.DATABASE_URL;
    if (dbUrl && process.env.SOULSYNC_USE_POSTGRES === 'true') {
      this.pool = new Pool({
        connectionString: dbUrl,
        max: 10,
        idleTimeoutMillis: 30_000,
      });
      this.isPostgresEnabled = true;
      this.logger.log('PostgreSQL + pgvector pool initialized');
    } else {
      this.isPostgresEnabled = false;
      this.seedDemoData();
      this.logger.log('Running with seeded in-memory store (set SOULSYNC_USE_POSTGRES=true + DATABASE_URL for PostgreSQL)');
    }
  }

  async query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<T>> {
    if (!this.pool) {
      throw new Error('PostgreSQL pool is not enabled');
    }
    return this.pool.query<T>(text, params);
  }

  async onModuleDestroy(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
    }
  }

  private seedDemoData(): void {
    const now = new Date().toISOString();
    const hcmCenter = encodeGeohash(10.7769, 106.7009, 7);
    const hcmNearby = encodeGeohash(10.7855, 106.6952, 7);
    const hcmNearby2 = encodeGeohash(10.7681, 106.7064, 7);

    const demoUsers: StoredUser[] = [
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
        currentMood: 'healing',
        ambientSound: 'acoustic',
        interestTags: ['lofi', 'coffee', 'journaling', 'indie-film', 'late-night-coding'],
        personalityVector: buildDeterministicInterestVector(
          ['lofi', 'coffee', 'journaling', 'indie-film', 'late-night-coding'],
          'healing',
        ),
        geohash: hcmNearby2,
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
        geohash: hcmCenter,
        isRadarActive: false,
        isBanned: false,
        createdAt: now,
      },
    ];

    for (const user of demoUsers) {
      this.users.set(user.id, user);
    }

    this.moodEntries.push(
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
    );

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
    this.connections.set(innerCircleConn.id, innerCircleConn);

    this.messages.push({
      id: 'msg-1',
      connectionId: innerCircleConn.id,
      senderId: 'user-vy',
      messageType: 'SILENT_PULSE',
      content: 'Đã gửi một Tín hiệu chạm (Silent Pulse) đồng điệu tần số khuya.',
      pulseColor: '#A855F7',
      isRead: false,
      createdAt: now,
    });

    this.reports.set('report-1', {
      id: 'report-1',
      reporterId: 'user-vy',
      reportedUserId: 'user-khoa',
      reason: 'SPAM',
      details: 'Gửi nhiều tín hiệu chạm liên tiếp trong thời gian ngắn.',
      status: 'OPEN',
      createdAt: now,
    });
  }
}
