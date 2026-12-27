import { useAuth } from '@/hooks/useAuth';

import type { TenantProfile } from '../types';

export function useTenantProfile() {
  const { user, isLoading } = useAuth();
  const data: TenantProfile | undefined = user
    ? {
        fullName: user.name || 'Thành viên RentMate',
        phone: user.phoneNumber || 'Chưa cập nhật',
        email: user.email || '',
      }
    : undefined;

  return {
    data,
    isLoading,
  };
}
