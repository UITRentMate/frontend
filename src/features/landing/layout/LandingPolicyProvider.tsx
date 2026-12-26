import { createContext, useContext, useState } from 'react';

import { Dialog } from '@/components/ui/Dialog';

import type {
  LandingPolicyContextValue,
  LandingPolicyProviderProps,
  LandingPolicyTitle,
} from '../types';

export const LANDING_POLICIES: Readonly<Record<LandingPolicyTitle, string>> = {
  'Quy chế hoạt động':
    'RentMate kết nối người tìm phòng, bạn ở ghép và chủ nhà với thông tin minh bạch, hợp đồng rõ ràng và đối soát định mức hàng tháng.',
  'Chính sách bảo mật':
    'Thông tin tài khoản, CCCD xác minh và dữ liệu hợp đồng được bảo vệ theo tiêu chuẩn bảo mật của nền tảng.',
  'Điều khoản sử dụng':
    'Người dùng cam kết cung cấp thông tin chính xác khi đăng tin, đặt lịch xem phòng hoặc gửi yêu cầu thuê trên RentMate.',
};

const PolicyContext = createContext<LandingPolicyContextValue | null>(null);

export function useLandingPolicy(): LandingPolicyContextValue {
  const value = useContext(PolicyContext);
  if (!value) {
    throw new Error('useLandingPolicy phải nằm trong LandingPolicyProvider');
  }
  return value;
}

export function LandingPolicyProvider({ children }: LandingPolicyProviderProps) {
  const [activePolicy, setActivePolicy] = useState<LandingPolicyTitle | null>(null);

  return (
    <PolicyContext.Provider value={{ openPolicy: setActivePolicy }}>
      {children}
      {activePolicy && (
        <Dialog
          variant="landing"
          onClose={() => setActivePolicy(null)}
          title={activePolicy}
        >
          <p className="text-sm leading-relaxed text-muted">{LANDING_POLICIES[activePolicy]}</p>
        </Dialog>
      )}
    </PolicyContext.Provider>
  );
}
