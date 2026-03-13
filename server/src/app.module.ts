import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from './shared/modules/database/database.module';
import { RedisModule } from './shared/modules/redis/redis.module';
import { ApplicationInfoModule } from './modules/application-info/application-info.module';

@Module({
  imports: [ConfigModule.forRoot(), DatabaseModule, ApplicationInfoModule, RedisModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
