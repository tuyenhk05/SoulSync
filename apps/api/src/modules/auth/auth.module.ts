import { Body, Controller, Get, Module, Post, Req, UseGuards } from '@nestjs/common';
import { AdminGuard, AuthGuard } from './auth.guards';
import {
  AuthService,
  AuthenticatedRequest,
  AuthenticatedUser,
  LoginDto,
  RegisterDto,
} from './auth.service';

export { AdminGuard, AuthGuard } from './auth.guards';
export {
  AuthService,
  AuthenticatedRequest,
  AuthenticatedUser,
  LoginDto,
  RegisterDto,
} from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @UseGuards(AuthGuard)
  @Get('me')
  me(@Req() req: AuthenticatedRequest) {
    return this.authService.getProfile(req.user!.id);
  }

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}

@Module({
  controllers: [AuthController],
  providers: [AuthService, AuthGuard, AdminGuard],
  exports: [AuthService, AuthGuard, AdminGuard],
})
export class AuthModule {}
