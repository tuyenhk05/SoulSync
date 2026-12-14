import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Pool, QueryResult, QueryResultRow } from 'pg';
import {
  AiWeeklyReflection,
  AmbientSoundId,
  ChatMessage,
  ChronotypeConfidence,
  ChronotypeGroup,
  ChronotypeInput,
  ConnectionRecord,
  DEFAULT_PERSONALITY_TRAITS,
  MoodEntry,
  MoodTag,
  PersonalityTraits,
  SafetyReport,
  UserProfile,
  UserRole,
  buildDeterministicInterestVector,
} from '@soulsync/shared';
import { buildInMemoryDemoSeed } from './demo-seed.data';
import { parsePgVectorLiteral, toPgVectorLiteral } from './pg-vector.util';

export interface StoredUser extends UserProfile {
  passwordHash?: string;
  geohash: string;
  personalityVector: number[];
  personalityTraits: PersonalityTraits;
  chronotypeProfile?: ChronotypeInput;
  msfSc?: number;
  socialJetlag?: number;
  embeddingSourceHash?: string;
  embeddingUpdatedAt?: number;
  isBanned: boolean;
}

export interface PgVectorCandidateRow {
  user: StoredUser;
  hMatch: number;
}

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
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
    const usePg = process.env.SOULSYNC_USE_POSTGRES === 'true';
    const dbUrl =
      process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/soulsync';
    this.seedDemoData();
    if (usePg && dbUrl) {
      this.pool = new Pool({
        connectionString: dbUrl,
        max: 10,
        idleTimeoutMillis: 30_000,
      });
      this.isPostgresEnabled = true;
      this.logger.log('PostgreSQL + pgvector pool initialized');
    } else {
      this.isPostgresEnabled = false;
      this.logger.log(
        'Running with seeded in-memory store (set SOULSYNC_USE_POSTGRES=true + DATABASE_URL for PostgreSQL)',
      );
    }
  }

  async onModuleInit(): Promise<void> {
    if (this.isPostgresEnabled) {
      await this.ensureSeedVectorsInPostgres().catch((err) => {
        this.logger.warn(`Initial pgvector seed sync skipped: ${(err as Error).message}`);
      });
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

  async checkPostgresHealth(): Promise<boolean> {
    if (!this.pool) return false;
    try {
      await this.pool.query('SELECT 1');
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Tự động điền vector 384 chiều thực tế cho các tài khoản seed trong Docker PostgreSQL nếu còn NULL.
   */
  async ensureSeedVectorsInPostgres(): Promise<number> {
    if (!this.pool) return 0;
    const res = await this.pool.query<{
      id: string;
      interest_tags: string[];
      current_mood: string;
    }>(
      `SELECT id, interest_tags, current_mood
       FROM users
       WHERE personality_vector IS NULL`,
    );

    let updated = 0;
    for (const row of res.rows) {
      const tags = Array.isArray(row.interest_tags) ? row.interest_tags : [];
      const vec = buildDeterministicInterestVector(tags, row.current_mood || 'chill');
      const vecLiteral = toPgVectorLiteral(vec);
      await this.pool.query(
        `UPDATE users
         SET personality_vector = $1::vector,
             embedding_updated_at = NOW(),
             updated_at = NOW()
         WHERE id = $2::uuid`,
        [vecLiteral, row.id],
      );
      updated += 1;
    }
    return updated;
  }

  /**
   * Truy vấn Pha 1 trực tiếp trên PostgreSQL + pgvector (HNSW cosine <=> + 9 ô Geohash).
   */
  async querySimilarUsersByVector(
    targetVector: readonly number[],
    geohashPrefixes: readonly string[],
    precision: number,
    excludeUserId: string,
    limit = 50,
  ): Promise<PgVectorCandidateRow[]> {
    if (!this.pool) {
      throw new Error('PostgreSQL pool is not enabled');
    }
    const vecLiteral = toPgVectorLiteral(targetVector);
    const res = await this.pool.query<{
      id: string;
      username: string;
      display_name: string | null;
      email: string;
      role: UserRole;
      avatar_url: string | null;
      aura_color: string;
      current_mood: MoodTag;
      ambient_sound: AmbientSoundId;
      interest_tags: string[];
      personality_vector: string;
      personality_traits: PersonalityTraits | null;
      msf_sc: string | number | null;
      social_jetlag: string | number | null;
      chronotype_group: ChronotypeGroup | null;
      chronotype_confidence: ChronotypeConfidence | null;
      geohash: string;
      is_radar_active: boolean;
      is_banned: boolean;
      created_at: Date | string;
      h_match: string | number;
    }>(
      `SELECT
         id, username, display_name, email, role, avatar_url,
         aura_color, current_mood, ambient_sound, interest_tags,
         personality_vector::text AS personality_vector,
         personality_traits, msf_sc, social_jetlag,
         chronotype_group, chronotype_confidence, geohash,
         is_radar_active, is_banned, created_at,
         GREATEST(0.0, LEAST(1.0, 1.0 - (personality_vector <=> $1::vector))) AS h_match
       FROM users
       WHERE id::text <> $2
         AND is_radar_active = TRUE
         AND is_banned = FALSE
         AND role <> 'ADMIN'
         AND personality_vector IS NOT NULL
         AND LEFT(geohash, $3) = ANY($4::text[])
       ORDER BY personality_vector <=> $1::vector ASC
       LIMIT $5`,
      [vecLiteral, excludeUserId, precision, geohashPrefixes, limit],
    );

    return res.rows.map((r) => ({
      hMatch: Number(r.h_match),
      user: {
        id: r.id,
        username: r.username,
        displayName: r.display_name || r.username,
        email: r.email,
        role: r.role,
        avatarUrl: r.avatar_url ?? undefined,
        auraColor: r.aura_color,
        currentMood: r.current_mood,
        ambientSound: r.ambient_sound,
        interestTags: Array.isArray(r.interest_tags) ? r.interest_tags : [],
        personalityVector: parsePgVectorLiteral(r.personality_vector),
        personalityTraits: r.personality_traits ?? { ...DEFAULT_PERSONALITY_TRAITS },
        msfSc: r.msf_sc !== null ? Number(r.msf_sc) : undefined,
        socialJetlag: r.social_jetlag !== null ? Number(r.social_jetlag) : undefined,
        chronotypeGroup: r.chronotype_group ?? undefined,
        chronotypeConfidence: r.chronotype_confidence ?? 'NONE',
        geohash: r.geohash,
        isRadarActive: r.is_radar_active,
        isBanned: r.is_banned,
        createdAt:
          r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
      },
    }));
  }

  async onModuleDestroy(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
    }
  }

  private seedDemoData(): void {
    const seed = buildInMemoryDemoSeed();
    for (const user of seed.users) {
      this.users.set(user.id, user);
    }
    this.moodEntries.push(...seed.moodEntries);
    for (const conn of seed.connections) {
      this.connections.set(conn.id, conn);
    }
    this.messages.push(...seed.messages);
    for (const rep of seed.reports) {
      this.reports.set(rep.id, rep);
    }
  }
}
