import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const SCRYPT_PREFIX = 'scrypt';
const SALT_BYTES = 16;
const KEY_LENGTH = 64;
const MAX_PASSWORD_BYTES = 256;
const HEX_PATTERN = /^[0-9a-f]+$/i;

/**
 * Băm mật khẩu bằng thuật toán scrypt (node:crypto) kèm salt ngẫu nhiên 16 bytes.
 * Định dạng lưu trữ: `scrypt$<saltHex>$<derivedKeyHex>`
 */
export function hashPassword(plainPassword: string): string {
  if (Buffer.byteLength(plainPassword, 'utf8') > MAX_PASSWORD_BYTES) {
    throw new Error('Password exceeds maximum allowed byte length');
  }
  const salt = randomBytes(SALT_BYTES).toString('hex');
  const derivedKey = scryptSync(plainPassword, salt, KEY_LENGTH).toString('hex');
  return `${SCRYPT_PREFIX}$${salt}$${derivedKey}`;
}

/**
 * Xác thực mật khẩu đầu vào với chuỗi băm scrypt bằng `timingSafeEqual` chống timing attack.
 */
export function verifyPassword(plainPassword: string, storedHash?: string | null): boolean {
  if (
    !storedHash ||
    typeof storedHash !== 'string' ||
    Buffer.byteLength(plainPassword, 'utf8') > MAX_PASSWORD_BYTES
  ) {
    return false;
  }

  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== SCRYPT_PREFIX) {
    return false;
  }

  const [, salt, expectedHex] = parts;
  if (
    !salt ||
    !expectedHex ||
    expectedHex.length % 2 !== 0 ||
    !HEX_PATTERN.test(expectedHex)
  ) {
    return false;
  }

  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (expectedBuf.length === 0) {
    return false;
  }

  const actualBuf = scryptSync(plainPassword, salt, expectedBuf.length);
  return actualBuf.length === expectedBuf.length && timingSafeEqual(actualBuf, expectedBuf);
}
