import { INestApplication, Logger } from '@nestjs/common';

export class CorsConfigModule {
  private static readonly logger = new Logger('CorsConfigModule');

  static setup(app: INestApplication): void {
    const isProduction = process.env.NODE_ENV === 'production';
    const allowedOrigins = process.env.ALLOWED_ORIGINS
      ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim()).filter(Boolean)
      : [];

    const corsOptions = {
      origin: isProduction ? allowedOrigins : true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
      credentials: true,
      maxAge: 86400,
    };

    app.enableCors(corsOptions);

    this.logger.log(`CORS configured. Mode: ${isProduction ? 'Production' : 'Development'}`);
    if (isProduction) {
      this.logger.log(`Allowed Origins: ${allowedOrigins.length > 0 ? allowedOrigins.join(', ') : 'none'}`);
    }
  }
}
