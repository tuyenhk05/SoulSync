import { EMBEDDING_DIMENSION } from '@soulsync/shared';

/**
 * Chuyển mảng số 384 chiều thành chuỗi literal chuẩn của pgvector ('[v1,v2,...]').
 * Kiểm tra nghiêm ngặt độ dài và Number.isFinite để chống SQL Injection & lỗi NaN.
 */
export function toPgVectorLiteral(
  vector: readonly number[],
  expectedDim = EMBEDDING_DIMENSION,
): string {
  if (!Array.isArray(vector) || vector.length !== expectedDim) {
    throw new Error(
      `Invalid vector dimension: expected ${expectedDim}, received ${vector?.length ?? 0}`,
    );
  }
  const parts = new Array<string>(expectedDim);
  for (let i = 0; i < expectedDim; i += 1) {
    const val = vector[i];
    if (typeof val !== 'number' || !Number.isFinite(val)) {
      throw new Error(`Invalid vector component at index ${i}: must be a finite number`);
    }
    parts[i] = Number(val.toFixed(6)).toString();
  }
  return `[${parts.join(',')}]`;
}

/**
 * Giải mã chuỗi vector trả về từ PostgreSQL ('[0.12,0.34,...]') sang mảng number[].
 */
export function parsePgVectorLiteral(
  raw: string | readonly number[] | null | undefined,
): number[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((n) => Number(n));
  }
  if (typeof raw !== 'string') return [];
  const trimmed = raw.trim();
  if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) {
    return [];
  }
  const inner = trimmed.slice(1, -1).trim();
  if (!inner) return [];
  return inner.split(',').map((s) => {
    const num = Number(s.trim());
    return Number.isFinite(num) ? num : 0;
  });
}

export { escapeRegex } from '@soulsync/shared';
