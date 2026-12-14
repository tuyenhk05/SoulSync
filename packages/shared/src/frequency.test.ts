import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MOOD_DEFINITIONS,
  calculateChronotypeMatch,
  calculateChronotypeProfile,
  calculateHomophilyMatch,
  calculatePersonalitySimilarity,
  calculateResonanceScore,
  getRealtimeMoodSynchrony,
} from './index';

describe('@soulsync/shared — Frequency Engine v2.0 Golden Test Vectors (GT-01 -> GT-08)', () => {
  it('GT-01: matches Roenneberg PDF reference example (SO_f=01:00, SE_f=10:00, SD_w=7h -> MSF=05:30, MSF_sc≈04:47)', () => {
    const profile = calculateChronotypeProfile({
      workDaysPerWeek: 5,
      workSleepOnsetMin: 0, // 00:00
      workSleepEndMin: 7 * 60, // 07:00 (SD_w = 7.0h)
      freeSleepOnsetMin: 1 * 60, // 01:00
      freeSleepEndMin: 10 * 60, // 10:00 (SD_f = 9.0h)
      usesAlarmOnFreeDays: false,
    });
    assert.ok(Math.abs(profile.weeklySleepDurationHours - 7.5714) < 0.001);
    assert.equal(profile.msf, 5.5);
    assert.ok(Math.abs(profile.msfSc - 4.7857) < 0.001);
    assert.equal(profile.group, 'NIGHT_OWL');
    assert.equal(profile.confidence, 'HIGH');
  });

  it('GT-02: keeps MSF_sc equal to MSF when SD_f <= SD_w (no sleep catch-up)', () => {
    const profile = calculateChronotypeProfile({
      workDaysPerWeek: 5,
      workSleepOnsetMin: 23 * 60,
      workSleepEndMin: 7 * 60, // SD_w = 8.0h
      freeSleepOnsetMin: 23 * 60,
      freeSleepEndMin: 7 * 60, // SD_f = 8.0h
    });
    assert.equal(profile.msf, 3.0);
    assert.equal(profile.msfSc, 3.0);
    assert.equal(profile.socialJetlag, 0);
  });

  it('GT-03: computes 24-hour circular distance across midnight (23.5 vs 0.5 -> delta 1h, C_match ≈ 0.8333)', () => {
    const res = calculateChronotypeMatch(23.5, 0.5);
    assert.equal(res.isPartial, false);
    assert.ok(Math.abs(res.value - 5 / 6) < 0.001);
  });

  it('GT-04: clamps C_match to 0.0 when chronotype phase difference >= 6 hours', () => {
    const res = calculateChronotypeMatch(2.0, 9.0);
    assert.equal(res.value, 0);
  });

  it('GT-05: returns 0.0 safely (no NaN) for zero-norm or empty vectors', () => {
    const zeroVec = new Array<number>(384).fill(0);
    const unitVec = new Array<number>(384).fill(0);
    unitVec[0] = 1;
    assert.equal(calculateHomophilyMatch(zeroVec, unitVec), 0);
    assert.equal(calculateHomophilyMatch([], []), 0);
  });

  it('GT-06: guarantees strict symmetry and canonical scores on 6x6 realtime mood matrix', () => {
    for (const a of MOOD_DEFINITIONS) {
      assert.equal(getRealtimeMoodSynchrony(a.id, a.id), 1.0);
      for (const b of MOOD_DEFINITIONS) {
        assert.equal(
          getRealtimeMoodSynchrony(a.id, b.id),
          getRealtimeMoodSynchrony(b.id, a.id),
        );
      }
    }
    assert.equal(getRealtimeMoodSynchrony('deadline', 'chill'), 0.0);
    assert.equal(getRealtimeMoodSynchrony('deadline', 'focus'), 0.5);
    assert.equal(getRealtimeMoodSynchrony('lonely', 'healing'), 1.0);
  });

  it('GT-07: classifies DEEP_RESONANCE (>= 85%) and enforces symmetry R(A, B) === R(B, A)', () => {
    const vecA = [1, 0, 0, 0];
    const vecB = [0.9, Math.sqrt(1 - 0.81), 0, 0]; // cos = 0.90
    const evalAB = calculateResonanceScore({
      msfScA: 4.5,
      msfScB: 5.1, // delta = 0.6 -> C_match = 0.90
      vectorA: vecA,
      vectorB: vecB, // H_match = 0.90
      traitsA: { conscientiousness: 0.8, extraversion: 0.4, openness: 0.7, agreeableness: 0.8, emotionalStability: 0.6 },
      traitsB: { conscientiousness: 0.7, extraversion: 0.5, openness: 0.6, agreeableness: 0.7, emotionalStability: 0.7 },
      moodA: 'deadline',
      moodB: 'deadline',
      sharedInterests: ['lofi', 'guitar'],
    });
    const evalBA = calculateResonanceScore({
      msfScA: 5.1,
      msfScB: 4.5,
      vectorA: vecB,
      vectorB: vecA,
      traitsA: { conscientiousness: 0.7, extraversion: 0.5, openness: 0.6, agreeableness: 0.7, emotionalStability: 0.7 },
      traitsB: { conscientiousness: 0.8, extraversion: 0.4, openness: 0.7, agreeableness: 0.8, emotionalStability: 0.6 },
      moodA: 'deadline',
      moodB: 'deadline',
      sharedInterests: ['lofi', 'guitar'],
    });

    assert.equal(evalAB.tier, 'DEEP_RESONANCE');
    assert.ok(evalAB.score >= 85 && evalAB.score <= 100);
    assert.equal(evalAB.score, evalBA.score);
  });

  it('GT-08: classifies LOW_RESONANCE (< 70%) so strangers are hidden from Vibe Radar', () => {
    const vecA = [1, 0, 0];
    const vecB = [0.65, Math.sqrt(1 - 0.65 * 0.65), 0]; // cos = 0.65
    const result = calculateResonanceScore({
      msfScA: 2.0,
      msfScB: 5.0, // delta = 3h -> C_match = 0.50
      vectorA: vecA,
      vectorB: vecB, // H_match = 0.65
      traitsA: { conscientiousness: 0.9, extraversion: 0.8, openness: 0.8, agreeableness: 0.8, emotionalStability: 0.8 },
      traitsB: { conscientiousness: 0.2, extraversion: 0.2, openness: 0.2, agreeableness: 0.2, emotionalStability: 0.2 },
      moodA: 'deadline',
      moodB: 'chill', // M_realtime = 0.0
    });

    assert.equal(result.tier, 'LOW_RESONANCE');
    assert.ok(result.score < 70, `Expected < 70%, got ${result.score}`);
    assert.ok(calculatePersonalitySimilarity({ conscientiousness: 1 }, { conscientiousness: 0 }) < 1);
  });
});
