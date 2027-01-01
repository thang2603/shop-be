import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { JwtModule } from '@nestjs/jwt';
import configuration from '../../config/configuration.js';
import { ConfigType } from '@nestjs/config';
import { UsersModule } from '../users/users.module.js';

@Module({
  imports: [
    JwtModule.registerAsync({
      global: true,
      inject: [configuration.KEY],
      useFactory: (config: ConfigType<typeof configuration>) => ({
        secret: config.jwt.secret,
        signOptions: {
          expiresIn: (config.jwt.accessExpiresIn || '15m') as any,
        },
      }),
    }),
    UsersModule,
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
