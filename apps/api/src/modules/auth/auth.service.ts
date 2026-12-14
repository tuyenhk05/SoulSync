import { createHmac, timingSafeEqual } from 'node:crypto';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import {
  AmbientSoundId,
  ChronotypeConfidence,
  ChronotypeGroup,
  DEFAULT_PERSONALITY_TRAITS,
  MoodTag,
  UserProfile,
  UserRole,
  buildDeterministicInterestVector,
  encodeGeohash,
} from '@soulsync/shared';
import { DatabaseService, StoredUser } from '../../common/database/database.service';
import { toPgVectorLiteral } from '../../common/database/pg-vector.util';
import { hashPassword, verifyPassword } from './password.util';

export class LoginDto {
  @IsEmail()
  @MaxLength(120)
  email!: string;

  @IsString()
  @MinLength(4)
  @MaxLength(128)
  password!: string;
}

export class RegisterDto extends LoginDto {
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  username!: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  displayName?: string;
}

export interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

export interface AuthenticatedRequest {
  headers: Record<string, string | undefined>;
  user?: AuthenticatedUser;
}

export interface JwtPayload {
  sub: string;
  role: UserRole;
  exp: number;
}

interface PgUserAuthRow {
  id: string;
  username: string;
  display_name: string | null;
  email: string;
  password_hash?: string | null;
  role: UserRole;
  avatar_url: string | null;
  aura_color: string;
  current_mood: MoodTag;
  ambient_sound: AmbientSoundId;
  interest_tags: string[] | null;
  chronotype_group: ChronotypeGroup | null;
  chronotype_confidence: ChronotypeConfidence | null;
  is_radar_active: boolean;
  is_banned?: boolean;
  created_at: Date | string;
}

const PG_PUBLIC_COLUMNS =
  'id, username, display_name, email, role, avatar_url, aura_color, current_mood, ambient_sound, interest_tags, chronotype_group, chronotype_confidence, is_radar_active, created_at';

// Hash giả lập cân bằng thời gian phản hồi khi email không tồn tại (chống user enumeration)
const DUMMY_PASSWORD_HASH = hashPassword('soulsync-dummy-anti-enumeration-secret');

@Injectable()
export class AuthService {
  private readonly jwtSecret: string;

  constructor(private readonly db: DatabaseService) {
    const secret = process.env.JWT_SECRET;
    if (process.env.NODE_ENV === 'production' && !secret) {
      throw new Error('JWT_SECRET must be set in production');
    }
    this.jwtSecret = secret || 'soulsync-local-dev-secret-change-in-prod';
  }

  signToken(userId: string, role: UserRole): string {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload: JwtPayload = {
      sub: userId,
      role,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
    };
    const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const sig = createHmac('sha256', this.jwtSecret)
      .update(`${header}.${body}`)
      .digest('base64url');
    return `${header}.${body}.${sig}`;
  }

  verifyToken(token: string): JwtPayload | null {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const expected = createHmac('sha256', this.jwtSecret)
      .update(`${header}.${body}`)
      .digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    try {
      const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as JwtPayload;
      const valid =
        payload &&
        typeof payload.sub === 'string' &&
        payload.sub.length > 0 &&
        typeof payload.exp === 'number' &&
        payload.exp >= Math.floor(Date.now() / 1000);
      return valid ? payload : null;
    } catch {
      return null;
    }
  }

  toPublicProfile(user: StoredUser): UserProfile {
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      auraColor: user.auraColor,
      currentMood: user.currentMood,
      ambientSound: user.ambientSound,
      interestTags: user.interestTags,
      isRadarActive: user.isRadarActive,
      chronotypeGroup: user.chronotypeGroup,
      chronotypeConfidence: user.chronotypeConfidence,
      createdAt: user.createdAt,
    };
  }

  private mapPgRowToPublicProfile(row: PgUserAuthRow): UserProfile {
    return {
      id: row.id,
      username: row.username,
      displayName: row.display_name || row.username,
      email: row.email,
      role: row.role,
      avatarUrl: row.avatar_url ?? undefined,
      auraColor: row.aura_color,
      currentMood: row.current_mood,
      ambientSound: row.ambient_sound,
      interestTags: Array.isArray(row.interest_tags) ? row.interest_tags : [],
      isRadarActive: row.is_radar_active,
      chronotypeGroup: row.chronotype_group ?? undefined,
      chronotypeConfidence: row.chronotype_confidence ?? 'NONE',
      createdAt:
        row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    };
  }

  /**
   * Tương thích ngược đồng bộ cho các controller cũ trước khi chuyển hẳn sang @UseGuards(AuthGuard).
   */
  resolveUserId(headerUserId?: string, authHeader?: string): string {
    if (authHeader?.startsWith('Bearer ')) {
      const payload = this.verifyToken(authHeader.slice(7).trim());
      if (!payload) {
        throw new UnauthorizedException('JWT không hợp lệ hoặc đã hết hạn');
      }
      if (!this.db.isPostgresEnabled) {
        const memUser = this.db.users.get(payload.sub);
        if (!memUser || memUser.isBanned) {
          throw new UnauthorizedException('Tài khoản không tồn tại hoặc đã bị khóa');
        }
      }
      return payload.sub;
    }

    if (process.env.NODE_ENV === 'production') {
      throw new UnauthorizedException('Thiếu Bearer token xác thực');
    }

    if (headerUserId && (this.db.isPostgresEnabled || this.db.users.has(headerUserId))) {
      return headerUserId;
    }
    return 'user-me';
  }

  /**
   * Nguồn xác thực duy nhất (Single Source of Truth) cho AuthGuard & AdminGuard:
   * Xác thực Bearer JWT (hoặc x-user-id ở dev), đối chiếu role & is_banned từ DB/Store và gắn req.user.
   */
  async authenticateRequest(req: AuthenticatedRequest): Promise<AuthenticatedUser> {
    const authHeader = req.headers['authorization'] ?? req.headers['Authorization'];
    const headerUserId = req.headers['x-user-id'];

    let candidateId: string | undefined;
    if (authHeader?.startsWith('Bearer ')) {
      const payload = this.verifyToken(authHeader.slice(7).trim());
      if (!payload) {
        throw new UnauthorizedException('JWT không hợp lệ hoặc đã hết hạn');
      }
      candidateId = payload.sub;
    } else if (process.env.NODE_ENV !== 'production' && headerUserId) {
      candidateId = headerUserId;
    } else {
      throw new UnauthorizedException('Thiếu Bearer token xác thực');
    }

    const actor = await this.findActiveActorById(candidateId);
    if (!actor) {
      throw new UnauthorizedException('Tài khoản không tồn tại hoặc đã bị khóa');
    }

    req.user = actor;
    return actor;
  }

  private async findActiveActorById(userId: string): Promise<AuthenticatedUser | null> {
    if (this.db.isPostgresEnabled) {
      const res = await this.db.query<{ id: string; role: UserRole; is_banned: boolean }>(
        `SELECT id, role, is_banned FROM users WHERE id::text = $1 LIMIT 1`,
        [userId],
      );
      const row = res.rows[0];
      return row && !row.is_banned ? { id: row.id, role: row.role } : null;
    }

    const user = this.db.users.get(userId);
    return user && !user.isBanned ? { id: user.id, role: user.role } : null;
  }

  async getProfile(userId: string): Promise<UserProfile | undefined> {
    if (this.db.isPostgresEnabled) {
      const res = await this.db.query<PgUserAuthRow>(
        `SELECT ${PG_PUBLIC_COLUMNS} FROM users WHERE id::text = $1 AND is_banned = FALSE LIMIT 1`,
        [userId],
      );
      return res.rows[0] ? this.mapPgRowToPublicProfile(res.rows[0]) : undefined;
    }

    const user = this.db.users.get(userId);
    return user && !user.isBanned ? this.toPublicProfile(user) : undefined;
  }

  async register(dto: RegisterDto): Promise<{ user: UserProfile; accessToken: string }> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const normalizedUsername = dto.username.trim();
    const displayName = dto.displayName?.trim() || normalizedUsername;
    const passwordHash = hashPassword(dto.password);
    const interestTags = ['lofi', 'journaling'];
    const currentMood: MoodTag = 'chill';
    const personalityVector = buildDeterministicInterestVector(interestTags, currentMood);
    const personalityTraits = { ...DEFAULT_PERSONALITY_TRAITS };
    const geohash = encodeGeohash(10.7769, 106.7009, 7);

    if (this.db.isPostgresEnabled) {
      const duplicate = await this.db.query<{ id: string }>(
        `SELECT id FROM users WHERE LOWER(email) = $1 OR LOWER(username) = LOWER($2) LIMIT 1`,
        [normalizedEmail, normalizedUsername],
      );
      if ((duplicate.rowCount ?? 0) > 0) {
        throw new ConflictException('Email hoặc tên người dùng đã được sử dụng');
      }

      try {
        const inserted = await this.db.query<PgUserAuthRow>(
          `INSERT INTO users (
             username, display_name, email, password_hash, role,
             aura_color, current_mood, ambient_sound, interest_tags,
             personality_vector, personality_traits, chronotype_confidence,
             geohash, is_radar_active, is_banned
           ) VALUES ($1, $2, $3, $4, 'USER', '#6366F1', $5, 'rain', $6::jsonb, $7::vector, $8::jsonb, 'NONE', $9, TRUE, FALSE)
           RETURNING ${PG_PUBLIC_COLUMNS}`,
          [
            normalizedUsername, displayName, normalizedEmail, passwordHash,
            currentMood, JSON.stringify(interestTags), toPgVectorLiteral(personalityVector),
            JSON.stringify(personalityTraits), geohash,
          ],
        );
        const user = this.mapPgRowToPublicProfile(inserted.rows[0]);
        return { user, accessToken: this.signToken(user.id, user.role) };
      } catch (err) {
        if ((err as { code?: string })?.code === '23505') {
          throw new ConflictException('Email hoặc tên người dùng đã được sử dụng');
        }
        throw err;
      }
    }

    const existsInMemory = Array.from(this.db.users.values()).some(
      (u) =>
        u.email.toLowerCase() === normalizedEmail ||
        u.username.toLowerCase() === normalizedUsername.toLowerCase(),
    );
    if (existsInMemory) {
      throw new ConflictException('Email hoặc tên người dùng đã được sử dụng');
    }

    const id = `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newUser: StoredUser = {
      id,
      username: normalizedUsername,
      displayName,
      email: normalizedEmail,
      passwordHash,
      role: 'USER',
      auraColor: '#6366F1',
      currentMood,
      ambientSound: 'rain',
      interestTags,
      personalityVector,
      personalityTraits,
      chronotypeConfidence: 'NONE',
      geohash,
      isRadarActive: true,
      isBanned: false,
      createdAt: new Date().toISOString(),
    };
    this.db.users.set(id, newUser);
    return { user: this.toPublicProfile(newUser), accessToken: this.signToken(id, newUser.role) };
  }

  async login(dto: LoginDto): Promise<{ user: UserProfile; accessToken: string }> {
    const normalizedEmail = dto.email.trim().toLowerCase();

    if (this.db.isPostgresEnabled) {
      const res = await this.db.query<PgUserAuthRow>(
        `SELECT ${PG_PUBLIC_COLUMNS}, password_hash, is_banned
         FROM users WHERE LOWER(email) = $1 LIMIT 1`,
        [normalizedEmail],
      );
      const row = res.rows[0];
      if (!row || !verifyPassword(dto.password, row.password_hash)) {
        if (!row) verifyPassword(dto.password, DUMMY_PASSWORD_HASH);
        throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
      }
      if (row.is_banned) throw new UnauthorizedException('Tài khoản đã bị khóa');
      const user = this.mapPgRowToPublicProfile(row);
      return { user, accessToken: this.signToken(user.id, user.role) };
    }

    const found = Array.from(this.db.users.values()).find(
      (u) => u.email.toLowerCase() === normalizedEmail,
    );
    if (!found || !verifyPassword(dto.password, found.passwordHash)) {
      if (!found) verifyPassword(dto.password, DUMMY_PASSWORD_HASH);
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác');
    }
    if (found.isBanned) throw new UnauthorizedException('Tài khoản đã bị khóa');
    return { user: this.toPublicProfile(found), accessToken: this.signToken(found.id, found.role) };
  }
}
