import db from './db.js';

export class PaymentRepository {
  static async create(paymentData) {
    const [payment] = await db('payments').insert(paymentData).returning('*');
    return payment;
  }

  static async findById(id) {
    return db('payments').where({ id }).first();
  }

  static async updateStatus(id, status, providerPaymentId = null) {
    const updateData = { status, updatedAt: new Date() };
    if (providerPaymentId) {
      updateData.providerPaymentId = providerPaymentId;
    }
    const [payment] = await db('payments')
      .where({ id })
      .update(updateData)
      .returning('*');
    return payment;
  }

  static async findByIdempotencyKey(key) {
    return db('payments').where({ idempotencyKey: key }).first();
  }

  static async getMerchantPayments(merchantId) {
    return db('payments').where({ merchantId }).orderBy('createdAt', 'desc');
  }
}
