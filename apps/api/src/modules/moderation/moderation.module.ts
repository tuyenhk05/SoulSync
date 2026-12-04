import {
  Body,
  Controller,
  Get,
  Headers,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { ReportReason, ReportStatus, SafetyReport } from '@soulsync/shared';
import { DatabaseService } from '../../common/database/database.service';
import { AuthModule, AuthService } from '../auth/auth.module';

class CreateReportDto {
  @IsString()
  reportedUserId!: string;

  @IsOptional()
  @IsString()
  messageId?: string;

  @IsIn(['HARASSMENT', 'SPAM', 'IMPERSONATION', 'UNSAFE_CONTENT', 'OTHER'])
  reason!: ReportReason;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  details?: string;
}

class ResolveReportDto {
  @IsIn(['REVIEWING', 'RESOLVED', 'DISMISSED'])
  status!: ReportStatus;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  resolutionNote?: string;
}

@Injectable()
export class ModerationService {
  constructor(private readonly db: DatabaseService) {}

  listReports(): SafetyReport[] {
    return Array.from(this.db.reports.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }

  createReport(reporterId: string, dto: CreateReportDto): SafetyReport {
    const report: SafetyReport = {
      id: `report-${Date.now()}`,
      reporterId,
      reportedUserId: dto.reportedUserId,
      messageId: dto.messageId,
      reason: dto.reason,
      details: dto.details,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };
    this.db.reports.set(report.id, report);
    return report;
  }

  resolveReport(reportId: string, adminId: string, dto: ResolveReportDto): SafetyReport {
    const report = this.db.reports.get(reportId);
    if (!report) throw new NotFoundException('Không tìm thấy báo cáo vi phạm');

    report.status = dto.status;
    report.reviewedBy = adminId;
    report.resolutionNote = dto.resolutionNote;
    if (dto.status === 'RESOLVED' || dto.status === 'DISMISSED') {
      report.resolvedAt = new Date().toISOString();
    }
    this.db.reports.set(report.id, report);
    return report;
  }
}

@Controller('moderation')
export class ModerationController {
  constructor(
    private readonly moderationService: ModerationService,
    private readonly authService: AuthService,
  ) {}

  @Get('reports')
  list() {
    return this.moderationService.listReports();
  }

  @Post('reports')
  create(@Body() dto: CreateReportDto, @Headers('x-user-id') userId?: string) {
    return this.moderationService.createReport(this.authService.resolveUserId(userId), dto);
  }

  @Patch('reports/:id')
  resolve(
    @Param('id') id: string,
    @Body() dto: ResolveReportDto,
    @Headers('x-user-id') adminId?: string,
  ) {
    return this.moderationService.resolveReport(id, adminId || 'user-admin', dto);
  }
}

@Module({
  imports: [AuthModule],
  controllers: [ModerationController],
  providers: [ModerationService],
  exports: [ModerationService],
})
export class ModerationModule {}
