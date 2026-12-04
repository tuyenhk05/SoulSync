import { Body, Controller, Get, Headers, Injectable, Module, Post } from '@nestjs/common';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { UserProfile, buildDeterministicInterestVector, encodeGeohash } from '@soulsync/shared';
import { DatabaseService, StoredUser } from '../../common/database/database.service';

class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(4)
  password!: string;
}

class RegisterDto extends LoginDto {
  @IsString()
  @MinLength(3)
  username!: string;

  @IsOptional()
  @IsString()
  displayName?: string;
}

@Injectable()
export class AuthService {
  constructor(private readonly db: DatabaseService) {}

  toPublicProfile(user: StoredUser): UserProfile {
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      auraColor: user.auraColor,
      currentMood: user.currentMood,
      ambientSound: user.ambientSound,
      interestTags: user.interestTags,
      isRadarActive: user.isRadarActive,
      createdAt: user.createdAt,
    };
  }

  resolveUserId(headerUserId?: string): string {
    if (headerUserId && this.db.users.has(headerUserId)) {
      return headerUserId;
    }
    return 'user-me';
  }

  getProfile(userId: string): UserProfile | undefined {
    const user = this.db.users.get(userId);
    return user ? this.toPublicProfile(user) : undefined;
  }

  register(dto: RegisterDto): { user: UserProfile; accessToken: string } {
    const id = `user-${Date.now()}`;
    const newUser: StoredUser = {
      id,
      username: dto.username,
      displayName: dto.displayName || dto.username,
      email: dto.email,
      role: 'USER',
      auraColor: '#6366F1',
      currentMood: 'chill',
      ambientSound: 'rain',
      interestTags: ['lofi', 'journaling'],
      personalityVector: buildDeterministicInterestVector(['lofi', 'journaling'], 'chill'),
      geohash: encodeGeohash(10.7769, 106.7009, 7),
      isRadarActive: true,
      isBanned: false,
      createdAt: new Date().toISOString(),
    };
    this.db.users.set(id, newUser);
    return {
      user: this.toPublicProfile(newUser),
      accessToken: `demo-jwt-${id}`,
    };
  }

  login(dto: LoginDto): { user: UserProfile; accessToken: string } {
    const found = Array.from(this.db.users.values()).find((u) => u.email === dto.email)
      ?? this.db.users.get('user-me')!;
    return {
      user: this.toPublicProfile(found),
      accessToken: `demo-jwt-${found.id}`,
    };
  }
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  me(@Headers('x-user-id') userId?: string) {
    const resolved = this.authService.resolveUserId(userId);
    return this.authService.getProfile(resolved);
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
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}
