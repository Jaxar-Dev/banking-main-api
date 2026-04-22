import { config } from './src/config/env.js';

/**
 * @type { Object.<string, import("knex").Knex.Config> }
 */
export default {
  development: {
    client: 'pg',
    connection: config.database.connectionString || {
      host: config.database.host,
      port: config.database.port,
      user: config.database.user,
      password: config.database.password,
      database: config.database.database,
    },
    migrations: {
      directory: './db/migrations',
      extension: 'js',
    },
    seeds: {
      directory: './db/seeds',
      extension: 'js',
    },
  },
  test: {
    client: 'pg',
    connection: process.env.DATABASE_URL, // Injected by Testcontainers
    migrations: {
      directory: './db/migrations',
    },
    seeds: {
      directory: './db/seeds',
    },
  }
};
