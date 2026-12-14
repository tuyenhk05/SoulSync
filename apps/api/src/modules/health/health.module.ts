import { Controller, Get, Module } from '@nestjs/common';
import { DatabaseService } from '../../common/database/database.service';

@Controller('health')
export class HealthController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  async check() {
    const pgConnected = this.db.isPostgresEnabled ? await this.db.checkPostgresHealth() : false;
    return {
      status: 'ok',
      service: 'soulsync-api',
      databaseMode: this.db.isPostgresEnabled ? 'postgresql-pgvector' : 'in-memory-demo',
      postgresConnected: pgConnected,
      timestamp: new Date().toISOString(),
    };
  }
}

@Module({
  controllers: [HealthController],
})
export class HealthModule {}
