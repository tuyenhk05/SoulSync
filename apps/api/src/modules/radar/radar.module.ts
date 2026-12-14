import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { IsIn, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import {
  ConnectionRecord,
  MAX_INNER_CIRCLE_SIZE,
  RADAR_GOOD_RESONANCE_THRESHOLD,
  RADAR_MAX_RADIUS_KM,
  RADAR_MIN_RADIUS_KM,
  RadarCandidate,
  calculateResonanceScore,
  getGeohashNineCellPrefixes,
  getPrecisionForRadiusKm,
} from '@soulsync/shared';
import { DatabaseService } from '../../common/database/database.service';
import { AuthModule, AuthService } from '../auth/auth.module';
import { AiMirrorModule, AiMirrorService } from '../ai-mirror/ai-mirror.module';

class ScanRadarQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(RADAR_MIN_RADIUS_KM)
  @Max(RADAR_MAX_RADIUS_KM)
  radiusKm?: number;
}

class RequestConnectionDto {
  @IsString()
  targetUserId!: string;

  @IsIn(['INNER_CIRCLE', 'SOUL_MATCH'])
  connectionType!: 'INNER_CIRCLE' | 'SOUL_MATCH';
}

@Injectable()
export class RadarService {
  constructor(
    private readonly db: DatabaseService,
    private readonly aiMirror: AiMirrorService,
  ) {}

  /**
   * Quét Vibe Radar ẩn danh trong bán kính 1-10km:
   * 1. Lọc theo 9 ô Geohash lân cận (khắc phục lỗi ranh giới ô)
   * 2. Tính Cosine Similarity trên vector sở thích 384 chiều (> 75%)
   * 3. Ẩn danh hoàn toàn danh tính & vị trí cho tới khi cả 2 đồng ý kết nối
   */
  scanNearbyCandidates(userId: string, radiusKm = 5): RadarCandidate[] {
    const me = this.db.users.get(userId);
    if (!me) throw new NotFoundException('User not found');

    const clampedRadius = Math.max(RADAR_MIN_RADIUS_KM, Math.min(RADAR_MAX_RADIUS_KM, radiusKm));
    const precision = getPrecisionForRadiusKm(clampedRadius);
    const allowedPrefixes = new Set(getGeohashNineCellPrefixes(me.geohash, clampedRadius));

    const results: RadarCandidate[] = [];

    for (const candidate of this.db.users.values()) {
      if (
        candidate.id === userId ||
        candidate.isBanned ||
        !candidate.isRadarActive ||
        candidate.role === 'ADMIN'
      ) {
        continue;
      }

      const candidatePrefix = candidate.geohash.slice(0, precision);
      if (!allowedPrefixes.has(candidatePrefix)) {
        continue;
      }

      const existingConn = this.findConnectionBetween(userId, candidate.id);
      if (existingConn?.status === 'BLOCKED') {
        continue;
      }

      const sharedInterests = candidate.interestTags.filter((tag) => me.interestTags.includes(tag));
      const evaluation = calculateResonanceScore({
        msfScA: me.msfSc,
        msfScB: candidate.msfSc,
        vectorA: me.personalityVector,
        vectorB: candidate.personalityVector,
        traitsA: me.personalityTraits,
        traitsB: candidate.personalityTraits,
        moodA: me.currentMood,
        moodB: candidate.currentMood,
        sharedInterests,
      });

      const isInnerCircle =
        existingConn?.connectionType === 'INNER_CIRCLE' && existingConn?.status === 'ACCEPTED';

      // Quy định nghiêm ngặt v2.0: ẩn người lạ < 70% khỏi Vibe Radar; chỉ hiện nếu đã là Inner Circle
      if (!isInnerCircle && evaluation.score < RADAR_GOOD_RESONANCE_THRESHOLD) {
        continue;
      }

      const isUnlocked = existingConn?.status === 'ACCEPTED';

      results.push({
        candidateId: candidate.id,
        anonymousAlias: isUnlocked
          ? candidate.displayName
          : `Hào quang #${candidate.id.replace('user-', '').toUpperCase()}`,
        auraColor: candidate.auraColor,
        currentMood: candidate.currentMood,
        similarityScore: Math.round(evaluation.score),
        tier: evaluation.tier,
        explainableReason: evaluation.explainableReason,
        sharedInterests,
        approximateDistanceLabel: `< ${clampedRadius} km`,
        connectionStatus: existingConn?.status ?? 'NONE',
        connectionId: existingConn?.id,
        aiIcebreaker: isUnlocked ? existingConn?.aiIcebreaker : undefined,
      });
    }

    return results.sort((a, b) => b.similarityScore - a.similarityScore);
  }

  getInnerCircle(userId: string) {
    const members: ConnectionRecord[] = [];
    for (const conn of this.db.connections.values()) {
      if (conn.connectionType !== 'INNER_CIRCLE' || conn.status !== 'ACCEPTED') continue;
      if (conn.requesterId !== userId && conn.addresseeId !== userId) continue;

      const peerId = conn.requesterId === userId ? conn.addresseeId : conn.requesterId;
      const peer = this.db.users.get(peerId);
      members.push({
        ...conn,
        peerDisplayName: peer?.displayName ?? 'Bạn thân',
        peerAuraColor: peer?.auraColor ?? '#6366F1',
        peerMood: peer?.currentMood ?? 'chill',
      });
    }

    return {
      count: members.length,
      maxMembers: MAX_INNER_CIRCLE_SIZE,
      members,
    };
  }

  getAllConnections(userId: string): ConnectionRecord[] {
    const list: ConnectionRecord[] = [];
    for (const conn of this.db.connections.values()) {
      if (conn.requesterId !== userId && conn.addresseeId !== userId) continue;
      const peerId = conn.requesterId === userId ? conn.addresseeId : conn.requesterId;
      const peer = this.db.users.get(peerId);
      list.push({
        ...conn,
        peerDisplayName:
          conn.status === 'ACCEPTED'
            ? peer?.displayName ?? 'SoulSync User'
            : `Hào quang #${peerId.replace('user-', '').toUpperCase()}`,
        peerAuraColor: peer?.auraColor ?? '#6366F1',
        peerMood: peer?.currentMood ?? 'chill',
      });
    }
    return list;
  }

  async sendConnectionRequest(
    requesterId: string,
    targetUserId: string,
    connectionType: 'INNER_CIRCLE' | 'SOUL_MATCH',
  ): Promise<ConnectionRecord> {
    if (requesterId === targetUserId) {
      throw new BadRequestException('Không thể tự kết nối với chính mình');
    }

    const requester = this.db.users.get(requesterId);
    const addressee = this.db.users.get(targetUserId);
    if (!requester || !addressee) {
      throw new NotFoundException('Không tìm thấy người dùng');
    }

    if (connectionType === 'INNER_CIRCLE') {
      this.assertInnerCircleCapacity(requesterId);
      this.assertInnerCircleCapacity(targetUserId);
    }

    const existing = this.findConnectionBetween(requesterId, targetUserId);
    if (existing) {
      return existing;
    }

    const evaluation = calculateResonanceScore({
      msfScA: requester.msfSc,
      msfScB: addressee.msfSc,
      vectorA: requester.personalityVector,
      vectorB: addressee.personalityVector,
      traitsA: requester.personalityTraits,
      traitsB: addressee.personalityTraits,
      moodA: requester.currentMood,
      moodB: addressee.currentMood,
      sharedInterests: requester.interestTags.filter((t) => addressee.interestTags.includes(t)),
    });

    const record: ConnectionRecord = {
      id: `conn-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      requesterId,
      addresseeId: targetUserId,
      connectionType,
      status: 'PENDING',
      resonanceScore: evaluation.score,
      resonanceBreakdown: evaluation.breakdown,
      createdAt: new Date().toISOString(),
    };

    this.db.connections.set(record.id, record);
    return record;
  }

  /**
   * Chấp nhận kết nối (Mutual Consent):
   * - Kiểm tra giới hạn <= 15 thành viên nếu là INNER_CIRCLE
   * - Mở khóa hồ sơ & tự động tạo AI Ice-breaker từ sở thích chung
   */
  async acceptConnection(connectionId: string): Promise<ConnectionRecord> {
    const conn = this.db.connections.get(connectionId);
    if (!conn) throw new NotFoundException('Không tìm thấy yêu cầu kết nối');

    if (conn.connectionType === 'INNER_CIRCLE' && conn.status !== 'ACCEPTED') {
      this.assertInnerCircleCapacity(conn.requesterId);
      this.assertInnerCircleCapacity(conn.addresseeId);
    }

    const userA = this.db.users.get(conn.requesterId);
    const userB = this.db.users.get(conn.addresseeId);
    const sharedInterests =
      userA && userB
        ? userA.interestTags.filter((tag) => userB.interestTags.includes(tag))
        : [];

    conn.status = 'ACCEPTED';
    if (!conn.aiIcebreaker) {
      conn.aiIcebreaker = await this.aiMirror.generateIcebreaker(
        sharedInterests,
        userA?.currentMood ?? 'chill',
      );
    }
    this.db.connections.set(conn.id, conn);
    return conn;
  }

  private assertInnerCircleCapacity(userId: string): void {
    const { count } = this.getInnerCircle(userId);
    if (count >= MAX_INNER_CIRCLE_SIZE) {
      throw new BadRequestException(
        `Vòng tròn Thân thiết đã đạt giới hạn tối đa ${MAX_INNER_CIRCLE_SIZE} người.`,
      );
    }
  }

  private findConnectionBetween(userA: string, userB: string): ConnectionRecord | undefined {
    for (const conn of this.db.connections.values()) {
      const forward = conn.requesterId === userA && conn.addresseeId === userB;
      const backward = conn.requesterId === userB && conn.addresseeId === userA;
      if (forward || backward) return conn;
    }
    return undefined;
  }
}

@Controller('radar')
export class RadarController {
  constructor(
    private readonly radarService: RadarService,
    private readonly authService: AuthService,
  ) {}

  @Get('scan')
  scan(@Query() query: ScanRadarQueryDto, @Headers('x-user-id') userId?: string) {
    return {
      radiusKm: query.radiusKm ?? 5,
      thresholdPercent: RADAR_GOOD_RESONANCE_THRESHOLD,
      candidates: this.radarService.scanNearbyCandidates(
        this.authService.resolveUserId(userId),
        query.radiusKm ?? 5,
      ),
    };
  }

  @Get('inner-circle')
  getInnerCircle(@Headers('x-user-id') userId?: string) {
    return this.radarService.getInnerCircle(this.authService.resolveUserId(userId));
  }

  @Get('connections')
  getConnections(@Headers('x-user-id') userId?: string) {
    return this.radarService.getAllConnections(this.authService.resolveUserId(userId));
  }

  @Post('connect')
  connect(@Body() dto: RequestConnectionDto, @Headers('x-user-id') userId?: string) {
    return this.radarService.sendConnectionRequest(
      this.authService.resolveUserId(userId),
      dto.targetUserId,
      dto.connectionType,
    );
  }

  @Post('connections/:id/accept')
  accept(@Param('id') id: string) {
    return this.radarService.acceptConnection(id);
  }
}

@Module({
  imports: [AuthModule, AiMirrorModule],
  controllers: [RadarController],
  providers: [RadarService],
  exports: [RadarService],
})
export class RadarModule {}
