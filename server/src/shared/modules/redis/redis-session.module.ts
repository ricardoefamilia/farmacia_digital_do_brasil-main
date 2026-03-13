import { INestApplication, Logger } from '@nestjs/common';
import session from 'express-session';
import { RedisStore } from 'connect-redis';
import { RedisConfig, SessionConfig } from '../../interfaces/redis-config.interface';
import { RedisService } from './redis.service';

export class RedisSessionModule {
  private static readonly logger = new Logger('RedisSessionModule');

  static async setup(app: INestApplication): Promise<void> {
    try {
      const redisService = app.get(RedisService);
      const redisConfig: RedisConfig = {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
        password: process.env.REDIS_PASSWORD,
        db: parseInt(process.env.REDIS_DB || '0', 10),
        prefix: process.env.REDIS_PREFIX || 'farmacia-digital:',
      };

      const sessionConfig: SessionConfig = {
        secret: process.env.SESSION_SECRET || 'super-secret-key',
        name: process.env.SESSION_NAME || 'fd.sid',
        resave: false,
        saveUninitialized: false,
        cookie: {
          maxAge: parseInt(process.env.SESSION_MAX_AGE || '3600000', 10), // 1h default
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
        },
      };

      await redisService.init(redisConfig);
      const redisClient = redisService.getClient();

      if (!redisClient) {
        throw new Error('Redis client could not be initialized');
      }

      const redisStore = new RedisStore({
        client: redisClient,
        prefix: redisConfig.prefix,
      });

      app.use(
        session({
          store: redisStore,
          ...sessionConfig,
        } as any),
      );

      this.logger.log('Redis Session Store initialized');
    } catch (error) {
      this.logger.error(`Failed to initialize Redis Session Store: ${(error as Error).message}`);
      this.logger.warn('Application will continue without Redis Session support.');
    }
  }
}
