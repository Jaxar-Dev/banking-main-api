import db from '../repositories/db.js';
import { PaymentRepository } from '../repositories/paymentRepository.js';
import { PaymentStatus } from '../domain/paymentState.js';
import pino from 'pino';
import { config } from '../config/env.js';

const logger = pino({ level: config.logLevel });

export class WebhookHandler {
  static async handleProviderEvent(event) {
    const { id: providerEventId, paymentId, eventType, payload } = event;

    // 1. Deduplication check
    const existing = await db('provider_events').where({ providerEventId }).first();
    if (existing) {
      logger.info({ providerEventId }, 'Duplicate webhook ignored');
      return { status: 'DUPLICATE' };
    }

    // 2. Persist event
    await db('provider_events').insert({
      providerEventId,
      paymentId,
      eventType,
      payload,
      receivedAt: new Date(),
      processed: false
    });

    // 3. Process effect
    let statusToUpdate = null;
    switch (eventType) {
      case 'PAYMENT_AUTHORIZED': statusToUpdate = PaymentStatus.AUTHORIZED; break;
      case 'PAYMENT_CAPTURED': statusToUpdate = PaymentStatus.CAPTURED; break;
      case 'PAYMENT_REFUNDED': statusToUpdate = PaymentStatus.REFUNDED; break;
      case 'PAYMENT_FAILED': statusToUpdate = PaymentStatus.FAILED; break;
    }

    if (statusToUpdate && paymentId) {
      await PaymentRepository.updateStatus(paymentId, statusToUpdate);
      await db('provider_events').where({ providerEventId }).update({ processed: true });
    }

    return { status: 'PROCESSED' };
  }
}
