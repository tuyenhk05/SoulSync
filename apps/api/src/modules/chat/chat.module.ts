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
} from '@nestjs/common';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { ChatMessage, MessageType } from '@soulsync/shared';
import { DatabaseService } from '../../common/database/database.service';
import { AuthModule, AuthService } from '../auth/auth.module';

class SendMessageDto {
  @IsIn(['TEXT', 'SILENT_PULSE', 'VOICE'])
  messageType!: MessageType;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  content?: string;

  @IsOptional()
  @IsString()
  audioUrl?: string;

  @IsOptional()
  @IsString()
  pulseColor?: string;
}

@Injectable()
export class ChatService {
  constructor(private readonly db: DatabaseService) {}

  getMessages(connectionId: string): ChatMessage[] {
    const conn = this.db.connections.get(connectionId);
    if (!conn) throw new NotFoundException('Không tìm thấy cuộc trò chuyện');
    if (conn.status !== 'ACCEPTED') {
      throw new BadRequestException('Cuộc trò chuyện chỉ mở khóa khi cả hai đã đồng ý kết nối');
    }

    return this.db.messages
      .filter((m) => m.connectionId === connectionId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  sendMessage(connectionId: string, senderId: string, dto: SendMessageDto): ChatMessage {
    const conn = this.db.connections.get(connectionId);
    if (!conn) throw new NotFoundException('Không tìm thấy kết nối');
    if (conn.status !== 'ACCEPTED') {
      throw new BadRequestException('Không thể gửi tin nhắn khi kết nối chưa được chấp nhận');
    }

    const message: ChatMessage = {
      id: `msg-${Date.now()}`,
      connectionId,
      senderId,
      messageType: dto.messageType,
      content:
        dto.messageType === 'SILENT_PULSE'
          ? dto.content || 'Đã gửi một Tín hiệu chạm (Silent Pulse)'
          : dto.content,
      audioUrl: dto.audioUrl,
      pulseColor: dto.pulseColor,
      isRead: false,
      createdAt: new Date().toISOString(),
    };

    this.db.messages.push(message);
    return message;
  }
}

@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly authService: AuthService,
  ) {}

  @Get(':connectionId/messages')
  list(@Param('connectionId') connectionId: string) {
    return this.chatService.getMessages(connectionId);
  }

  @Post(':connectionId/messages')
  send(
    @Param('connectionId') connectionId: string,
    @Body() dto: SendMessageDto,
    @Headers('x-user-id') userId?: string,
  ) {
    return this.chatService.sendMessage(
      connectionId,
      this.authService.resolveUserId(userId),
      dto,
    );
  }
}

@Module({
  imports: [AuthModule],
  controllers: [ChatController],
  providers: [ChatService],
  exports: [ChatService],
})
export class ChatModule {}
