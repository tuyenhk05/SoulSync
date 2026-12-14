import { Body, Controller, Get, Module, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { AiMirrorModule } from '../ai-mirror/ai-mirror.module';
import { AuthGuard, AuthenticatedRequest, AuthModule } from '../auth/auth.module';
import {
  CreateMoodEntryDto,
  EphemeralReleaseDto,
  SanctuaryService,
  UpdateChronotypeDto,
  UpdateEnergyMapDto,
} from './sanctuary.service';

export {
  CreateMoodEntryDto,
  EphemeralReleaseDto,
  SanctuaryService,
  UpdateChronotypeDto,
  UpdateEnergyMapDto,
} from './sanctuary.service';

@UseGuards(AuthGuard)
@Controller('sanctuary')
export class SanctuaryController {
  constructor(private readonly sanctuaryService: SanctuaryService) {}

  @Get()
  getState(@Req() req: AuthenticatedRequest) {
    return this.sanctuaryService.getSanctuaryState(req.user!.id);
  }

  @Patch('energy-map')
  updateEnergyMap(@Body() dto: UpdateEnergyMapDto, @Req() req: AuthenticatedRequest) {
    return this.sanctuaryService.updateEnergyMap(req.user!.id, dto);
  }

  @Patch('chronotype')
  updateChronotype(@Body() dto: UpdateChronotypeDto, @Req() req: AuthenticatedRequest) {
    return this.sanctuaryService.updateChronotype(req.user!.id, dto);
  }

  @Get('bio-rhythm')
  getBioRhythm(@Req() req: AuthenticatedRequest) {
    return this.sanctuaryService.getBioRhythmCompass(req.user!.id);
  }

  @Post('entries')
  createEntry(@Body() dto: CreateMoodEntryDto, @Req() req: AuthenticatedRequest) {
    return this.sanctuaryService.createMoodEntry(req.user!.id, dto);
  }

  @Post('ephemeral-release')
  ephemeralRelease(@Body() dto: EphemeralReleaseDto, @Req() req: AuthenticatedRequest) {
    return this.sanctuaryService.ephemeralRelease(req.user!.id, dto);
  }
}

@Module({
  imports: [AuthModule, AiMirrorModule],
  controllers: [SanctuaryController],
  providers: [SanctuaryService],
  exports: [SanctuaryService],
})
export class SanctuaryModule {}
