import { existsSync, readFileSync } from 'fs';
import { DatabaseConfig, DatabaseSSLConfig } from '../../interfaces/database-config.interface';

const loadSSLConfig = (): { ssl?: DatabaseSSLConfig } => {
  const sslCertPath = process.env.DB_SSL_CERTPATH;

  if (sslCertPath) {
    if (!existsSync(sslCertPath)) {
      throw new Error(
        `Certificado SSL não encontrado no caminho: ${sslCertPath}. ` +
          'Verifique a variável de ambiente DB_SSL_CERTPATH.',
      );
    }

    try {
      const ca = readFileSync(sslCertPath, 'utf-8');
      return {
        ssl: {
          ca,
          rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
        },
      };
    } catch (error) {
      throw new Error(
        `Erro ao ler o certificado SSL de ${sslCertPath}: ${(error as Error).message}`,
      );
    }
  }

  return {};
};

export const getDatabaseConfig = (): DatabaseConfig => {
  const sslConfig = loadSSLConfig();

  return {
    type: (process.env.DB_TYPE as 'postgres' | 'mysql' | 'mariadb' | 'sqlite' | 'mssql' | 'oracle' | 'mongodb') || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_DATABASE || 'farmacia_digital',
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    logging: process.env.DB_LOGGING === 'true',
    ...sslConfig,
  };
};
