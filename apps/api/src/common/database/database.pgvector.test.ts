import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDeterministicInterestVector,
  getGeohashNineCellPrefixes,
} from '@soulsync/shared';
import { DatabaseService } from './database.service';
import { escapeRegex, parsePgVectorLiteral, toPgVectorLiteral } from './pg-vector.util';

describe('Phase 1.1 — PostgreSQL + pgvector Repository & Vector Utilities', () => {
  it('serializes and parses 384-dim pgvector literals safely and rejects invalid vectors', () => {
    const vec = buildDeterministicInterestVector(['lofi', 'coffee'], 'deadline');
    const literal = toPgVectorLiteral(vec);
    assert.ok(literal.startsWith('[') && literal.endsWith(']'));

    const parsed = parsePgVectorLiteral(literal);
    assert.equal(parsed.length, 384);
    assert.ok(Math.abs(parsed[0] - vec[0]) < 1e-5);

    assert.throws(() => toPgVectorLiteral([1, 2, 3]), /Invalid vector dimension/);
    assert.throws(
      () => {
        const bad = [...vec];
        bad[10] = Number.NaN;
        return toPgVectorLiteral(bad);
      },
      /must be a finite number/,
    );
  });

  it('escapes special regex metacharacters to prevent ReDoS', () => {
    const raw = 'a+b*c?(d)[e]{f}\\g^h$i|j';
    const escaped = escapeRegex(raw);
    const regex = new RegExp(escaped);
    assert.ok(regex.test(raw));
  });

  it('connects to live Docker PostgreSQL + pgvector, seeds 384-dim vectors, and executes HNSW <=> query < 50ms', async () => {
    const prevFlag = process.env.SOULSYNC_USE_POSTGRES;
    const prevUrl = process.env.DATABASE_URL;
    process.env.SOULSYNC_USE_POSTGRES = 'true';
    process.env.DATABASE_URL =
      prevUrl || 'postgresql://postgres:postgres@localhost:5432/soulsync';

    const db = new DatabaseService();
    try {
      const healthy = await db.checkPostgresHealth();
      assert.equal(healthy, true, 'Expected Docker PostgreSQL container to be healthy');

      await db.ensureSeedVectorsInPostgres();

      const minhAnVec = buildDeterministicInterestVector(
        ['lofi', 'coffee', 'indie-film', 'late-night-coding', 'journaling'],
        'deadline',
      );
      const prefixes = getGeohashNineCellPrefixes('w3gv47b', 5);

      const t0 = performance.now();
      const rows = await db.querySimilarUsersByVector(
        minhAnVec,
        prefixes,
        5,
        '11111111-1111-4111-8111-111111111111',
        50,
      );
      const elapsedMs = performance.now() - t0;

      assert.ok(elapsedMs < 50, `Expected pgvector HNSW query < 50ms, took ${elapsedMs.toFixed(2)}ms`);
      assert.ok(rows.length >= 2, `Expected at least 2 nearby seeded candidates, got ${rows.length}`);

      const haLan = rows.find((r) => r.user.username === 'ha_lan');
      assert.ok(haLan, 'Expected ha_lan in pgvector similarity results');
      assert.ok(haLan.hMatch > 0.75, `Expected ha_lan hMatch > 0.75, got ${haLan.hMatch}`);
      assert.equal(haLan.user.personalityVector.length, 384);
    } finally {
      await db.onModuleDestroy();
      if (prevFlag === undefined) delete process.env.SOULSYNC_USE_POSTGRES;
      else process.env.SOULSYNC_USE_POSTGRES = prevFlag;
    }
  });
});
