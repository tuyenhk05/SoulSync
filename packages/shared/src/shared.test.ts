import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  EMBEDDING_DIMENSION,
  buildDeterministicInterestVector,
  cosineSimilarity,
  encodeGeohash,
  getGeohashNineCellPrefixes,
} from './index';

describe('@soulsync/shared — Geohash & Cosine Similarity', () => {
  it('encodes Ho Chi Minh City coordinates into valid base32 geohash', () => {
    const hash = encodeGeohash(10.7769, 106.7009, 7);
    assert.equal(hash.length, 7);
    assert.match(hash, /^[0-9b-hjkmnp-z]{7}$/);
  });

  it('returns 9 distinct geohash neighbor cells including center for 1-5km radar', () => {
    const hash = encodeGeohash(10.7769, 106.7009, 7);
    const cells = getGeohashNineCellPrefixes(hash, 5);
    assert.equal(cells.length, 9);
    assert.ok(cells.includes(hash.slice(0, 5)));
  });

  it('computes high cosine similarity (> 0.75) for overlapping interests', () => {
    const vecA = buildDeterministicInterestVector(
      ['lofi', 'coffee', 'indie-film', 'late-night-coding'],
      'deadline',
    );
    const vecB = buildDeterministicInterestVector(
      ['lofi', 'coffee', 'indie-film', 'late-night-coding', 'photography'],
      'deadline',
    );
    assert.equal(vecA.length, EMBEDDING_DIMENSION);
    const score = cosineSimilarity(vecA, vecB);
    assert.ok(score > 0.75, `Expected similarity > 0.75, got ${score}`);
  });

  it('computes low cosine similarity for unrelated interests', () => {
    const vecA = buildDeterministicInterestVector(['lofi', 'poetry', 'rain'], 'healing');
    const vecB = buildDeterministicInterestVector(['football', 'motorsport', 'bbq'], 'deadline');
    const score = cosineSimilarity(vecA, vecB);
    assert.ok(score < 0.75, `Expected similarity < 0.75, got ${score}`);
  });
});
