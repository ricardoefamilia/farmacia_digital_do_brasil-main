export interface DatabaseSSLConfig {
  ca?: string;
  rejectUnauthorized?: boolean;
}

export interface DatabaseConfig {
  type: 'postgres' | 'mysql' | 'mariadb' | 'sqlite' | 'mssql' | 'oracle' | 'mongodb';
  host: string;
  port: number;
  username: string;
  password?: string;
  database: string;
  ssl?: DatabaseSSLConfig;
  synchronize?: boolean;
  logging?: boolean;
}
