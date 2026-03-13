export interface RedisConfig {
  host: string;
  port: number;
  password?: string;
  db?: number;
  prefix: string;
}

export interface SessionConfig {
  secret: string;
  name: string;
  resave: boolean;
  saveUninitialized: boolean;
  cookie: {
    maxAge: number;
    httpOnly: boolean;
    secure: boolean;
    sameSite?: 'lax' | 'strict' | 'none';
  };
}
