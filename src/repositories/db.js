import knex from 'knex';
import knexConfig from '../../knexfile.js';
import { config } from '../config/env.js';

const environment = config.nodeEnv === 'test' ? 'test' : 'development';
const db = knex(knexConfig[environment]);

export default db;
