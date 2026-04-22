import { WebhookHandler } from '../webhooks/webhookHandler.js';

export class WebhookController {
  static async handleProviderWebhook(req, res, next) {
    try {
      const result = await WebhookHandler.handleProviderEvent(req.body);
      
      if (result.status === 'PROCESSED') {
        res.status(200).json({ message: 'OK' });
      } else {
        res.status(204).send(); // Already processed
      }
    } catch (err) {
      next(err);
    }
  }
}
