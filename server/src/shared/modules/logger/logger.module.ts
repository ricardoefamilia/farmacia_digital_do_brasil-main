import { WinstonModule } from 'nest-winston';
import * as winston from 'winston';
import 'winston-daily-rotate-file';
import { LoggerConfig } from '../../interfaces/logger-config.interface';

export class LoggerConfigModule {
  private static getConfig(): LoggerConfig {
    return {
      level: process.env.LOG_LEVEL || 'info',
      directory: process.env.LOG_DIRECTORY || 'logs',
      filename: process.env.LOG_FILENAME || 'application-%DATE%.log',
      maxFiles: process.env.LOG_MAX_FILES || '14d',
      enableFile: process.env.LOG_ENABLE_FILE !== 'false',
    };
  }

  static createLogger() {
    const config = this.getConfig();

    const transports: winston.transport[] = [
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.ms(),
          winston.format.colorize(),
          winston.format.printf(({ timestamp, level, message, context, ms }) => {
            const appName = process.env.APP_NAME || 'FarmaciaDigital';
            const contextName = context || 'Application';
            return `\x1b[32m[${appName}]\x1b[0m ${timestamp} ${level} \x1b[33m[${contextName}]\x1b[0m ${message} ${ms}`;
          }),
        ),
      }),
    ];

    if (config.enableFile) {
      transports.push(
        new winston.transports.DailyRotateFile({
          dirname: config.directory,
          filename: config.filename,
          datePattern: 'YYYY-MM-DD',
          zippedArchive: true,
          maxFiles: config.maxFiles,
          level: config.level,
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),
      );
    }

    return WinstonModule.createLogger({
      level: config.level,
      transports,
    });
  }
}
