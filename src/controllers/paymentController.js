import { PaymentService } from '../services/paymentService.js';
import { RefundService } from '../services/refundService.js';

export class PaymentController {
  static async create(req, res, next) {
    try {
      const payment = await PaymentService.createPayment({
        ...req.body,
        idempotencyKey: req.header('Idempotency-Key')
      });
      res.status(201).json(payment);
    } catch (err) {
      next(err);
    }
  }

  static async get(req, res, next) {
    try {
      const payment = await PaymentService.getPayment(req.params.paymentId);
      res.json(payment);
    } catch (err) {
      next(err);
    }
  }

  static async authorize(req, res, next) {
    try {
      const payment = await PaymentService.authorizePayment(req.params.paymentId);
      res.json(payment);
    } catch (err) {
      next(err);
    }
  }

  static async capture(req, res, next) {
    try {
      const payment = await PaymentService.capturePayment(req.params.paymentId, req.body.amount);
      res.json(payment);
    } catch (err) {
      next(err);
    }
  }

  static async refund(req, res, next) {
    try {
      const refund = await RefundService.refundPayment(
        req.params.paymentId,
        req.body.amount,
        req.body.reason
      );
      res.status(201).json(refund);
    } catch (err) {
      next(err);
    }
  }

  static async cancel(req, res, next) {
    try {
      const payment = await PaymentService.cancelPayment(req.params.paymentId);
      res.json(payment);
    } catch (err) {
      next(err);
    }
  }
}
