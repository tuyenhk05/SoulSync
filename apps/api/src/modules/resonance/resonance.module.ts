import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Body, Controller, Get, Headers, Injectable, Module, Post } from '@nestjs/common';
import { IsString } from 'class-validator';
import { Server, Socket } from 'socket.io';
import { MoodTag, ResonancePeer, SOCKET_EVENTS } from '@soulsync/shared';
import { DatabaseService } from '../../common/database/database.service';
import { RedisService } from '../../common/redis/redis.service';
import { AuthModule, AuthService } from '../auth/auth.module';

class SendPulseDto {
  @IsString()
  targetUserId!: string;

  @IsString()
  auraColor!: string;
}

@Injectable()
export class ResonanceService {
  constructor(
    private readonly db: DatabaseService,
    private readonly redis: RedisService,
  ) {}

  async syncMoodAndFindPeers(userId: string): Promise<{
    currentMood: MoodTag;
    auraColor: string;
    resonatingPeers: ResonancePeer[];
  }> {
    const me = this.db.users.get(userId);
    if (!me) {
      return { currentMood: 'chill', auraColor: '#6366F1', resonatingPeers: [] };
    }

    await this.redis.setUserPresence(me.id, me.auraColor, me.currentMood);

    const innerCircleIds = new Set<string>();
    for (const conn of this.db.connections.values()) {
      if (conn.connectionType === 'INNER_CIRCLE' && conn.status === 'ACCEPTED') {
        if (conn.requesterId === userId) innerCircleIds.add(conn.addresseeId);
        if (conn.addresseeId === userId) innerCircleIds.add(conn.requesterId);
      }
    }

    const peers: ResonancePeer[] = [];
    for (const other of this.db.users.values()) {
      if (other.id === userId || other.isBanned || other.role === 'ADMIN') continue;
      if (other.currentMood !== me.currentMood) continue;

      const isInner = innerCircleIds.has(other.id);
      peers.push({
        userId: other.id,
        displayLabel: isInner ? other.displayName : `Tần số ẩn danh #${other.id.slice(-3).toUpperCase()}`,
        auraColor: other.auraColor,
        currentMood: other.currentMood,
        isInnerCircle: isInner,
        resonatingSince: new Date().toISOString(),
      });
    }

    return {
      currentMood: me.currentMood,
      auraColor: me.auraColor,
      resonatingPeers: peers,
    };
  }
}

@WebSocketGateway({
  namespace: '/resonance',
  cors: {
    origin: process.env.WEB_ORIGIN || '*',
  },
})
export class ResonanceGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly resonanceService: ResonanceService,
    private readonly redis: RedisService,
  ) {}

  handleConnection(client: Socket): void {
    const userId = String(client.handshake.query.userId || 'user-me');
    void client.join(`user:${userId}`);
  }

  @SubscribeMessage(SOCKET_EVENTS.PRESENCE_UPDATE)
  async handlePresenceUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { userId: string; mood: MoodTag; auraColor: string },
  ) {
    const userId = payload.userId || 'user-me';
    await this.redis.setUserPresence(userId, payload.auraColor, payload.mood);
    void client.join(`mood:${payload.mood}`);

    const snapshot = await this.resonanceService.syncMoodAndFindPeers(userId);
    this.server.to(`mood:${payload.mood}`).emit(SOCKET_EVENTS.RESONANCE_MATCHED, {
      userId,
      mood: payload.mood,
      auraColor: payload.auraColor,
      peerCount: snapshot.resonatingPeers.length,
    });
    return snapshot;
  }

  @SubscribeMessage(SOCKET_EVENTS.SILENT_PULSE_SEND)
  handleSilentPulse(
    @MessageBody() payload: { fromUserId: string; targetUserId: string; auraColor: string },
  ) {
    const event = {
      fromUserId: payload.fromUserId,
      auraColor: payload.auraColor,
      sentAt: new Date().toISOString(),
    };
    this.server.to(`user:${payload.targetUserId}`).emit(SOCKET_EVENTS.SILENT_PULSE_RECEIVED, event);
    return { delivered: true, ...event };
  }
}

@Controller('resonance')
export class ResonanceController {
  constructor(
    private readonly resonanceService: ResonanceService,
    private readonly resonanceGateway: ResonanceGateway,
    private readonly authService: AuthService,
  ) {}

  @Get('peers')
  getPeers(@Headers('x-user-id') userId?: string) {
    return this.resonanceService.syncMoodAndFindPeers(this.authService.resolveUserId(userId));
  }

  @Post('pulse')
  sendPulse(@Body() dto: SendPulseDto, @Headers('x-user-id') userId?: string) {
    const fromUserId = this.authService.resolveUserId(userId);
    if (this.resonanceGateway.server) {
      this.resonanceGateway.handleSilentPulse({
        fromUserId,
        targetUserId: dto.targetUserId,
        auraColor: dto.auraColor,
      });
    }
    return {
      delivered: true,
      fromUserId,
      targetUserId: dto.targetUserId,
      auraColor: dto.auraColor,
      sentAt: new Date().toISOString(),
    };
  }
}

@Module({
  imports: [AuthModule],
  controllers: [ResonanceController],
  providers: [ResonanceService, ResonanceGateway],
  exports: [ResonanceService, ResonanceGateway],
})
export class ResonanceModule {}
