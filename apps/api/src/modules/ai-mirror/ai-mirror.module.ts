import { Injectable, Logger, Controller, Get, Post, Body, Headers, Module } from '@nestjs/common';
import { IsArray, IsOptional, IsString } from 'class-validator';
import {
  AiWeeklyReflection,
  EMBEDDING_DIMENSION,
  MoodTag,
  buildDeterministicInterestVector,
} from '@soulsync/shared';
import { DatabaseService } from '../../common/database/database.service';
import { AuthModule, AuthService } from '../auth/auth.module';

class IcebreakerDto {
  @IsArray()
  @IsString({ each: true })
  sharedInterests!: string[];

  @IsOptional()
  @IsString()
  sharedMood?: string;
}

@Injectable()
export class AiMirrorService {
  private readonly logger = new Logger(AiMirrorService.name);
  private readonly apiKey = process.env.GEMINI_API_KEY;
  private readonly chatModel = process.env.GEMINI_CHAT_MODEL || 'gemini-2.0-flash';
  private readonly embeddingModel = process.env.GEMINI_EMBEDDING_MODEL || 'text-embedding-004';

  constructor(private readonly db: DatabaseService) {}

  /**
   * Sinh vector 384 chiều khớp cột `personality_vector vector(384)` trong PostgreSQL.
   * Sử dụng Gemini Embedding API khi có key, hoặc vector xác định khi chạy cục bộ.
   */
  async generateInterestEmbedding(
    interestTags: string[],
    moodTag: string,
  ): Promise<{ vector: number[]; source: 'gemini' | 'fallback' }> {
    if (this.apiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${this.embeddingModel}:embedContent?key=${this.apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              content: {
                parts: [{ text: `Interests: ${interestTags.join(', ')}. Mood: ${moodTag}` }],
              },
              outputDimensionality: EMBEDDING_DIMENSION,
            }),
          },
        );
        if (res.ok) {
          const data = (await res.json()) as { embedding?: { values?: number[] } };
          if (data.embedding?.values?.length === EMBEDDING_DIMENSION) {
            return { vector: data.embedding.values, source: 'gemini' };
          }
        }
      } catch (err) {
        this.logger.warn(`Gemini embedding fallback: ${(err as Error).message}`);
      }
    }

    return {
      vector: buildDeterministicInterestVector(interestTags, moodTag),
      source: 'fallback',
    };
  }

  /**
   * Tổng hợp cảm xúc cuối tuần (Mood Pattern) & gợi ý hoạt động chữa lành.
   * Có cache theo tuần để tiết kiệm quota Gemini Free Tier.
   */
  async getWeeklyReflection(userId: string): Promise<AiWeeklyReflection> {
    const cached = this.db.aiReflections.get(userId);
    if (cached) {
      return cached;
    }

    const entries = this.db.moodEntries.filter((e) => e.userId === userId);
    const moodCounts = new Map<MoodTag, number>();
    for (const entry of entries) {
      moodCounts.set(entry.moodTag, (moodCounts.get(entry.moodTag) ?? 0) + 1);
    }

    let dominantMood: MoodTag = 'chill';
    let maxCount = 0;
    for (const [mood, count] of moodCounts.entries()) {
      if (count > maxCount) {
        maxCount = count;
        dominantMood = mood;
      }
    }

    let moodSummary =
      entries.length > 0
        ? `Tuần này bạn có ${entries.length} ghi chép nội tâm, thiên về trạng thái "${dominantMood}". Bạn giữ được sự lắng nghe bản thân rất tốt dù lịch trình bận rộn.`
        : 'Chưa có nhiều ghi chép trong tuần này. Hãy thử ghi lại vài dòng nhật ký vi mô vào buổi tối để AI Soul Mirror đồng hành sâu hơn nhé.';

    let healingSuggestions = [
      'Dành 15 phút nghe tiếng mưa đêm hoặc Lo-fi không lướt mạng xã hội trước khi ngủ.',
      'Gửi một Tín hiệu chạm (Silent Pulse) cho một người bạn trong Vòng tròn Thân thiết.',
      'Viết 3 điều nhỏ khiến bạn thấy dễ chịu hôm nay vào Soul Sanctuary.',
    ];

    let source: 'gemini' | 'fallback' = 'fallback';

    if (this.apiKey && entries.length > 0) {
      try {
        const prompt = [
          'Bạn là AI Soul Mirror — trợ lý phản chiếu nội tâm ấm áp bằng tiếng Việt.',
          `Dựa trên các nhật ký tuần qua: ${entries.map((e) => `[${e.moodTag}] ${e.content}`).join(' | ')}`,
          'Trả về JSON thuần gồm {"moodSummary": "2 câu ngắn gọn ấm áp", "healingSuggestions": ["gợi ý 1", "gợi ý 2", "gợi ý 3"]}.',
        ].join('\n');

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${this.chatModel}:generateContent?key=${this.apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: 'application/json' },
            }),
          },
        );
        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (raw) {
            const parsed = JSON.parse(raw) as {
              moodSummary?: string;
              healingSuggestions?: string[];
            };
            if (parsed.moodSummary) moodSummary = parsed.moodSummary;
            if (parsed.healingSuggestions?.length) healingSuggestions = parsed.healingSuggestions;
            source = 'gemini';
          }
        }
      } catch (err) {
        this.logger.warn(`Gemini reflection fallback: ${(err as Error).message}`);
      }
    }

    const now = new Date();
    const weekStart = new Date(now.getTime() - 6 * 86400_000).toISOString().slice(0, 10);
    const weekEnd = now.toISOString().slice(0, 10);

    const reflection: AiWeeklyReflection = {
      id: `refl-${userId}-${weekStart}`,
      userId,
      weekStart,
      weekEnd,
      dominantMood,
      moodSummary,
      healingSuggestions,
      modelUsed: this.chatModel,
      source,
      createdAt: now.toISOString(),
    };

    this.db.aiReflections.set(userId, reflection);
    return reflection;
  }

  /**
   * Gợi ý câu mở lời (Ice-breaker) dựa trên sở thích chung khi 2 người mở khóa Soul Match.
   */
  async generateIcebreaker(sharedInterests: string[], sharedMood = 'chill'): Promise<string> {
    const topInterests = sharedInterests.slice(0, 3).join(', ') || 'âm nhạc đêm khuya';
    if (this.apiKey) {
      try {
        const prompt = `Tạo đúng 1 câu mở lời thân thiện, tự nhiên bằng tiếng Việt (tối đa 25 từ) cho hai người trẻ có điểm chung: ${topInterests}, đang cùng tâm trạng: ${sharedMood}.`;
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${this.chatModel}:generateContent?key=${this.apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
          },
        );
        if (res.ok) {
          const data = (await res.json()) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (text) return text;
        }
      } catch (err) {
        this.logger.warn(`Gemini icebreaker fallback: ${(err as Error).message}`);
      }
    }

    return `Tụi mình cùng hợp gu ${topInterests} và chung tần số "${sharedMood}" tối nay — dạo này bạn có playlist hay góc quán quen nào muốn chia sẻ không?`;
  }
}

@Controller('ai-mirror')
export class AiMirrorController {
  constructor(
    private readonly aiMirrorService: AiMirrorService,
    private readonly authService: AuthService,
  ) {}

  @Get('weekly-reflection')
  getWeeklyReflection(@Headers('x-user-id') userId?: string) {
    return this.aiMirrorService.getWeeklyReflection(this.authService.resolveUserId(userId));
  }

  @Post('icebreaker')
  async createIcebreaker(@Body() dto: IcebreakerDto) {
    const icebreaker = await this.aiMirrorService.generateIcebreaker(
      dto.sharedInterests,
      dto.sharedMood,
    );
    return { icebreaker };
  }
}

@Module({
  imports: [AuthModule],
  controllers: [AiMirrorController],
  providers: [AiMirrorService],
  exports: [AiMirrorService],
})
export class AiMirrorModule {}
