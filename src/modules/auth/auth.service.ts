import { Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import configuration from '../../config/configuration.js';
import { UsersService } from '../users/users.service.js';
import { ConfigService, ConfigType } from '@nestjs/config';
import { CreateUserDto } from '../users/dto/create-user.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  async signIn({ username, password }: { username: string; password: string }) {
    const user = await this.usersService.validateUser(username, password);
    if (!user) {
      throw new Error('Tài khoản hoặc mật khẩu không đúng');
    }

    return this.issueTokens(user.id);
  }

  async signUp(signUpDto: CreateUserDto) {
    const user = await this.usersService.create(signUpDto);

    return this.issueTokens(user.id);
  }

  private async issueTokens(userId: string) {
    const user = await this.usersService.findOneById(userId);

    const payload = {
      sub: user.id,
      role: user.role,
      username: user.username,
      fullName: user.fullName,
    };

    const refreshExpiresIn =
      this.configService.get('jwt.refreshExpiresIn') || '2d';
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload),
      this.jwtService.signAsync(payload, {
        expiresIn: refreshExpiresIn,
      }),
    ]);

    return { accessToken, refreshToken };
  }
}
