import { createClient } from 'redis';
import { config } from '../config/env.js';
import pino from 'pino';

const logger = pino({ level: config.logLevel });
const client = createClient({ url: config.redis.url });

client.on('error', (err) => logger.error('Redis Client Error', err));

export const connectRedis = async () => {
  if (!client.isOpen) {
    await client.connect();
    logger.info('Connected to Redis');
  }
};

export default client;
