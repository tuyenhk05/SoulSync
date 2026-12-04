import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { SanctuaryModule } from './modules/sanctuary/sanctuary.module';
import { ResonanceModule } from './modules/resonance/resonance.module';
import { RadarModule } from './modules/radar/radar.module';
import { AiMirrorModule } from './modules/ai-mirror/ai-mirror.module';
import { ChatModule } from './modules/chat/chat.module';
import { ModerationModule } from './modules/moderation/moderation.module';

@Module({
  imports: [
    CommonModule,
    HealthModule,
    AuthModule,
    SanctuaryModule,
    ResonanceModule,
    RadarModule,
    AiMirrorModule,
    ChatModule,
    ModerationModule,
  ],
})
export class AppModule {}
