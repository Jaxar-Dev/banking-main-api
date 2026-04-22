import axios from 'axios';
import { config } from '../config/env.js';
import pino from 'pino';

const logger = pino({ level: config.logLevel });

export class ProviderClient {
  constructor() {
    this.client = axios.create({
      baseURL: config.provider.url,
      timeout: config.provider.timeout,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  async createPayment(amount, currency) {
    try {
      const { data } = await this.client.post('/provider/payments', { amount, currency });
      return data;
    } catch (err) {
      logger.error({ err }, 'Provider createPayment failed');
      throw new Error('PROVIDER_CREATE_FAILED');
    }
  }

  async authorize(providerPaymentId) {
    try {
      const { data } = await this.client.post(`/provider/payments/${providerPaymentId}/authorize`);
      return data;
    } catch (err) {
      logger.error({ err }, 'Provider authorize failed');
      throw new Error('PROVIDER_AUTH_FAILED');
    }
  }

  async capture(providerPaymentId, amount) {
    try {
      const { data } = await this.client.post(`/provider/payments/${providerPaymentId}/capture`, { amount });
      return data;
    } catch (err) {
      logger.error({ err }, 'Provider capture failed');
      throw new Error('PROVIDER_CAPTURE_FAILED');
    }
  }

  async refund(providerPaymentId, amount) {
    try {
      const { data } = await this.client.post(`/provider/payments/${providerPaymentId}/refund`, { amount });
      return data;
    } catch (err) {
      logger.error({ err }, 'Provider refund failed');
      throw new Error('PROVIDER_REFUND_FAILED');
    }
  }

  async getPayment(providerPaymentId) {
    try {
      const { data } = await this.client.get(`/provider/payments/${providerPaymentId}`);
      return data;
    } catch (err) {
      logger.error({ err, providerPaymentId }, 'Provider getPayment failed');
      throw new Error('PROVIDER_GET_FAILED');
    }
  }
}

export const providerClient = new ProviderClient();
