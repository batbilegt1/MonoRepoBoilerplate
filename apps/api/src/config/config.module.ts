import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { validateEnv } from './env.schema';

@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      // Repo-root .env is the single source of truth; a local apps/api/.env
      // (untracked) can override it for one-off local tweaks.
      envFilePath: ['.env', '../../.env'],
      validate: validateEnv,
    }),
  ],
})
export class ConfigModule {}
