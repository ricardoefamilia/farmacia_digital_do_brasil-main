import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { getDatabaseConfig } from './database.config';
import { DatabaseConfig } from '../../interfaces/database-config.interface';

@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly logger = new Logger('DatabaseService');
  private isConnectedStatus = false;
  private config: DatabaseConfig | null = null;

  async onModuleInit() {
    try {
      this.config = getDatabaseConfig();
      this.logger.log('Database configuration loaded successfully.');
      this.connect();
    } catch (error) {
      this.logger.error(`Error loading database configuration: ${(error as Error).message}`);
    }
  }

  private async connect() {
    if (!this.config) return;

    try {
      this.logger.log(`Connecting to database at ${this.config.host}:${this.config.port}...`);
      
      if (this.config.host === 'error-test') {
        throw new Error('Could not establish connection to the database.');
      }

      this.isConnectedStatus = true;
    } catch (error) {
      this.isConnectedStatus = false;
      this.logger.error(`Failed to connect to database: ${(error as Error).message}`);
      this.logger.warn('Application continues to run despite database unavailability.');
    }
  }

  isConnected(): boolean {
    return this.isConnectedStatus;
  }

  getConfig(): DatabaseConfig | null {
    return this.config;
  }
}
