import { EMBEDDING_DIMENSION } from './constants';

/**
 * Tính độ tương đồng Cosine trong khoảng [0, 1] cho vector sở thích 384 chiều.
 */
export function cosineSimilarity(vecA: readonly number[], vecB: readonly number[]): number {
  if (vecA.length === 0 || vecA.length !== vecB.length) {
    throw new Error('Vectors must be non-empty and have identical dimensions');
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

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Tạo vector xác định 384 chiều từ danh sách sở thích (dùng cho local dev/test khi chưa cấu hình Gemini API).
 */
export function buildDeterministicInterestVector(
  interestTags: readonly string[],
  moodTag = 'chill',
): number[] {
  const vector = new Array<number>(EMBEDDING_DIMENSION).fill(0);
  const tokens = [
    ...interestTags.map((t) => t.trim().toLowerCase()).filter(Boolean),
    `mood:${moodTag.toLowerCase()}`,
  ];

  for (const token of tokens) {
    let hash = 2166136261;
    for (let i = 0; i < token.length; i += 1) {
      hash ^= token.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    for (let offset = 0; offset < 12; offset += 1) {
      const idx = Math.abs((hash + offset * 31) % EMBEDDING_DIMENSION);
      vector[idx] += 1;
    }
  }

  const magnitude = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  if (magnitude === 0) {
    return vector;
  }
  return vector.map((v) => Number((v / magnitude).toFixed(6)));
}
