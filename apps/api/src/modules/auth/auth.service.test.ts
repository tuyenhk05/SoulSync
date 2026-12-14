import 'reflect-metadata';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ConflictException,
  ExecutionContext,
  ForbiddenException,
  INestApplication,
  Module,
  UnauthorizedException,
  ValidationPipe,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { CommonModule } from '../../common/common.module';
import { DatabaseService } from '../../common/database/database.service';
import { ModerationModule } from '../moderation/moderation.module';
import {
  AdminGuard,
  AuthGuard,
  AuthModule,
  AuthService,
  AuthenticatedRequest,
} from './auth.module';
import { hashPassword, verifyPassword } from './password.util';

@Module({
  imports: [CommonModule, AuthModule, ModerationModule],
})
class TestAuthHttpAppModule {}

function createMockExecutionContext(req: AuthenticatedRequest): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => req,
    }),
  } as unknown as ExecutionContext;
}

describe('Phase 1.2 — AuthModule (scrypt, AuthGuard, AdminGuard RBAC & Live PostgreSQL)', () => {
  it('hashes passwords with random scrypt salt and verifies correctly', () => {
    const hash1 = hashPassword('SoulSync#2026');
    const hash2 = hashPassword('SoulSync#2026');

    assert.ok(hash1.startsWith('scrypt$'));
    assert.notEqual(hash1, hash2, 'Expected unique random salt per password hash');
    assert.equal(verifyPassword('SoulSync#2026', hash1), true);
    assert.equal(verifyPassword('WrongPassword', hash1), false);
    assert.equal(verifyPassword('SoulSync#2026', 'malformed-hash'), false);
    assert.equal(verifyPassword('SoulSync#2026', undefined), false);
    assert.equal(verifyPassword('x'.repeat(300), hash1), false);
  });

  it('fails fast in production mode when JWT_SECRET is missing and blocks x-user-id spoofing', async () => {
    const prevEnv = process.env.NODE_ENV;
    const prevSecret = process.env.JWT_SECRET;
    const prevPg = process.env.SOULSYNC_USE_POSTGRES;
    delete process.env.SOULSYNC_USE_POSTGRES;
    delete process.env.JWT_SECRET;
    process.env.NODE_ENV = 'production';

    try {
      const db = new DatabaseService();
      assert.throws(() => new AuthService(db), /JWT_SECRET must be set in production/);

      process.env.JWT_SECRET = 'prod-strong-secret-key-2026';
      const prodAuth = new AuthService(db);
      const prodGuard = new AuthGuard(prodAuth);
      // In production, x-user-id header spoofing without Bearer token must be rejected with 401
      const spoofedReq: AuthenticatedRequest = {
        headers: { 'x-user-id': 'user-admin' },
      };
      await assert.rejects(
        () => prodGuard.canActivate(createMockExecutionContext(spoofedReq)),
        UnauthorizedException,
      );
    } finally {
      if (prevEnv === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = prevEnv;
      if (prevSecret !== undefined) process.env.JWT_SECRET = prevSecret;
      if (prevPg !== undefined) process.env.SOULSYNC_USE_POSTGRES = prevPg;
    }
  });

  it('registers, logs in, rejects invalid credentials and banned users in in-memory mode', async () => {
    const prevFlag = process.env.SOULSYNC_USE_POSTGRES;
    delete process.env.SOULSYNC_USE_POSTGRES;

    const db = new DatabaseService();
    const auth = new AuthService(db);

    try {
      const registered = await auth.register({
        email: 'NewUser@SoulSync.app',
        username: 'new_soul',
        password: 'StrongPassword123',
        displayName: 'New Soul',
      });

      assert.equal(registered.user.email, 'newuser@soulsync.app');
      assert.equal(registered.user.role, 'USER');
      assert.equal('passwordHash' in registered.user, false);
      assert.ok(registered.accessToken.split('.').length === 3);

      // Duplicate email rejected with 409 Conflict
      await assert.rejects(
        () =>
          auth.register({
            email: 'newuser@soulsync.app',
            username: 'another_soul',
            password: 'StrongPassword123',
          }),
        ConflictException,
      );

      // Valid login succeeds
      const loggedIn = await auth.login({
        email: 'newuser@soulsync.app',
        password: 'StrongPassword123',
      });
      assert.equal(loggedIn.user.id, registered.user.id);

      // Wrong password rejected with 401 Unauthorized
      await assert.rejects(
        () =>
          auth.login({
            email: 'newuser@soulsync.app',
            password: 'wrong-password',
          }),
        UnauthorizedException,
      );

      // Banned user rejected with 401 on login and AuthGuard
      const stored = db.users.get(registered.user.id)!;
      stored.isBanned = true;

      await assert.rejects(
        () =>
          auth.login({
            email: 'newuser@soulsync.app',
            password: 'StrongPassword123',
          }),
        UnauthorizedException,
      );

      const authGuard = new AuthGuard(auth);
      const bannedReq: AuthenticatedRequest = {
        headers: { authorization: `Bearer ${loggedIn.accessToken}` },
      };
      await assert.rejects(
        () => authGuard.canActivate(createMockExecutionContext(bannedReq)),
        UnauthorizedException,
      );
    } finally {
      if (prevFlag !== undefined) process.env.SOULSYNC_USE_POSTGRES = prevFlag;
    }
  });

  it('enforces AuthGuard req.user population and AdminGuard 2-layer RBAC', async () => {
    const prevFlag = process.env.SOULSYNC_USE_POSTGRES;
    delete process.env.SOULSYNC_USE_POSTGRES;

    const db = new DatabaseService();
    const auth = new AuthService(db);
    const authGuard = new AuthGuard(auth);
    const adminGuard = new AdminGuard(auth);

    try {
      const userToken = auth.signToken('user-me', 'USER');
      const adminToken = auth.signToken('user-admin', 'ADMIN');

      // AuthGuard populates req.user from JWT
      const userReq: AuthenticatedRequest = {
        headers: { authorization: `Bearer ${userToken}` },
      };
      assert.equal(await authGuard.canActivate(createMockExecutionContext(userReq)), true);
      assert.deepEqual(userReq.user, { id: 'user-me', role: 'USER' });

      // Regular USER blocked by AdminGuard with 403 Forbidden
      await assert.rejects(
        () => adminGuard.canActivate(createMockExecutionContext(userReq)),
        ForbiddenException,
      );

      // ADMIN passes AdminGuard
      const adminReq: AuthenticatedRequest = {
        headers: { authorization: `Bearer ${adminToken}` },
      };
      assert.equal(await adminGuard.canActivate(createMockExecutionContext(adminReq)), true);
      assert.deepEqual(adminReq.user, { id: 'user-admin', role: 'ADMIN' });

      // Production mode rejects spoofed x-user-id without Bearer JWT (anti-IDOR)
      const prevNodeEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      try {
        const spoofedReq: AuthenticatedRequest = {
          headers: { 'x-user-id': 'user-admin' },
        };
        await assert.rejects(
          () => authGuard.canActivate(createMockExecutionContext(spoofedReq)),
          UnauthorizedException,
        );
      } finally {
        if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = prevNodeEnv;
      }
    } finally {
      if (prevFlag !== undefined) process.env.SOULSYNC_USE_POSTGRES = prevFlag;
    }
  });

  it('persists register/login and enforces AdminGuard against live Docker PostgreSQL', async () => {
    const prevFlag = process.env.SOULSYNC_USE_POSTGRES;
    const prevUrl = process.env.DATABASE_URL;
    process.env.SOULSYNC_USE_POSTGRES = 'true';
    process.env.DATABASE_URL =
      prevUrl || 'postgresql://postgres:postgres@localhost:5432/soulsync';

    const db = new DatabaseService();
    const auth = new AuthService(db);
    const authGuard = new AuthGuard(auth);
    const adminGuard = new AdminGuard(auth);

    const suffix = `${Date.now()}_${Math.floor(Math.random() * 10_000)}`;
    const testEmail = `tdd_${suffix}@soulsync.app`;
    const testUsername = `tdd_${suffix}`;
    let createdUserId: string | null = null;

    try {
      const healthy = await db.checkPostgresHealth();
      assert.equal(healthy, true, 'Expected Docker PostgreSQL container to be healthy');

      // 1. Register persists real row into PostgreSQL users table with scrypt hash
      const reg = await auth.register({
        email: testEmail,
        username: testUsername,
        password: 'PgPassword!2026',
        displayName: 'TDD Live User',
      });
      createdUserId = reg.user.id;
      assert.ok(createdUserId.includes('-'), 'Expected PostgreSQL UUID id');
      assert.equal('passwordHash' in reg.user, false);

      // 2. Login verifies scrypt hash from PostgreSQL
      const login = await auth.login({
        email: testEmail,
        password: 'PgPassword!2026',
      });
      assert.equal(login.user.id, createdUserId);

      // 3. Wrong password returns 401
      await assert.rejects(
        () => auth.login({ email: testEmail, password: 'WrongPgPassword' }),
        UnauthorizedException,
      );

      // 4. AuthGuard accepts live PostgreSQL user JWT & populates req.user
      const userReq: AuthenticatedRequest = {
        headers: { authorization: `Bearer ${login.accessToken}` },
      };
      assert.equal(await authGuard.canActivate(createMockExecutionContext(userReq)), true);
      assert.deepEqual(userReq.user, { id: createdUserId, role: 'USER' });

      // 5. AdminGuard rejects USER with 403, allows seeded ADMIN from PostgreSQL
      await assert.rejects(
        () => adminGuard.canActivate(createMockExecutionContext(userReq)),
        ForbiddenException,
      );

      const seededAdminId = '99999999-9999-4999-8999-999999999999';
      const adminToken = auth.signToken(seededAdminId, 'ADMIN');
      const adminReq: AuthenticatedRequest = {
        headers: { authorization: `Bearer ${adminToken}` },
      };
      assert.equal(await adminGuard.canActivate(createMockExecutionContext(adminReq)), true);
      assert.deepEqual(adminReq.user, { id: seededAdminId, role: 'ADMIN' });
    } finally {
      if (createdUserId) {
        await db.query('DELETE FROM users WHERE id = $1::uuid', [createdUserId]).catch(() => {});
      }
      await db.onModuleDestroy();
      if (prevFlag === undefined) delete process.env.SOULSYNC_USE_POSTGRES;
      else process.env.SOULSYNC_USE_POSTGRES = prevFlag;
    }
  });

  it('serves live HTTP endpoints (/api/auth/* & /api/moderation/*) with ValidationPipe and RBAC', async () => {
    const prevFlag = process.env.SOULSYNC_USE_POSTGRES;
    const prevUrl = process.env.DATABASE_URL;
    process.env.SOULSYNC_USE_POSTGRES = 'true';
    process.env.DATABASE_URL =
      prevUrl || 'postgresql://postgres:postgres@localhost:5432/soulsync';

    let app: INestApplication | null = null;
    let createdUserId: string | null = null;

    try {
      app = await NestFactory.create(TestAuthHttpAppModule, { logger: false });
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

      const suffix = `${Date.now()}_${Math.floor(Math.random() * 10_000)}`;
      const email = `http_${suffix}@soulsync.app`;
      const username = `http_${suffix}`;

      // 1. Privilege-escalation / mass-assignment attempt (`role: 'ADMIN'`) blocked with 400
      const badRegRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          username,
          password: 'HttpPassword!2026',
          role: 'ADMIN',
        }),
      });
      assert.equal(badRegRes.status, 400);

      // 2. Valid registration returns 201 + JWT + clean public profile
      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          username,
          password: 'HttpPassword!2026',
          displayName: 'HTTP Live User',
        }),
      });
      assert.equal(regRes.status, 201);
      const regBody = (await regRes.json()) as {
        user: Record<string, unknown>;
        accessToken: string;
      };
      createdUserId = String(regBody.user.id);
      assert.equal(regBody.user.role, 'USER');
      assert.equal('passwordHash' in regBody.user, false);
      assert.equal('geohash' in regBody.user, false);

      // 3. GET /api/auth/me with Bearer JWT returns authenticated profile
      const meRes = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Authorization: `Bearer ${regBody.accessToken}` },
      });
      assert.equal(meRes.status, 200);
      const meBody = (await meRes.json()) as { id: string; email: string };
      assert.equal(meBody.id, createdUserId);
      assert.equal(meBody.email, email);

      // 4. Regular USER calling Admin moderation endpoints (GET & PATCH) gets 403 Forbidden
      const forbiddenListRes = await fetch(`${baseUrl}/api/moderation/reports`, {
        headers: { Authorization: `Bearer ${regBody.accessToken}` },
      });
      assert.equal(forbiddenListRes.status, 403);

      const forbiddenRes = await fetch(`${baseUrl}/api/moderation/reports/report-1`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${regBody.accessToken}`,
        },
        body: JSON.stringify({ status: 'RESOLVED', resolutionNote: 'Attempted bypass' }),
      });
      assert.equal(forbiddenRes.status, 403);

      // 4b. Regular USER can submit a report via POST /api/moderation/reports using AuthGuard JWT
      const createReportRes = await fetch(`${baseUrl}/api/moderation/reports`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${regBody.accessToken}`,
        },
        body: JSON.stringify({
          reportedUserId: '22222222-2222-4222-8222-222222222222',
          reason: 'SPAM',
          details: 'Kiểm thử báo cáo vi phạm qua AuthGuard',
        }),
      });
      assert.equal(createReportRes.status, 201);
      const createdReport = (await createReportRes.json()) as { reporterId: string };
      assert.equal(createdReport.reporterId, createdUserId);

      // 5. Seeded ADMIN calling Admin moderation endpoints (GET & PATCH) succeeds with 200
      const authService = app.get(AuthService);
      const seededAdminId = '99999999-9999-4999-8999-999999999999';
      const adminToken = authService.signToken(seededAdminId, 'ADMIN');

      const adminListRes = await fetch(`${baseUrl}/api/moderation/reports`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      assert.equal(adminListRes.status, 200);

      const adminRes = await fetch(`${baseUrl}/api/moderation/reports/report-1`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status: 'REVIEWING', resolutionNote: 'Đang kiểm tra báo cáo' }),
      });
      assert.equal(adminRes.status, 200);
      const resolvedReport = (await adminRes.json()) as { reviewedBy: string; status: string };
      assert.equal(resolvedReport.reviewedBy, seededAdminId);
      assert.equal(resolvedReport.status, 'REVIEWING');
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
