import { PaymentGateway, PaymentStatus } from '../models/payment.model';

export interface PaymentData {
  amount: number;
  gateway: PaymentGateway;
  orderId: number;
}

export const processPayment = async (data: PaymentData) => {
  // Mock payment processing
  // In real implementation, integrate with Stripe or Razorpay
  const success = Math.random() > 0.1; // 90% success rate for mock

  return {
    success,
    transactionId: success ? `txn_${Date.now()}` : null,
    status: success ? PaymentStatus.COMPLETED : PaymentStatus.FAILED,
  };
};

export const refundPayment = async (transactionId: string, amount: number) => {
  // Mock refund
  return { success: true, refundId: `ref_${Date.now()}` };
};