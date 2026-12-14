import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  AmbientSoundId,
  BioRhythmCompass,
  ChronotypeConfidence,
  ChronotypeGroup,
  EphemeralReleaseResponse,
  MoodEntry,
  MoodTag,
  UserProfile,
  UserRole,
  calculateChronotypeProfile,
} from '@soulsync/shared';
import { DatabaseService } from '../../common/database/database.service';
import { toPgVectorLiteral } from '../../common/database/pg-vector.util';
import { RedisService } from '../../common/redis/redis.service';
import { AiMirrorService } from '../ai-mirror/ai-mirror.module';
import { AuthService } from '../auth/auth.module';
import {
  CreateMoodEntryDto,
  EPHEMERAL_EMPATHY_BY_MOOD,
  EphemeralReleaseDto,
  UpdateChronotypeDto,
  UpdateEnergyMapDto,
  buildBioRhythmCompass,
} from './sanctuary.helpers';

export {
  CreateMoodEntryDto,
  EphemeralReleaseDto,
  UpdateChronotypeDto,
  UpdateEnergyMapDto,
} from './sanctuary.helpers';

interface PgSanctuaryUserRow {
  id: string;
  username: string;
  display_name: string | null;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  aura_color: string;
  current_mood: MoodTag;
  ambient_sound: AmbientSoundId;
  interest_tags: string[] | null;
  is_radar_active: boolean;
  msf_sc: string | number | null;
  social_jetlag: string | number | null;
  chronotype_group: ChronotypeGroup | null;
  chronotype_confidence: ChronotypeConfidence | null;
  created_at: Date | string;
}

interface PgMoodEntryRow {
  id: string;
  user_id: string;
  content: string;
  voice_url: string | null;
  mood_tag: MoodTag;
  aura_snapshot: string;
  is_shared_to_circle: boolean;
  created_at: Date | string;
}

const PG_USER_COLS =
  'id, username, display_name, email, role, avatar_url, aura_color, current_mood, ambient_sound, interest_tags, is_radar_active, msf_sc, social_jetlag, chronotype_group, chronotype_confidence, created_at';

@Injectable()
export class SanctuaryService {
  constructor(
    private readonly db: DatabaseService,
    private readonly redis: RedisService,
    private readonly authService: AuthService,
    private readonly aiMirror: AiMirrorService,
  ) {}

  private mapPgProfile(r: PgSanctuaryUserRow): UserProfile {
    return {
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
      isRadarActive: r.is_radar_active,
      chronotypeGroup: r.chronotype_group ?? undefined,
      chronotypeConfidence: r.chronotype_confidence ?? 'NONE',
      createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    };
  }

  private mapPgEntry(r: PgMoodEntryRow): MoodEntry {
    return {
      id: r.id,
      userId: r.user_id,
      content: r.content,
      voiceUrl: r.voice_url ?? undefined,
      moodTag: r.mood_tag,
      auraSnapshot: r.aura_snapshot,
      isSharedToCircle: r.is_shared_to_circle,
      createdAt: r.created_at instanceof Date ? r.created_at.toISOString() : String(r.created_at),
    };
  }

  private async getPgUserOrThrow(userId: string): Promise<PgSanctuaryUserRow> {
    const res = await this.db.query<PgSanctuaryUserRow>(
      `SELECT ${PG_USER_COLS} FROM users WHERE id::text = $1 AND is_banned = FALSE LIMIT 1`,
      [userId],
    );
    if (!res.rows[0]) throw new NotFoundException('User not found');
    return res.rows[0];
  }

  async getSanctuaryState(userId: string) {
    if (this.db.isPostgresEnabled) {
      const userRow = await this.getPgUserOrThrow(userId);
      const entryRes = await this.db.query<PgMoodEntryRow>(
        `SELECT id, user_id, content, voice_url, mood_tag, aura_snapshot, is_shared_to_circle, created_at
         FROM mood_entries WHERE user_id::text = $1 ORDER BY created_at DESC LIMIT 50`,
        [userId],
      );
      const profile = this.mapPgProfile(userRow);
      const entries = entryRes.rows.map((r) => this.mapPgEntry(r));
      return {
        profile,
        entries,
        dynamicIdentityCard: {
          topMood: entries[0]?.moodTag ?? profile.currentMood,
          totalEntries: entries.length,
          activeTraits: profile.interestTags.slice(0, 5),
        },
      };
    }

    const user = this.db.users.get(userId);
    if (!user) throw new NotFoundException('User not found');
    const entries = this.db.moodEntries
      .filter((e) => e.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return {
      profile: this.authService.toPublicProfile(user),
      entries,
      dynamicIdentityCard: {
        topMood: entries[0]?.moodTag ?? user.currentMood,
        totalEntries: entries.length,
        activeTraits: user.interestTags.slice(0, 5),
      },
    };
  }

  async updateEnergyMap(userId: string, dto: UpdateEnergyMapDto) {
    if (this.db.isPostgresEnabled) {
      const current = await this.getPgUserOrThrow(userId);
      const auraColor = dto.auraColor ?? current.aura_color;
      const currentMood = dto.currentMood ?? current.current_mood;
      const ambientSound = dto.ambientSound ?? current.ambient_sound;
      const isRadarActive =
        typeof dto.isRadarActive === 'boolean' ? dto.isRadarActive : current.is_radar_active;
      const interestTags = dto.interestTags ?? (current.interest_tags ?? []);

      let updatedRow: PgSanctuaryUserRow;
      if (dto.interestTags || dto.currentMood) {
        const embedded = await this.aiMirror.generateInterestEmbedding(interestTags, currentMood);
        const res = await this.db.query<PgSanctuaryUserRow>(
          `UPDATE users
           SET aura_color = $1, current_mood = $2, ambient_sound = $3,
               interest_tags = $4::jsonb, is_radar_active = $5,
               personality_vector = $6::vector, embedding_updated_at = NOW(), updated_at = NOW()
           WHERE id = $7::uuid RETURNING ${PG_USER_COLS}`,
          [
            auraColor, currentMood, ambientSound, JSON.stringify(interestTags),
            isRadarActive, toPgVectorLiteral(embedded.vector), current.id,
          ],
        );
        updatedRow = res.rows[0];
      } else {
        const res = await this.db.query<PgSanctuaryUserRow>(
          `UPDATE users SET aura_color = $1, ambient_sound = $2, is_radar_active = $3, updated_at = NOW()
           WHERE id = $4::uuid RETURNING ${PG_USER_COLS}`,
          [auraColor, ambientSound, isRadarActive, current.id],
        );
        updatedRow = res.rows[0];
      }

      await this.redis.setUserPresence(updatedRow.id, auraColor, currentMood);
      return { profile: this.mapPgProfile(updatedRow), resonanceReady: true };
    }

    const user = this.db.users.get(userId);
    if (!user) throw new NotFoundException('User not found');
    if (dto.auraColor) user.auraColor = dto.auraColor;
    if (dto.currentMood) user.currentMood = dto.currentMood;
    if (dto.ambientSound) user.ambientSound = dto.ambientSound;
    if (typeof dto.isRadarActive === 'boolean') user.isRadarActive = dto.isRadarActive;
    if (dto.interestTags) {
      user.interestTags = dto.interestTags;
      const embedded = await this.aiMirror.generateInterestEmbedding(
        user.interestTags,
        user.currentMood,
      );
      user.personalityVector = embedded.vector;
    }
    await this.redis.setUserPresence(user.id, user.auraColor, user.currentMood);
    return { profile: this.authService.toPublicProfile(user), resonanceReady: true };
  }

  async updateChronotype(userId: string, dto: UpdateChronotypeDto) {
    let computed;
    try {
      computed = calculateChronotypeProfile(dto);
    } catch (err) {
      throw new BadRequestException((err as Error).message);
    }

    if (this.db.isPostgresEnabled) {
      const current = await this.getPgUserOrThrow(userId);
      const res = await this.db.query<PgSanctuaryUserRow>(
        `UPDATE users
         SET chronotype_profile = $1::jsonb, msf_sc = $2, social_jetlag = $3,
             chronotype_group = $4, chronotype_confidence = $5, updated_at = NOW()
         WHERE id = $6::uuid RETURNING ${PG_USER_COLS}`,
        [JSON.stringify(dto), computed.msfSc, computed.socialJetlag, computed.group, computed.confidence, current.id],
      );
      return {
        profile: this.mapPgProfile(res.rows[0]),
        chronotype: { group: computed.group, confidence: computed.confidence, socialJetlag: computed.socialJetlag },
      };
    }

    const user = this.db.users.get(userId);
    if (!user) throw new NotFoundException('User not found');
    user.chronotypeProfile = dto;
    user.msfSc = computed.msfSc;
    user.socialJetlag = computed.socialJetlag;
    user.chronotypeGroup = computed.group;
    user.chronotypeConfidence = computed.confidence;
    return {
      profile: this.authService.toPublicProfile(user),
      chronotype: { group: computed.group, confidence: computed.confidence, socialJetlag: computed.socialJetlag },
    };
  }

  async getBioRhythmCompass(userId: string): Promise<BioRhythmCompass> {
    let msfSc = 4.0;
    let socialJetlag = 0.5;
    let group: ChronotypeGroup = 'INTERMEDIATE';
    let confidence: ChronotypeConfidence = 'NONE';

    if (this.db.isPostgresEnabled) {
      const row = await this.getPgUserOrThrow(userId);
      if (row.msf_sc !== null) msfSc = Number(row.msf_sc);
      if (row.social_jetlag !== null) socialJetlag = Number(row.social_jetlag);
      if (row.chronotype_group) group = row.chronotype_group;
      if (row.chronotype_confidence) confidence = row.chronotype_confidence;
    } else {
      const user = this.db.users.get(userId);
      if (!user) throw new NotFoundException('User not found');
      if (typeof user.msfSc === 'number') msfSc = user.msfSc;
      if (typeof user.socialJetlag === 'number') socialJetlag = user.socialJetlag;
      if (user.chronotypeGroup) group = user.chronotypeGroup;
      if (user.chronotypeConfidence) confidence = user.chronotypeConfidence;
    }

    return buildBioRhythmCompass({ msfSc, socialJetlag, group, confidence });
  }

  async createMoodEntry(userId: string, dto: CreateMoodEntryDto): Promise<MoodEntry> {
    if (this.db.isPostgresEnabled) {
      const user = await this.getPgUserOrThrow(userId);
      const res = await this.db.query<PgMoodEntryRow>(
        `INSERT INTO mood_entries (user_id, content, voice_url, mood_tag, aura_snapshot, is_shared_to_circle)
         VALUES ($1::uuid, $2, $3, $4, $5, $6)
         RETURNING id, user_id, content, voice_url, mood_tag, aura_snapshot, is_shared_to_circle, created_at`,
        [user.id, dto.content.trim(), dto.voiceUrl ?? null, dto.moodTag, user.aura_color, Boolean(dto.isSharedToCircle)],
      );
      await this.db.query(
        `DELETE FROM ai_reflections WHERE user_id = $1::uuid AND week_start >= CURRENT_DATE - INTERVAL '7 days'`,
        [user.id],
      );
      return this.mapPgEntry(res.rows[0]);
    }

    const user = this.db.users.get(userId);
    if (!user) throw new NotFoundException('User not found');
    const entry: MoodEntry = {
      id: `entry-${Date.now()}`,
      userId,
      content: dto.content.trim(),
      voiceUrl: dto.voiceUrl,
      moodTag: dto.moodTag,
      auraSnapshot: user.auraColor,
      isSharedToCircle: Boolean(dto.isSharedToCircle),
      createdAt: new Date().toISOString(),
    };
    this.db.moodEntries.unshift(entry);
    this.db.aiReflections.delete(userId);
    return entry;
  }

  /**
   * Nghi thức "Thả trôi 60 giây": Phản hồi đồng cảm tức thời và TUYỆT ĐỐI KHÔNG lưu nội dung vào DB/log.
   */
  async ephemeralRelease(userId: string, dto: EphemeralReleaseDto): Promise<EphemeralReleaseResponse> {
    if (this.db.isPostgresEnabled) {
      await this.getPgUserOrThrow(userId);
    } else if (!this.db.users.has(userId)) {
      throw new NotFoundException('User not found');
    }

    const preset = EPHEMERAL_EMPATHY_BY_MOOD[dto.moodTag];
    return {
      released: true,
      persisted: false,
      moodTag: dto.moodTag,
      empathyMessage: preset.message,
      breathingTip: preset.tip,
      releasedAt: new Date().toISOString(),
    };
  }
}
