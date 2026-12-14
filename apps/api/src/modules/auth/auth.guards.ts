import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { AuthService, AuthenticatedRequest, AuthenticatedUser } from './auth.service';

export type { AuthenticatedRequest, AuthenticatedUser };

/**
 * AuthGuard xác thực Bearer JWT và gắn `req.user = { id, role }` (chống IDOR).
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    await this.authService.authenticateRequest(req);
    return true;
  }
}

/**
 * RBAC Guard 2 lớp bảo vệ endpoint quản trị (/api/moderation):
 * Lớp 1: Xác thực JWT & trạng thái chưa bị khóa (`authenticateRequest` -> 401).
 * Lớp 2: Kiểm tra quyền `role === 'ADMIN'` thực tế từ DB/Store (-> 403 Forbidden).
 */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const actor = await this.authService.authenticateRequest(req);
    if (actor.role !== 'ADMIN') {
      throw new ForbiddenException(
        'Chỉ Quản trị viên (ADMIN) mới có quyền thực hiện thao tác này',
      );
    }
    return true;
  }
}
