import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PERSONALITY_TRAITS,
  MAX_INNER_CIRCLE_SIZE,
  buildDeterministicInterestVector,
  encodeGeohash,
} from '@soulsync/shared';
import { DatabaseService } from '../../common/database/database.service';
import { AiMirrorService } from '../ai-mirror/ai-mirror.module';
import { AuthService } from '../auth/auth.module';
import { RadarService } from './radar.module';

describe('RadarService & AuthService — Frequency Engine v2.0 & Business Rules', () => {
  it('ranks DEEP_RESONANCE (>= 85%) first and hides strangers < 70% (LOW_RESONANCE)', () => {
    const db = new DatabaseService();
    const ai = new AiMirrorService(db);
    const radar = new RadarService(db, ai);

    const candidates = radar.scanNearbyCandidates('user-me', 5);
    assert.ok(candidates.length >= 1, 'Expected at least 1 high-resonance candidate');

    // user-mismatch có R < 70% và không phải Inner Circle -> bắt buộc bị ẩn
    assert.equal(
      candidates.some((c) => c.candidateId === 'user-mismatch'),
      false,
      'Stranger with R < 70% must be excluded from Vibe Radar',
    );

    const haLan = candidates.find((c) => c.candidateId === 'user-lan');
    assert.ok(haLan, 'Expected user-lan in Radar results');
    assert.equal(haLan.tier, 'DEEP_RESONANCE');
    assert.ok(haLan.similarityScore >= 85);
    assert.match(haLan.anonymousAlias, /^Hào quang #/);
    assert.ok(haLan.explainableReason && haLan.explainableReason.length > 5);
  });

  it('unlocks profile and generates AI Ice-breaker on mutual accept', async () => {
    const db = new DatabaseService();
    const ai = new AiMirrorService(db);
    const radar = new RadarService(db, ai);

    const req = await radar.sendConnectionRequest('user-me', 'user-lan', 'SOUL_MATCH');
    assert.equal(req.status, 'PENDING');
    assert.ok(req.resonanceBreakdown?.version === 'v2.0');

    const accepted = await radar.acceptConnection(req.id);
    assert.equal(accepted.status, 'ACCEPTED');
    assert.ok(accepted.aiIcebreaker && accepted.aiIcebreaker.length > 10);
  });

  it('enforces maximum 15 members in Inner Circle', async () => {
    const db = new DatabaseService();
    const ai = new AiMirrorService(db);
    const radar = new RadarService(db, ai);

    for (let i = 1; i < MAX_INNER_CIRCLE_SIZE; i += 1) {
      const friendId = `friend-${i}`;
      db.users.set(friendId, {
        id: friendId,
        username: friendId,
        displayName: `Bạn ${i}`,
        email: `${friendId}@soulsync.app`,
        role: 'USER',
        auraColor: '#6366F1',
        currentMood: 'chill',
        ambientSound: 'rain',
        interestTags: ['lofi'],
        personalityVector: buildDeterministicInterestVector(['lofi'], 'chill'),
        personalityTraits: { ...DEFAULT_PERSONALITY_TRAITS },
        geohash: encodeGeohash(10.7769, 106.7009, 7),
        isRadarActive: true,
        isBanned: false,
        createdAt: new Date().toISOString(),
      });
      const pending = await radar.sendConnectionRequest('user-me', friendId, 'INNER_CIRCLE');
      await radar.acceptConnection(pending.id);
    }

    assert.equal(radar.getInnerCircle('user-me').count, MAX_INNER_CIRCLE_SIZE);

    db.users.set('friend-overflow', {
      id: 'friend-overflow',
      username: 'overflow',
      displayName: 'Overflow',
      email: 'overflow@soulsync.app',
      role: 'USER',
      auraColor: '#6366F1',
      currentMood: 'chill',
      ambientSound: 'rain',
      interestTags: ['lofi'],
      personalityVector: buildDeterministicInterestVector(['lofi'], 'chill'),
      personalityTraits: { ...DEFAULT_PERSONALITY_TRAITS },
      geohash: encodeGeohash(10.7769, 106.7009, 7),
      isRadarActive: true,
      isBanned: false,
      createdAt: new Date().toISOString(),
    });

    await assert.rejects(
      () => radar.sendConnectionRequest('user-me', 'friend-overflow', 'INNER_CIRCLE'),
      /giới hạn tối đa 15 người/,
    );
  });

  it('signs and verifies HMAC-SHA256 JWT tokens and rejects tampered tokens', () => {
    const db = new DatabaseService();
    const auth = new AuthService(db);
    const token = auth.signToken('user-admin', 'ADMIN');
    const verified = auth.verifyToken(token);
    assert.equal(verified?.sub, 'user-admin');
    assert.equal(verified?.role, 'ADMIN');
    assert.equal(auth.verifyToken(`${token}tampered`), null);
  });
});
