/**
 * Payment Status Transitions and Rules
 */

export const PaymentStatus = {
  CREATED: 'created',
  AUTHORIZED: 'authorized',
  PARTIALLY_CAPTURED: 'partially_captured',
  CAPTURED: 'captured',
  PARTIALLY_REFUNDED: 'partially_refunded',
  REFUNDED: 'refunded',
  CANCELLED: 'cancelled',
  FAILED: 'failed'
};

const VALID_TRANSITIONS = {
  [PaymentStatus.CREATED]: [
    PaymentStatus.AUTHORIZED,
    PaymentStatus.CANCELLED,
    PaymentStatus.FAILED
  ],
  [PaymentStatus.AUTHORIZED]: [
    PaymentStatus.CAPTURED,
    PaymentStatus.PARTIALLY_CAPTURED,
    PaymentStatus.CANCELLED,
    PaymentStatus.FAILED
  ],
  [PaymentStatus.PARTIALLY_CAPTURED]: [
    PaymentStatus.CAPTURED,
    PaymentStatus.PARTIALLY_CAPTURED,
    PaymentStatus.PARTIALLY_REFUNDED,
    PaymentStatus.REFUNDED
  ],
  [PaymentStatus.CAPTURED]: [
    PaymentStatus.PARTIALLY_REFUNDED,
    PaymentStatus.REFUNDED
  ],
  [PaymentStatus.PARTIALLY_REFUNDED]: [
    PaymentStatus.PARTIALLY_REFUNDED,
    PaymentStatus.REFUNDED
  ],
  [PaymentStatus.REFUNDED]: [],
  [PaymentStatus.CANCELLED]: [],
  [PaymentStatus.FAILED]: []
};

/**
 * Checks if a transition from current status to next status is valid.
 */
export const isValidTransition = (current, next) => {
  return VALID_TRANSITIONS[current]?.includes(next) || false;
};

/**
 * Business Logic for Amounts
 */
export const calculateRefundableAmount = (payment, totalRefunded) => {
  const capturedAmount = payment.capturedAmount || 0;
  return Math.max(0, capturedAmount - totalRefunded);
};

export const calculateRemainingCaptureAmount = (payment) => {
  const amount = payment.amount;
  const capturedAmount = payment.capturedAmount || 0;
  return Math.max(0, amount - capturedAmount);
};
