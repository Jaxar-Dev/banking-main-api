import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import * as OpenApiValidator from 'express-openapi-validator';
import swaggerUi from 'swagger-ui-express';
import SwaggerParser from '@apidevtools/swagger-parser';
import pino from 'pino';
import pinoHttp from 'pino-http';
import { v4 as uuidv4 } from 'uuid';
import { config } from './config/env.js';
import { connectRedis } from './utils/redis.js';
import routes from './routes/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logger = pino({ level: config.logLevel });
const app = express();

app.use(express.json());
app.use(pinoHttp({ logger }));

// Request ID middleware
app.use((req, res, next) => {
  const requestId = req.header('X-Request-Id') || uuidv4();
  req.id = requestId;
  res.setHeader('X-Request-Id', requestId);
  next();
});

const apiSpec = path.join(__dirname, '../openapi/payments-api.yaml');

// Swagger UI Setup
const setupSwagger = async () => {
  try {
    const bundledSpec = await SwaggerParser.bundle(apiSpec);
    app.use('/docs', swaggerUi.serve, swaggerUi.setup(bundledSpec));
    logger.info('Swagger UI available at /docs');
  } catch (err) {
    logger.error('Failed to load OpenAPI spec for Swagger UI', err);
  }
};
setupSwagger();

// Health check (before validator to avoid validation)
app.get('/health', (req, res) => {
  res.json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// OpenAPI Validator
app.use(
  OpenApiValidator.middleware({
    apiSpec,
    validateRequests: true,
    validateResponses: true,
  })
);

// Connect to Redis
connectRedis().catch(err => logger.error('Redis connection failed', err));

// Routes
app.use('/', routes);

// Error handling
app.use((err, req, res, next) => {
  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  
  logger.error({ err, requestId: req.id }, 'Error handled');

  res.status(status).json({
    code,
    message: err.message || 'An unexpected error occurred',
    details: err.errors || undefined,
    requestId: req.id
  });
});

export default app;
