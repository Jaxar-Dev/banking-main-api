import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  logLevel: process.env.LOG_LEVEL || 'info',
  database: {
    connectionString: process.env.DATABASE_URL,
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  },
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  provider: {
    url: process.env.PROVIDER_URL || 'http://localhost:3001',
    timeout: parseInt(process.env.PROVIDER_TIMEOUT || '5000', 10),
  },
  security: {
    apiKey: process.env.API_KEY || 'local-dev-key',
  }
};
