import { Global, Module } from '@nestjs/common';
import { DatabaseService } from './database/database.service';
import { RedisService } from './redis/redis.service';
import { R2StorageService } from './storage/r2-storage.service';

@Global()
@Module({
  providers: [DatabaseService, RedisService, R2StorageService],
  exports: [DatabaseService, RedisService, R2StorageService],
})
export class CommonModule {}
