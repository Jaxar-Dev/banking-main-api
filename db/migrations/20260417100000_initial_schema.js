/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export const up = async (knex) => {
  await knex.schema.createTable('merchants', (table) => {
    table.uuid('id').primary().defaultTo(knex.fn.uuid());
    table.string('name').notNullable();
    table.string('status').notNullable().defaultTo('active');
    table.timestamp('createdAt').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('payments', (table) => {
    table.uuid('id').primary().defaultTo(knex.fn.uuid());
    table.uuid('merchantId').references('id').inTable('merchants').onDelete('CASCADE');
    table.integer('amount').notNullable();
    table.string('currency', 3).notNullable();
    table.string('status', 32).notNullable().defaultTo('created');
    table.string('captureMode', 16).notNullable();
    table.string('idempotencyKey').unique().nullable();
    table.string('providerPaymentId').nullable();
    table.timestamp('createdAt').defaultTo(knex.fn.now());
    table.timestamp('updatedAt').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('refunds', (table) => {
    table.uuid('id').primary().defaultTo(knex.fn.uuid());
    table.uuid('paymentId').references('id').inTable('payments').onDelete('CASCADE');
    table.integer('amount').notNullable();
    table.string('reason').nullable();
    table.string('status', 32).notNullable().defaultTo('pending');
    table.timestamp('createdAt').defaultTo(knex.fn.now());
  });

  await knex.schema.createTable('provider_events', (table) => {
    table.uuid('id').primary().defaultTo(knex.fn.uuid());
    table.uuid('paymentId').nullable();
    table.string('providerEventId').unique().notNullable(); // For deduplication
    table.string('eventType').notNullable();
    table.jsonb('payload').notNullable();
    table.timestamp('receivedAt').defaultTo(knex.fn.now());
    table.boolean('processed').defaultTo(false);
  });

  await knex.schema.createTable('idempotency_records', (table) => {
    table.uuid('id').primary().defaultTo(knex.fn.uuid());
    table.string('key').unique().notNullable();
    table.integer('statusCode').notNullable();
    table.jsonb('responseBody').notNullable();
    table.timestamp('createdAt').defaultTo(knex.fn.now());
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
export const down = async (knex) => {
  await knex.schema.dropTableIfExists('idempotency_records');
  await knex.schema.dropTableIfExists('provider_events');
  await knex.schema.dropTableIfExists('refunds');
  await knex.schema.dropTableIfExists('payments');
  await knex.schema.dropTableIfExists('merchants');
};
