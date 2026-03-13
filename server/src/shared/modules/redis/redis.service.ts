import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';
import { RedisConfig } from '../../interfaces/redis-config.interface';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly logger = new Logger('RedisService');
  private client: Redis | null = null;
  private isConnectedStatus = false;

  async init(config: RedisConfig) {
    this.client = new Redis({
      host: config.host,
      port: config.port,
      password: config.password,
      db: config.db,
      lazyConnect: true,
      retryStrategy: (times) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    });

    this.client.on('error', (err) => {
      this.isConnectedStatus = false;
      this.logger.error(`Redis connection error: ${err.message}`);
    });

    this.client.on('connect', () => {
      this.isConnectedStatus = true;
      this.logger.log('Successfully connected to Redis');
    });

    this.client.on('close', () => {
      this.isConnectedStatus = false;
    });

    try {
      await this.client.connect();
    } catch (err) {
      this.isConnectedStatus = false;
      this.logger.error(`Initial Redis connection attempt failed: ${(err as Error).message}`);
    }
  }

  getClient(): Redis | null {
    return this.client;
  }

  isConnected(): boolean {
    return this.isConnectedStatus;
  }

  async onModuleDestroy() {
    if (this.client) {
      await this.client.quit();
    }
  }
}
