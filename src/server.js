import app from './app.js';
import { config } from './config/env.js';
import pino from 'pino';

const logger = pino({ level: config.logLevel });

const startServer = () => {
  app.listen(config.port, () => {
    logger.info(`Server listening on port ${config.port} in ${config.nodeEnv} mode`);
    logger.info(`Health check: http://localhost:${config.port}/health`);
    logger.info(`Documentation: http://localhost:${config.port}/docs`);
  });
};

startServer();
