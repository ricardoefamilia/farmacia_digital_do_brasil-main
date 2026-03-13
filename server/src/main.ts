import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { DatabaseService } from './shared/modules/database/database.service';
import { SwaggerConfigModule } from './shared/modules/swagger/swagger.module';
import { RedisSessionModule } from './shared/modules/redis/redis-session.module';
import { CorsConfigModule } from './shared/modules/cors/cors.module';
import { LoggerConfigModule } from './shared/modules/logger/logger.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: LoggerConfigModule.createLogger(),
  });

  await RedisSessionModule.setup(app);
  SwaggerConfigModule.setup(app);
  CorsConfigModule.setup(app);

  const dbService = app.get(DatabaseService);
  const dbConfig = dbService.getConfig();
  if (dbConfig) {
    Logger.log(`Database config for ${dbConfig.database} at ${dbConfig.host} initialized.`, 'Bootstrap');
  }

  app.useGlobalPipes(new ValidationPipe({ transform: true }));

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  Logger.log(`Application is running on: http://localhost:${port}`, 'Bootstrap');
}

bootstrap();
