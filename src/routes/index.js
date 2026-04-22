import { Router } from 'express';
import { PaymentController } from '../controllers/paymentController.js';
import { WebhookController } from '../controllers/webhookController.js';
import { idempotencyMiddleware } from '../middlewares/idempotency.js';

const router = Router();

// Infrastructure
// (Health check is already in app.js for visibility)

// Merchants (Minimal implementation)
router.post('/merchants', (req, res) => res.status(201).json({ id: '550e8400-e29b-41d4-a716-446655440000', name: req.body.name, status: 'active' }));

// Payments
router.post('/payments', idempotencyMiddleware, PaymentController.create);
router.get('/payments/:paymentId', PaymentController.get);
router.post('/payments/:paymentId/authorize', PaymentController.authorize);
router.post('/payments/:paymentId/capture', PaymentController.capture);
router.post('/payments/:paymentId/refunds', idempotencyMiddleware, PaymentController.refund);
router.post('/payments/:paymentId/cancel', PaymentController.cancel);

// Webhooks
router.post('/webhooks/provider', WebhookController.handleProviderWebhook);

export default router;
