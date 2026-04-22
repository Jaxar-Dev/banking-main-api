import { describe, it, expect } from 'vitest';
import { PaymentStatus, isValidTransition, calculateRefundableAmount } from '../../src/domain/paymentState.js';

describe('Payment State Machine', () => {
  describe('isValidTransition', () => {
    it('should allow transition from CREATED to AUTHORIZED', () => {
      expect(isValidTransition(PaymentStatus.CREATED, PaymentStatus.AUTHORIZED)).toBe(true);
    });

    it('should allow transition from AUTHORIZED to CAPTURED', () => {
      expect(isValidTransition(PaymentStatus.AUTHORIZED, PaymentStatus.CAPTURED)).toBe(true);
    });

    it('should NOT allow transition from CANCELLED to CAPTURED', () => {
      expect(isValidTransition(PaymentStatus.CANCELLED, PaymentStatus.CAPTURED)).toBe(false);
    });

    it('should NOT allow transition from REFUNDED to ANY status', () => {
      expect(isValidTransition(PaymentStatus.REFUNDED, PaymentStatus.AUTHORIZED)).toBe(false);
    });
  });

  describe('calculateRefundableAmount', () => {
    it('should return full captured amount if no refunds yet', () => {
      const payment = { capturedAmount: 1000 };
      expect(calculateRefundableAmount(payment, 0)).toBe(1000);
    });

    it('should return remaining amount after partial refund', () => {
      const payment = { capturedAmount: 1000 };
      expect(calculateRefundableAmount(payment, 400)).toBe(600);
    });

    it('should return 0 if fully refunded', () => {
      const payment = { capturedAmount: 1000 };
      expect(calculateRefundableAmount(payment, 1000)).toBe(0);
    });
  });
});
