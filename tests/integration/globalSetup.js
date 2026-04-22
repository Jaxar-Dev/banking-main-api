import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { RedisContainer } from '@testcontainers/redis';
import db from '../../src/repositories/db.js';

let pgContainer;
let redisContainer;

export async function setup() {
  console.log('Starting Testcontainers...');
  pgContainer = await new PostgreSqlContainer('postgres:16-alpine').start();
  redisContainer = await new RedisContainer('redis:7-alpine').start();

  process.env.DATABASE_URL = pgContainer.getConnectionUri();
  process.env.REDIS_URL = redisContainer.getConnectionUrl();
  
  console.log('Containers started. Running migrations...');
  
  // Run migrations on the test container
  // Note: We need to use the db connection established with the new DATABASE_URL
  await db.migrate.latest();
  await db.seed.run();
}

export async function teardown() {
  await db.destroy();
  await pgContainer?.stop();
  await redisContainer?.stop();
  console.log('Containers stopped.');
}
