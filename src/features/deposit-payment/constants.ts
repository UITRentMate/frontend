import type { PaymentGatewayOption } from './types';

export const DEFAULT_PAYMENT_SESSION_MINUTES = 15;

export const PAYMENT_GATEWAYS: PaymentGatewayOption[] = [
  {
    id: 'VNPAY',
    title: 'Cổng thanh toán VNPAY',
    description:
      'Quét mã VNPAY-QR, Thẻ ATM/Tài khoản ngân hàng nội địa, Thẻ quốc tế (Visa/Mastercard)',
  },
  {
    id: 'MOMO',
    title: 'Ví điện tử MoMo',
    description: 'Quét mã MoMo QR trên ứng dụng hoặc thanh toán bằng nguồn tiền ví liên kết',
    badgeText: 'MoMo',
  },
];
