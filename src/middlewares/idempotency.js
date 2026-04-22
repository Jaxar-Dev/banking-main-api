import redisClient from '../utils/redis.js';
import pino from 'pino';
import { config } from '../config/env.js';

const logger = pino({ level: config.logLevel });

export const idempotencyMiddleware = async (req, res, next) => {
  const key = req.header('Idempotency-Key');
  
  if (!key || req.method === 'GET') {
    return next();
  }

  try {
    const cachedResponse = await redisClient.get(`idempotency:${key}`);
    if (cachedResponse) {
      const { status, body } = JSON.parse(cachedResponse);
      logger.info({ key }, 'Idempotency hit');
      return res.status(status).json(body);
    }

    // Intercept res.json
    const originalJson = res.json;
    res.json = function (body) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        redisClient.set(`idempotency:${key}`, JSON.stringify({
          status: res.statusCode,
          body
        }), {
          EX: 86400 // 24 hours
        }).catch(err => logger.error('Failed to cache idempotency key', err));
      }
      return originalJson.call(this, body);
    };

    next();
  } catch (err) {
    logger.error('Idempotency middleware error', err);
    next();
  }
};
