import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ArgumentsHost,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { ApiErrorResponse, escapeRegex } from '@soulsync/shared';
import { GlobalExceptionFilter } from './global-exception.filter';

function createMockHost(url = '/api/test'): {
  host: ArgumentsHost;
  getStatus: () => number | null;
  getBody: () => ApiErrorResponse | null;
} {
  let statusCode: number | null = null;
  let body: ApiErrorResponse | null = null;

  const response = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(payload: ApiErrorResponse) {
      body = payload;
      return this;
    },
  };

  const request = { url };

  const host = {
    switchToHttp: () => ({
      getResponse: () => response,
      getRequest: () => request,
    }),
  } as unknown as ArgumentsHost;

  return {
    host,
    getStatus: () => statusCode,
    getBody: () => body,
  };
}

describe('Phase 1.3 — GlobalExceptionFilter & @soulsync/shared escapeRegex', () => {
  it('formats HttpException and ValidationPipe array errors into standard ApiErrorResponse', () => {
    const filter = new GlobalExceptionFilter();

    const forbiddenCtx = createMockHost('/api/moderation/reports');
    filter.catch(new ForbiddenException('Chỉ Quản trị viên (ADMIN) mới có quyền'), forbiddenCtx.host);
    assert.equal(forbiddenCtx.getStatus(), 403);
    const forbiddenBody = forbiddenCtx.getBody()!;
    assert.equal(forbiddenBody.statusCode, 403);
    assert.equal(forbiddenBody.errorCode, 'FORBIDDEN');
    assert.equal(forbiddenBody.message, 'Chỉ Quản trị viên (ADMIN) mới có quyền');
    assert.equal(forbiddenBody.path, '/api/moderation/reports');
    assert.ok(!Number.isNaN(Date.parse(forbiddenBody.timestamp)));

    const validationCtx = createMockHost('/api/auth/register');
    filter.catch(
      new BadRequestException({
        statusCode: 400,
        message: ['email must be an email', 'password must be longer than 4 characters'],
        error: 'Bad Request',
      }),
      validationCtx.host,
    );
    assert.equal(validationCtx.getStatus(), 400);
    const validationBody = validationCtx.getBody()!;
    assert.equal(validationBody.errorCode, 'BAD_REQUEST');
    assert.equal(
      validationBody.message,
      'email must be an email; password must be longer than 4 characters',
    );
  });

  it('maps PostgreSQL error codes (23505, 22P02, 23503, P0001) safely without leaking SQL', () => {
    const filter = new GlobalExceptionFilter();

    // 23505 unique violation -> 409
    const dupCtx = createMockHost('/api/auth/register');
    filter.catch(
      { code: '23505', detail: 'Key (email)=(secret@x.com) already exists in table users' },
      dupCtx.host,
    );
    assert.equal(dupCtx.getStatus(), 409);
    assert.equal(dupCtx.getBody()!.errorCode, 'CONFLICT');
    assert.equal(dupCtx.getBody()!.message.includes('table users'), false);

    // 22P02 invalid UUID -> 400
    const uuidCtx = createMockHost('/api/radar/connect');
    filter.catch({ code: '22P02', message: 'invalid input syntax for type uuid: "abc"' }, uuidCtx.host);
    assert.equal(uuidCtx.getStatus(), 400);
    assert.equal(uuidCtx.getBody()!.errorCode, 'INVALID_INPUT');
    assert.equal(uuidCtx.getBody()!.message.includes('syntax for type uuid'), false);

    // P0001 custom PostgreSQL trigger (Inner Circle > 15) -> 400
    const triggerCtx = createMockHost('/api/radar/connect');
    filter.catch(
      { code: 'P0001', message: 'INNER_CIRCLE_LIMIT_EXCEEDED: Vòng tròn Thân thiết tối đa 15 người' },
      triggerCtx.host,
    );
    assert.equal(triggerCtx.getStatus(), 400);
    assert.equal(triggerCtx.getBody()!.errorCode, 'BUSINESS_RULE_VIOLATION');
    assert.ok(triggerCtx.getBody()!.message.includes('15'));
  });

  it('sanitizes unexpected errors to 500 INTERNAL_SERVER_ERROR with zero stack/SQL leakage', () => {
    const filter = new GlobalExceptionFilter();
    const ctx = createMockHost('/api/sanctuary');

    const sensitiveErr = new Error(
      'SELECT password_hash FROM users WHERE id = 123 failed at /app/db.ts:99',
    );
    filter.catch(sensitiveErr, ctx.host);

    assert.equal(ctx.getStatus(), 500);
    const body = ctx.getBody()!;
    assert.equal(body.statusCode, 500);
    assert.equal(body.errorCode, 'INTERNAL_SERVER_ERROR');
    assert.equal('stack' in body, false);
    assert.equal(body.message.includes('SELECT'), false);
    assert.equal(body.message.includes('password_hash'), false);
  });

  it('exports escapeRegex from @soulsync/shared to neutralize ReDoS payloads', () => {
    const evilInput = '^(a+)+$ [test].*?\\(foo|bar)';
    const escaped = escapeRegex(evilInput);
    const safeRegex = new RegExp(escaped);
    assert.equal(safeRegex.test(evilInput), true);
    assert.equal(safeRegex.test('aaaaaaaaaaaaaaaaaaaaaaaaaaaa!'), false);
  });
});
