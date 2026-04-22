import { PaymentRepository } from '../repositories/paymentRepository.js';
import { providerClient } from '../clients/providerClient.js';
import { PaymentStatus, isValidTransition, calculateRefundableAmount } from '../domain/paymentState.js';
import db from '../repositories/db.js';

export class RefundService {
  static async refundPayment(paymentId, amount, reason) {
    const payment = await PaymentRepository.findById(paymentId);
    if (!payment) throw new Error('PAYMENT_NOT_FOUND');

    // Business rule: Check if refundable
    const totalRefunded = 0; // In a real app, sum from refunds table
    const maxRefundable = calculateRefundableAmount(payment, totalRefunded);
    
    if (amount > maxRefundable) {
      throw new Error('REFUND_AMOUNT_TOO_HIGH');
    }

    const nextStatus = amount < payment.amount ? PaymentStatus.PARTIALLY_REFUNDED : PaymentStatus.REFUNDED;

    if (!isValidTransition(payment.status, nextStatus)) {
      throw new Error(`INVALID_TRANSITION_FROM_${payment.status}_TO_${nextStatus}`);
    }

    // Provider call
    await providerClient.refund(payment.providerPaymentId, amount);

    // DB Transaction
    return await db.transaction(async (trx) => {
      const [refund] = await trx('refunds').insert({
        paymentId,
        amount,
        reason,
        status: 'succeeded'
      }).returning('*');

      await trx('payments')
        .where({ id: paymentId })
        .update({ status: nextStatus, updatedAt: new Date() });

      return refund;
    });
  }
}
