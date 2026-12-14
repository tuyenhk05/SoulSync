import {
  BIG_FIVE_WEIGHTS,
  CHRONOTYPE_GROUP_LABELS_VI,
  ChronotypeGroup,
  DEFAULT_PERSONALITY_TRAITS,
  MOOD_ALIASES,
  MOOD_COMPATIBILITY_MATRIX,
  MOOD_DEFINITIONS,
  MoodTag,
  RADAR_DEEP_RESONANCE_THRESHOLD,
  RADAR_GOOD_RESONANCE_THRESHOLD,
  RESONANCE_WEIGHTS_V2,
} from './constants';
import {
  ChronotypeInput,
  ChronotypeProfile,
  PersonalityTraits,
  ResonanceEvaluation,
  ResonanceTier,
  ResonanceWeights,
} from './types';

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

function roundTo(value: number, decimals = 4): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function circularHourDistance(hourA: number, hourB: number): number {
  const a = ((hourA % 24) + 24) % 24;
  const b = ((hourB % 24) + 24) % 24;
  const diff = Math.abs(a - b);
  return Math.min(diff, 24 - diff);
}

export function classifyChronotypeGroup(msfSc: number): ChronotypeGroup {
  const h = ((msfSc % 24) + 24) % 24;
  if (h < 3.0 || h >= 21.0) return 'EARLY_BIRD';
  if (h < 4.5) return 'INTERMEDIATE';
  if (h < 7.5) return 'NIGHT_OWL';
  return 'SHIFT_LATE';
}

/**
 * Trụ cột 1: Tính hồ sơ nhịp sinh học theo chuẩn µMCTQ (Roenneberg 2003 & Ghotbi 2020).
 * Xử lý trọn vẹn qua nửa đêm 00:00 và kiểm tra giới hạn thời lượng ngủ [2, 16] giờ.
 */
export function calculateChronotypeProfile(input: ChronotypeInput): ChronotypeProfile {
  const wd = Math.round(input.workDaysPerWeek);
  if (!Number.isInteger(wd) || wd < 0 || wd > 7) {
    throw new Error('workDaysPerWeek must be an integer between 0 and 7');
  }

  const validateMinute = (m: number, name: string) => {
    if (!Number.isFinite(m) || m < 0 || m > 1439) {
      throw new Error(`${name} must be in [0, 1439]`);
    }
  };
  validateMinute(input.workSleepOnsetMin, 'workSleepOnsetMin');
  validateMinute(input.workSleepEndMin, 'workSleepEndMin');
  validateMinute(input.freeSleepOnsetMin, 'freeSleepOnsetMin');
  validateMinute(input.freeSleepEndMin, 'freeSleepEndMin');

  const workSleepDurationHours =
    ((input.workSleepEndMin - input.workSleepOnsetMin + 1440) % 1440) / 60;
  const effectiveFreeOnset = wd === 7 ? input.workSleepOnsetMin : input.freeSleepOnsetMin;
  const effectiveFreeEnd = wd === 7 ? input.workSleepEndMin : input.freeSleepEndMin;
  const freeSleepDurationHours =
    ((effectiveFreeEnd - effectiveFreeOnset + 1440) % 1440) / 60;

  if (workSleepDurationHours < 2 || workSleepDurationHours > 16) {
    throw new Error(`workSleepDurationHours (${workSleepDurationHours}) must be within [2, 16]`);
  }
  if (freeSleepDurationHours < 2 || freeSleepDurationHours > 16) {
    throw new Error(`freeSleepDurationHours (${freeSleepDurationHours}) must be within [2, 16]`);
  }

  const weeklySleepDurationHours =
    (wd * workSleepDurationHours + (7 - wd) * freeSleepDurationHours) / 7;

  const msw = (input.workSleepOnsetMin / 60 + workSleepDurationHours / 2) % 24;
  const msf = (effectiveFreeOnset / 60 + freeSleepDurationHours / 2) % 24;

  const msfSc =
    freeSleepDurationHours > workSleepDurationHours
      ? (msf - (freeSleepDurationHours - weeklySleepDurationHours) / 2 + 24) % 24
      : msf;

  const socialJetlag = circularHourDistance(msf, msw);
  const confidence = input.usesAlarmOnFreeDays || wd === 7 ? 'LOW' : 'HIGH';

  return {
    workSleepDurationHours: roundTo(workSleepDurationHours, 4),
    freeSleepDurationHours: roundTo(freeSleepDurationHours, 4),
    weeklySleepDurationHours: roundTo(weeklySleepDurationHours, 4),
    msw: roundTo(msw, 4),
    msf: roundTo(msf, 4),
    msfSc: roundTo(msfSc, 4),
    socialJetlag: roundTo(socialJetlag, 4),
    group: classifyChronotypeGroup(msfSc),
    confidence,
  };
}

/**
 * C_match(A, B) = max(0, 1 - circularDelta(MSF_sc,A, MSF_sc,B) / 6)
 * Trả về 0.50 trung tính nếu 1 trong 2 người chưa hoàn tất µMCTQ.
 */
export function calculateChronotypeMatch(
  msfScA: number | null | undefined,
  msfScB: number | null | undefined,
): { value: number; isPartial: boolean } {
  if (msfScA === null || msfScA === undefined || msfScB === null || msfScB === undefined) {
    return { value: 0.5, isPartial: true };
  }
  const delta = circularHourDistance(msfScA, msfScB);
  return {
    value: roundTo(clamp(1 - delta / 6, 0, 1), 4),
    isPartial: false,
  };
}

/**
 * Trụ cột 2: Homophily Vector (Cosine Similarity kẹp [0, 1], chống chia 0 / NaN).
 */
export function calculateHomophilyMatch(
  vecA: readonly number[] | null | undefined,
  vecB: readonly number[] | null | undefined,
): number {
  if (!vecA?.length || !vecB?.length || vecA.length !== vecB.length) {
    return 0;
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i += 1) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) {
    return 0;
  }
  return roundTo(clamp(dot / (Math.sqrt(normA) * Math.sqrt(normB)), 0, 1), 4);
}

/**
 * Khuôn mẫu văn bản chuẩn PII-free để tạo vector 384 chiều (Parkinson 2018 & McPherson 2001).
 */
export function buildCanonicalEmbeddingInput(
  interestTags: readonly string[],
  ambientSound: string,
  recentEntries: readonly Array<{ moodTag: string; content: string }>[number][],
): string {
  const normalizedTags = [...interestTags]
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .sort()
    .join(', ');

  const top5 = recentEntries.slice(0, 5).map((entry, idx) => {
    const cleanText = entry.content.replace(/\s+/g, ' ').trim().slice(0, 240);
    return `${idx + 1}. [${normalizeMoodTag(entry.moodTag)}] ${cleanText}`;
  });

  return [
    `INTERESTS: ${normalizedTags}`,
    `AMBIENT_SOUND: ${ambientSound.trim().toLowerCase()}`,
    'RECENT_REFLECTIONS:',
    ...top5,
  ].join('\n');
}

export function normalizeMoodTag(rawMood: string): MoodTag {
  const key = rawMood.trim().toLowerCase();
  return MOOD_ALIASES[key] ?? 'chill';
}

/**
 * Trụ cột 3a: Độ tương đồng tính cách Big Five có trọng số (Laakasuo et al., 2020).
 */
export function calculatePersonalitySimilarity(
  traitsA?: Partial<PersonalityTraits> | null,
  traitsB?: Partial<PersonalityTraits> | null,
): number {
  const a: PersonalityTraits = { ...DEFAULT_PERSONALITY_TRAITS, ...(traitsA ?? {}) };
  const b: PersonalityTraits = { ...DEFAULT_PERSONALITY_TRAITS, ...(traitsB ?? {}) };

  const weightedDiff =
    BIG_FIVE_WEIGHTS.conscientiousness * Math.abs(clamp(a.conscientiousness, 0, 1) - clamp(b.conscientiousness, 0, 1)) +
    BIG_FIVE_WEIGHTS.extraversion * Math.abs(clamp(a.extraversion, 0, 1) - clamp(b.extraversion, 0, 1)) +
    BIG_FIVE_WEIGHTS.openness * Math.abs(clamp(a.openness, 0, 1) - clamp(b.openness, 0, 1)) +
    BIG_FIVE_WEIGHTS.agreeableness * Math.abs(clamp(a.agreeableness, 0, 1) - clamp(b.agreeableness, 0, 1)) +
    BIG_FIVE_WEIGHTS.emotionalStability *
      Math.abs(clamp(a.emotionalStability, 0, 1) - clamp(b.emotionalStability, 0, 1));

  return roundTo(clamp(1 - weightedDiff, 0, 1), 4);
}

/**
 * Trụ cột 3b: Ma trận tương thích tâm trạng thời gian thực đối xứng (1.0 | 0.5 | 0.0).
 */
export function getRealtimeMoodSynchrony(moodA: string, moodB: string): number {
  const a = normalizeMoodTag(moodA);
  const b = normalizeMoodTag(moodB);
  return MOOD_COMPATIBILITY_MATRIX[a][b];
}

export function classifyResonanceTier(scorePercent: number): ResonanceTier {
  if (scorePercent >= RADAR_DEEP_RESONANCE_THRESHOLD) return 'DEEP_RESONANCE';
  if (scorePercent >= RADAR_GOOD_RESONANCE_THRESHOLD) return 'GOOD_RESONANCE';
  return 'LOW_RESONANCE';
}

export interface ResonanceScoreInput {
  msfScA?: number | null;
  msfScB?: number | null;
  vectorA?: readonly number[] | null;
  vectorB?: readonly number[] | null;
  traitsA?: Partial<PersonalityTraits> | null;
  traitsB?: Partial<PersonalityTraits> | null;
  moodA: string;
  moodB: string;
  sharedInterests?: readonly string[];
}

/**
 * Công thức tổng hợp Điểm Cộng Hưởng R(A, B) theo chuẩn SoulSync Frequency Engine v2.0.
 */
export function calculateResonanceScore(
  input: ResonanceScoreInput,
  weights: ResonanceWeights = RESONANCE_WEIGHTS_V2,
): ResonanceEvaluation {
  const weightSum = weights.chronotype + weights.homophily + weights.synchrony;
  if (Math.abs(weightSum - 1) > 1e-9) {
    throw new Error(`Resonance weights must sum to 1.0, received ${weightSum}`);
  }

  const chrono = calculateChronotypeMatch(input.msfScA, input.msfScB);
  const hMatch = calculateHomophilyMatch(input.vectorA, input.vectorB);
  const pSim = calculatePersonalitySimilarity(input.traitsA, input.traitsB);
  const mRealtime = getRealtimeMoodSynchrony(input.moodA, input.moodB);
  const sMatch = roundTo(0.5 * pSim + 0.5 * mRealtime, 4);

  const rawScore =
    (weights.chronotype * chrono.value +
      weights.homophily * hMatch +
      weights.synchrony * sMatch) *
    100;
  const score = roundTo(clamp(rawScore, 0, 100), 2);
  const tier = classifyResonanceTier(score);

  const parts: string[] = [];
  if (!chrono.isPartial && chrono.value >= 0.83 && input.msfScA !== null && input.msfScA !== undefined) {
    const groupLabel = CHRONOTYPE_GROUP_LABELS_VI[classifyChronotypeGroup(input.msfScA)];
    parts.push(`Cùng ${groupLabel}`);
  }
  if (input.sharedInterests && input.sharedInterests.length > 0) {
    parts.push(`cùng thích ${input.sharedInterests.slice(0, 2).join(' & ')}`);
  }
  if (mRealtime === 1.0) {
    const moodDef = MOOD_DEFINITIONS.find((m) => m.id === normalizeMoodTag(input.moodA));
    parts.push(`đang cùng trạng thái ${moodDef?.labelVi ?? input.moodA}`);
  }

  const explainableReason =
    parts.length > 0
      ? `${parts.join(', ')}.`
      : `Tương đồng ${Math.round(score)}% về sở thích và phong cách sống.`;

  return {
    score,
    tier,
    breakdown: {
      version: weights.version,
      cMatch: chrono.value,
      hMatch,
      sMatch,
      pSim,
      mRealtime,
      isPartialChronotype: chrono.isPartial,
    },
    explainableReason,
  };
}
