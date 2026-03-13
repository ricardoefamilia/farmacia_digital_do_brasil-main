import { Test, TestingModule } from '@nestjs/testing';
import { ApplicationInfoService } from './application-info.service';
import { DatabaseService } from '../../shared/modules/database/database.service';
import { RedisService } from '../../shared/modules/redis/redis.service';

describe('ApplicationInfoService', () => {
  let service: ApplicationInfoService;
  let databaseService: DatabaseService;
  let redisService: RedisService;

  const mockDatabaseService = {
    isConnected: jest.fn(),
  };

  const mockRedisService = {
    isConnected: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicationInfoService,
        {
          provide: DatabaseService,
          useValue: mockDatabaseService,
        },
        {
          provide: RedisService,
          useValue: mockRedisService,
        },
      ],
    }).compile();

    service = module.get<ApplicationInfoService>(ApplicationInfoService);
    databaseService = module.get<DatabaseService>(DatabaseService);
    redisService = module.get<RedisService>(RedisService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getApplicationInfo', () => {
    it('should return info with all services connected', () => {
      mockDatabaseService.isConnected.mockReturnValue(true);
      mockRedisService.isConnected.mockReturnValue(true);
      process.env.APP_NAME = 'TestApp';

      const result = service.getApplicationInfo();

      expect(result.application).toBe('TestApp');
      expect(result.database.connected).toBe(true);
      expect(result.redis.connected).toBe(true);
      expect(result.status).toBe('UP');
      expect(result.timestamp).toBeDefined();
      expect(new Date(result.timestamp).getTime()).not.toBeNaN();
    });

    it('should return info with database disconnected', () => {
      mockDatabaseService.isConnected.mockReturnValue(false);
      mockRedisService.isConnected.mockReturnValue(true);

      const result = service.getApplicationInfo();

      expect(result.database.connected).toBe(false);
      expect(result.redis.connected).toBe(true);
      expect(result.status).toBe('UP');
    });

    it('should return info with redis disconnected', () => {
      mockDatabaseService.isConnected.mockReturnValue(true);
      mockRedisService.isConnected.mockReturnValue(false);

      const result = service.getApplicationInfo();

      expect(result.database.connected).toBe(true);
      expect(result.redis.connected).toBe(false);
    });
  });
});
