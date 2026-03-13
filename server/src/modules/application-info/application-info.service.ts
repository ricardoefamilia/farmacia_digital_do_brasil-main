import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../shared/modules/database/database.service';
import { RedisService } from '../../shared/modules/redis/redis.service';
import { ApplicationInfoResponseDto } from './dto/application-info-response.dto';

@Injectable()
export class ApplicationInfoService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly redisService: RedisService,
  ) {}

  getApplicationInfo(): ApplicationInfoResponseDto {
    return {
      application: process.env.APP_NAME || 'FarmaciaDigital',
      timestamp: new Date().toISOString(),
      database: {
        connected: this.databaseService.isConnected(),
      },
      redis: {
        connected: this.redisService.isConnected(),
      },
      status: this.isAlive() ? 'UP' : 'DOWN',
    };
  }

  private isAlive(): boolean {
    return true; 
  }
}
