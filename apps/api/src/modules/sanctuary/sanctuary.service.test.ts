import 'reflect-metadata';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { INestApplication, Module, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { BioRhythmCompass, EphemeralReleaseResponse, MoodEntry } from '@soulsync/shared';
import { CommonModule } from '../../common/common.module';
import { DatabaseService } from '../../common/database/database.service';
import { RedisService } from '../../common/redis/redis.service';
import { AiMirrorModule, AiMirrorService } from '../ai-mirror/ai-mirror.module';
import { AuthModule, AuthService } from '../auth/auth.module';
import { SanctuaryModule, SanctuaryService } from './sanctuary.module';

@Module({
  imports: [CommonModule, AuthModule, AiMirrorModule, SanctuaryModule],
})
class TestSanctuaryHttpAppModule {}

describe('Phase 2.1 — Soul Sanctuary, µMCTQ, Bio-Rhythm Compass & Ephemeral Release 60s', () => {
  it('computes 24h Bio-Rhythm Compass and performs zero-persistence Ephemeral Release in-memory', async () => {
    const prevFlag = process.env.SOULSYNC_USE_POSTGRES;
    delete process.env.SOULSYNC_USE_POSTGRES;

    const db = new DatabaseService();
    const redis = new RedisService();
    const auth = new AuthService(db);
    const aiMirror = new AiMirrorService(db);
    const sanctuary = new SanctuaryService(db, redis, auth, aiMirror);

    try {
      const initialEntryCount = db.moodEntries.length;

      // 1. Update chronotype (µMCTQ Roenneberg GT-01 input)
      const chronoRes = await sanctuary.updateChronotype('user-me', {
        workDaysPerWeek: 5,
        workSleepOnsetMin: 23 * 60 + 30,
        workSleepEndMin: 6 * 60 + 30,
        freeSleepOnsetMin: 1 * 60,
        freeSleepEndMin: 10 * 60,
        usesAlarmOnFreeDays: false,
      });
      assert.equal(chronoRes.chronotype.group, 'NIGHT_OWL');
      assert.equal(chronoRes.chronotype.confidence, 'HIGH');

      // 2. Bio-Rhythm Compass returns 24 hourly points & valid Deep Work / Recovery windows
      const compass: BioRhythmCompass = await sanctuary.getBioRhythmCompass('user-me');
      assert.equal(compass.energyCurve24h.length, 24);
      assert.equal(compass.chronotypeGroup, 'NIGHT_OWL');
      assert.ok(compass.deepWorkWindow.label.includes(':00'));
      assert.ok(compass.energyCurve24h.every((p) => p.energy >= 0 && p.energy <= 100));

      // 3. Ephemeral Release returns empathy message and NEVER persists to moodEntries
      const release: EphemeralReleaseResponse = await sanctuary.ephemeralRelease('user-me', {
        content: 'Hôm nay mình hơi kiệt sức vì deadline dồn dập, chỉ muốn thả trôi hết.',
        moodTag: 'deadline',
        energyLevel: 2,
      });
      assert.equal(release.released, true);
      assert.equal(release.persisted, false);
      assert.equal(release.moodTag, 'deadline');
      assert.ok(release.empathyMessage.length > 10);
      assert.equal(db.moodEntries.length, initialEntryCount, 'Ephemeral release must NOT persist');
    } finally {
      if (prevFlag !== undefined) process.env.SOULSYNC_USE_POSTGRES = prevFlag;
    }
  });

  it('persists Energy Map, µMCTQ, Mood Entries to live Docker PostgreSQL and enforces AuthGuard', async () => {
    const prevFlag = process.env.SOULSYNC_USE_POSTGRES;
    const prevUrl = process.env.DATABASE_URL;
    process.env.SOULSYNC_USE_POSTGRES = 'true';
    process.env.DATABASE_URL =
      prevUrl || 'postgresql://postgres:postgres@localhost:5432/soulsync';

    let app: INestApplication | null = null;
    let createdUserId: string | null = null;

    try {
      app = await NestFactory.create(TestSanctuaryHttpAppModule, { logger: false });
      app.setGlobalPrefix('api');
      app.useGlobalPipes(
        new ValidationPipe({
          whitelist: true,
          transform: true,
          forbidNonWhitelisted: true,
        }),
      );
      await app.listen(0, '127.0.0.1');
      const baseUrl = await app.getUrl();

      const db = app.get(DatabaseService);
      assert.equal(await db.checkPostgresHealth(), true, 'Expected Docker PostgreSQL to be healthy');

      // 1. Register a fresh user to get a real Bearer JWT
      const suffix = `${Date.now()}_${Math.floor(Math.random() * 10_000)}`;
      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: `sanc_${suffix}@soulsync.app`,
          username: `sanc_${suffix}`,
          password: 'SanctuaryPassword!2026',
          displayName: 'Sanctuary Live User',
        }),
      });
      assert.equal(regRes.status, 201);
      const regBody = (await regRes.json()) as { user: { id: string }; accessToken: string };
      createdUserId = regBody.user.id;
      const authHeaders = {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${regBody.accessToken}`,
      };

      // 2. Missing auth header blocked with 401
      const unauthRes = await fetch(`${baseUrl}/api/sanctuary`);
      assert.equal(unauthRes.status, 401);

      // 3. PATCH /api/sanctuary/energy-map updates PostgreSQL users + 384-dim vector
      const energyRes = await fetch(`${baseUrl}/api/sanctuary/energy-map`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({
          auraColor: '#34D399',
          currentMood: 'focused',
          ambientSound: 'lofi',
          interestTags: ['lofi', 'coffee', 'deep-work'],
        }),
      });
      assert.equal(energyRes.status, 200);
      const energyBody = (await energyRes.json()) as {
        profile: { auraColor: string; currentMood: string; interestTags: string[] };
        resonanceReady: boolean;
      };
      assert.equal(energyBody.resonanceReady, true);
      assert.equal(energyBody.profile.auraColor, '#34D399');
      assert.equal(energyBody.profile.currentMood, 'focused');

      // 4. PATCH /api/sanctuary/chronotype persists µMCTQ to PostgreSQL
      const chronoRes = await fetch(`${baseUrl}/api/sanctuary/chronotype`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({
          workDaysPerWeek: 5,
          workSleepOnsetMin: 23 * 60,
          workSleepEndMin: 6 * 60 + 30,
          freeSleepOnsetMin: 0 * 60 + 30,
          freeSleepEndMin: 9 * 60,
          usesAlarmOnFreeDays: false,
        }),
      });
      assert.equal(chronoRes.status, 200);

      // 5. GET /api/sanctuary/bio-rhythm returns 24h compass
      const bioRes = await fetch(`${baseUrl}/api/sanctuary/bio-rhythm`, {
        headers: authHeaders,
      });
      assert.equal(bioRes.status, 200);
      const bioBody = (await bioRes.json()) as BioRhythmCompass;
      assert.equal(bioBody.energyCurve24h.length, 24);
      assert.ok(bioBody.deepWorkWindow.label.length > 0);

      // 6. POST /api/sanctuary/entries persists mood_entries row in PostgreSQL
      const entryRes = await fetch(`${baseUrl}/api/sanctuary/entries`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          content: 'Buổi tối yên tĩnh, tập trung hoàn thành bài tập đúng nhịp.',
          moodTag: 'focused',
          isSharedToCircle: false,
        }),
      });
      assert.equal(entryRes.status, 201);
      const entryBody = (await entryRes.json()) as MoodEntry;
      assert.equal(entryBody.userId, createdUserId);

      // 7. POST /api/sanctuary/ephemeral-release does NOT add any row to mood_entries
      const releaseRes = await fetch(`${baseUrl}/api/sanctuary/ephemeral-release`, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          content: 'Nội dung nhạy cảm chỉ thả trôi 60 giây, tuyệt đối không lưu DB.',
          moodTag: 'nostalgic',
          energyLevel: 2,
        }),
      });
      assert.equal(releaseRes.status, 201);
      const releaseBody = (await releaseRes.json()) as EphemeralReleaseResponse;
      assert.equal(releaseBody.persisted, false);

      // Verify PostgreSQL mood_entries has ONLY the 1 real journal entry (not the ephemeral one)
      const countRes = await db.query<{ cnt: string }>(
        'SELECT COUNT(*)::text AS cnt FROM mood_entries WHERE user_id = $1::uuid',
        [createdUserId],
      );
      assert.equal(Number(countRes.rows[0].cnt), 1);
    } finally {
      if (app) {
        if (createdUserId) {
          const db = app.get(DatabaseService);
          await db.query('DELETE FROM users WHERE id = $1::uuid', [createdUserId]).catch(() => {});
        }
        await app.close();
      }
      if (prevFlag === undefined) delete process.env.SOULSYNC_USE_POSTGRES;
      else process.env.SOULSYNC_USE_POSTGRES = prevFlag;
    }
  });
});
