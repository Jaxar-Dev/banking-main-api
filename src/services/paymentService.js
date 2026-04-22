import { PaymentRepository } from '../repositories/paymentRepository.js';
import { providerClient } from '../clients/providerClient.js';
import { PaymentStatus, isValidTransition } from '../domain/paymentState.js';
import pino from 'pino';
import { config } from '../config/env.js';

const logger = pino({ level: config.logLevel });

export class PaymentService {
  static async createPayment(data) {
    const { merchantId, amount, currency, captureMode, idempotencyKey } = data;

    // Check idempotency if key provided
    if (idempotencyKey) {
      const existing = await PaymentRepository.findByIdempotencyKey(idempotencyKey);
      if (existing) return existing;
    }

    // Call provider to create intent
    const providerPayment = await providerClient.createPayment(amount, currency);

    const payment = await PaymentRepository.create({
      merchantId,
      amount,
      currency,
      captureMode,
      idempotencyKey,
      status: PaymentStatus.CREATED,
      providerPaymentId: providerPayment.id
    });

    return payment;
  }

  static async authorizePayment(paymentId) {
    const payment = await PaymentRepository.findById(paymentId);
    if (!payment) throw new Error('PAYMENT_NOT_FOUND');

    if (!isValidTransition(payment.status, PaymentStatus.AUTHORIZED)) {
      throw new Error(`INVALID_TRANSITION_FROM_${payment.status}_TO_AUTHORIZED`);
    }

    // Call provider
    await providerClient.authorize(payment.providerPaymentId);

    // Update local status
    return PaymentRepository.updateStatus(paymentId, PaymentStatus.AUTHORIZED);
  }

  static async capturePayment(paymentId, amount = null) {
    const payment = await PaymentRepository.findById(paymentId);
    if (!payment) throw new Error('PAYMENT_NOT_FOUND');

    const nextStatus = amount && amount < payment.amount ? PaymentStatus.PARTIALLY_CAPTURED : PaymentStatus.CAPTURED;

    if (!isValidTransition(payment.status, nextStatus)) {
      throw new Error(`INVALID_TRANSITION_FROM_${payment.status}_TO_${nextStatus}`);
    }

    // Call provider
    await providerClient.capture(payment.providerPaymentId, amount || payment.amount);

    // Update local status
    return PaymentRepository.updateStatus(paymentId, nextStatus);
  }

  static async cancelPayment(paymentId) {
    const payment = await PaymentRepository.findById(paymentId);
    if (!payment) throw new Error('PAYMENT_NOT_FOUND');

    if (!isValidTransition(payment.status, PaymentStatus.CANCELLED)) {
      throw new Error(`INVALID_TRANSITION_FROM_${payment.status}_TO_CANCELLED`);
    }

    // Update local status
    return PaymentRepository.updateStatus(paymentId, PaymentStatus.CANCELLED);
  }

  static async getPayment(paymentId) {
    const payment = await PaymentRepository.findById(paymentId);
    if (!payment) throw new Error('PAYMENT_NOT_FOUND');
    return payment;
  }
}
