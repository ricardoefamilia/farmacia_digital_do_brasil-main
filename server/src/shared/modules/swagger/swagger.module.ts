import { INestApplication, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { SwaggerConfig } from '../../interfaces/swagger-config.interface';

export class SwaggerConfigModule {
  private static readonly logger = new Logger('SwaggerModule');

  static setup(app: INestApplication): void {
    const config: SwaggerConfig = {
      title: process.env.SWAGGER_TITLE || 'Farmácia Digital do Brasil API',
      description: process.env.SWAGGER_DESCRIPTION || 'Documentação das APIs do projeto Farmácia Digital do Brasil',
      version: process.env.SWAGGER_VERSION || '0.0',
      path: process.env.SWAGGER_PATH || 'api',
      tag: process.env.SWAGGER_TAG,
    };

    const builder = new DocumentBuilder()
      .setTitle(config.title)
      .setDescription(config.description)
      .setVersion(config.version);

    if (config.tag) {
      builder.addTag(config.tag);
    }

    const options = builder.build();
    const document = SwaggerModule.createDocument(app, options);
    SwaggerModule.setup(config.path, app, document);

    this.logger.log(`Swagger documentation initialized at /${config.path}`);
  }
}
