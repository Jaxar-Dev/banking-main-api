import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import app from '../../src/app.js';
import db from '../../src/repositories/db.js';

describe('Payment API Integration', () => {
  const merchantId = '550e8400-e29b-41d4-a716-446655440000';

  it('should create a payment and persist it in DB', async () => {
    const res = await request(app)
      .post('/payments')
      .set('Idempotency-Key', 'test-key-1')
      .send({
        merchantId,
        amount: 1000,
        currency: 'EUR',
        captureMode: 'manual'
      });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('created');
    expect(res.body.id).toBeDefined();

    // Verify in DB
    const dbPayment = await db('payments').where({ id: res.body.id }).first();
    expect(dbPayment).toBeDefined();
    expect(dbPayment.amount).toBe(1000);
  });

  it('should return cached response for same idempotency key', async () => {
    const payload = {
      merchantId,
      amount: 2000,
      currency: 'USD',
      captureMode: 'manual'
    };

    const res1 = await request(app)
      .post('/payments')
      .set('Idempotency-Key', 'idemp-2')
      .send(payload);

    const res2 = await request(app)
      .post('/payments')
      .set('Idempotency-Key', 'idemp-2')
      .send(payload);

    expect(res1.status).toBe(201);
    expect(res2.status).toBe(201);
    expect(res1.body.id).toBe(res2.body.id);
  });

  it('should fail with 400 if validation fails (OpenAPI validator)', async () => {
    const res = await request(app)
      .post('/payments')
      .send({
        merchantId,
        amount: -100, // Invalid amount (schema has minimum 1)
        currency: 'INVALID' // Invalid currency pattern
      });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('BAD_REQUEST');
  });
});
