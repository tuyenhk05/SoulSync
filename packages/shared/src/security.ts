/**
 * Hợp đồng JSON lỗi chuẩn hóa cho toàn bộ API SoulSync.
 * Tuyệt đối không bao gồm stack trace, SQL query hay thông tin nội bộ máy chủ.
 */
export interface ApiErrorResponse {
  statusCode: number;
  errorCode: string;
  message: string;
  path: string;
  timestamp: string;
}

/**
 * Làm sạch chuỗi đầu vào từ người dùng trước khi truyền vào RegExp (chống tấn công ReDoS).
 */
export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
