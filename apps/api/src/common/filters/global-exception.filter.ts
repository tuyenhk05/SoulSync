import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { ApiErrorResponse } from '@soulsync/shared';

interface PgLikeError {
  code?: string;
  message?: string;
}

const HTTP_STATUS_ERROR_CODES: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: 'BAD_REQUEST',
  [HttpStatus.UNAUTHORIZED]: 'UNAUTHORIZED',
  [HttpStatus.FORBIDDEN]: 'FORBIDDEN',
  [HttpStatus.NOT_FOUND]: 'NOT_FOUND',
  [HttpStatus.CONFLICT]: 'CONFLICT',
  [HttpStatus.UNPROCESSABLE_ENTITY]: 'UNPROCESSABLE_ENTITY',
  [HttpStatus.TOO_MANY_REQUESTS]: 'TOO_MANY_REQUESTS',
};

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<{
      status: (code: number) => { json: (body: ApiErrorResponse) => void };
    }>();
    const request = ctx.getRequest<{ url?: string }>();
    const safePath = (request?.url || '/').split('?')[0];

    const mapped = this.mapException(exception);

    if (mapped.statusCode >= 500) {
      this.logger.error(
        `Unhandled exception on ${safePath}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const body: ApiErrorResponse = {
      statusCode: mapped.statusCode,
      errorCode: mapped.errorCode,
      message: mapped.message,
      path: safePath,
      timestamp: new Date().toISOString(),
    };

    response.status(mapped.statusCode).json(body);
  }

  private mapException(exception: unknown): {
    statusCode: number;
    errorCode: string;
    message: string;
  } {
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const raw = exception.getResponse();
      let message = exception.message;

      if (typeof raw === 'string') {
        message = raw;
      } else if (raw && typeof raw === 'object' && 'message' in raw) {
        const rawMsg = (raw as { message?: unknown }).message;
        if (Array.isArray(rawMsg)) {
          message = rawMsg.map(String).join('; ');
        } else if (typeof rawMsg === 'string') {
          message = rawMsg;
        }
      }

      return {
        statusCode,
        errorCode: HTTP_STATUS_ERROR_CODES[statusCode] || `HTTP_${statusCode}`,
        message,
      };
    }

    const pgErr = exception as PgLikeError | null;
    if (pgErr && typeof pgErr === 'object' && typeof pgErr.code === 'string') {
      if (pgErr.code === '23505') {
        return {
          statusCode: HttpStatus.CONFLICT,
          errorCode: 'CONFLICT',
          message: 'Dữ liệu đã tồn tại trong hệ thống',
        };
      }
      if (pgErr.code === '22P02') {
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          errorCode: 'INVALID_INPUT',
          message: 'Định dạng tham số đầu vào không hợp lệ',
        };
      }
      if (pgErr.code === '23503') {
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          errorCode: 'INVALID_REFERENCE',
          message: 'Tham chiếu dữ liệu không hợp lệ hoặc không tồn tại',
        };
      }
      if (pgErr.code === 'P0001') {
        const isInnerCircleLimit = pgErr.message?.includes('INNER_CIRCLE') || pgErr.message?.includes('15');
        return {
          statusCode: HttpStatus.BAD_REQUEST,
          errorCode: 'BUSINESS_RULE_VIOLATION',
          message: isInnerCircleLimit
            ? 'Vòng tròn Thân thiết đã đạt giới hạn tối đa 15 người'
            : 'Yêu cầu vi phạm ràng buộc nghiệp vụ',
        };
      }
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      errorCode: 'INTERNAL_SERVER_ERROR',
      message: 'Đã xảy ra lỗi hệ thống, vui lòng thử lại sau',
    };
  }
}
