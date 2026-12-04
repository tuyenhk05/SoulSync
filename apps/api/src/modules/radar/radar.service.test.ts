import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_INNER_CIRCLE_SIZE, buildDeterministicInterestVector, encodeGeohash } from '@soulsync/shared';
import { DatabaseService } from '../../common/database/database.service';
import { AiMirrorService } from '../ai-mirror/ai-mirror.module';
import { RadarService } from './radar.module';

describe('RadarService — Vibe Radar & Inner Circle Business Rules', () => {
  it('returns only nearby anonymous candidates with similarity >= 75%', () => {
    const db = new DatabaseService();
    const ai = new AiMirrorService(db);
    const radar = new RadarService(db, ai);

    const candidates = radar.scanNearbyCandidates('user-me', 5);
    assert.ok(candidates.length >= 1, 'Expected at least 1 nearby high-similarity candidate');
    for (const c of candidates) {
      assert.ok(c.similarityScore >= 75, `Candidate ${c.candidateId} had score ${c.similarityScore}`);
      assert.match(c.anonymousAlias, /^Hào quang #/);
    }
  });

  it('unlocks profile and generates AI Ice-breaker on mutual accept', async () => {
    const db = new DatabaseService();
    const ai = new AiMirrorService(db);
    const radar = new RadarService(db, ai);

    const req = await radar.sendConnectionRequest('user-me', 'user-lan', 'SOUL_MATCH');
    assert.equal(req.status, 'PENDING');

    const accepted = await radar.acceptConnection(req.id);
    assert.equal(accepted.status, 'ACCEPTED');
    assert.ok(accepted.aiIcebreaker && accepted.aiIcebreaker.length > 10);
  });

  it('enforces maximum 15 members in Inner Circle', async () => {
    const db = new DatabaseService();
    const ai = new AiMirrorService(db);
    const radar = new RadarService(db, ai);

    // Seed additional friends up to MAX_INNER_CIRCLE_SIZE (1 already exists in seed)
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
});
