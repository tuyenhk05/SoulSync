import {
  Body,
  Controller,
  Get,
  Headers,
  Injectable,
  Module,
  NotFoundException,
  Patch,
  Post,
} from '@nestjs/common';
import { IsArray, IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';
import { AmbientSoundId, MoodEntry, MoodTag } from '@soulsync/shared';
import { DatabaseService } from '../../common/database/database.service';
import { RedisService } from '../../common/redis/redis.service';
import { AuthModule, AuthService } from '../auth/auth.module';
import { AiMirrorModule, AiMirrorService } from '../ai-mirror/ai-mirror.module';

class UpdateEnergyMapDto {
  @IsOptional()
  @IsString()
  auraColor?: string;

  @IsOptional()
  @IsString()
  currentMood?: MoodTag;

  @IsOptional()
  @IsString()
  ambientSound?: AmbientSoundId;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  interestTags?: string[];

  @IsOptional()
  @IsBoolean()
  isRadarActive?: boolean;
}

class CreateMoodEntryDto {
  @IsString()
  @MaxLength(600)
  content!: string;

  @IsString()
  moodTag!: MoodTag;

  @IsOptional()
  @IsString()
  voiceUrl?: string;

  @IsOptional()
  @IsBoolean()
  isSharedToCircle?: boolean;
}

@Injectable()
export class SanctuaryService {
  constructor(
    private readonly db: DatabaseService,
    private readonly redis: RedisService,
    private readonly authService: AuthService,
    private readonly aiMirror: AiMirrorService,
  ) {}

  getSanctuaryState(userId: string) {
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

    return {
      profile: this.authService.toPublicProfile(user),
      resonanceReady: true,
    };
  }

  createMoodEntry(userId: string, dto: CreateMoodEntryDto): MoodEntry {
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
    // Xóa cache tổng hợp tuần để AI phản ánh ghi chép mới nhất
    this.db.aiReflections.delete(userId);
    return entry;
  }
}

@Controller('sanctuary')
export class SanctuaryController {
  constructor(
    private readonly sanctuaryService: SanctuaryService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  getState(@Headers('x-user-id') userId?: string) {
    return this.sanctuaryService.getSanctuaryState(this.authService.resolveUserId(userId));
  }

  @Patch('energy-map')
  updateEnergyMap(@Body() dto: UpdateEnergyMapDto, @Headers('x-user-id') userId?: string) {
    return this.sanctuaryService.updateEnergyMap(this.authService.resolveUserId(userId), dto);
  }

  @Post('entries')
  createEntry(@Body() dto: CreateMoodEntryDto, @Headers('x-user-id') userId?: string) {
    return this.sanctuaryService.createMoodEntry(this.authService.resolveUserId(userId), dto);
  }
}

@Module({
  imports: [AuthModule, AiMirrorModule],
  controllers: [SanctuaryController],
  providers: [SanctuaryService],
  exports: [SanctuaryService],
})
export class SanctuaryModule {}
