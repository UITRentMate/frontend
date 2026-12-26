import type { ReactNode } from 'react';
import type { Room } from '@/types/room';

export type LandingPolicyTitle =
  | 'Quy chế hoạt động'
  | 'Chính sách bảo mật'
  | 'Điều khoản sử dụng';

export interface LandingFeature {
  icon: string;
  title: string;
  description: string;
}

export interface LandingStep {
  title: string;
  text: string;
}

export interface LandingPolicyContextValue {
  openPolicy: (title: LandingPolicyTitle) => void;
}

export interface LandingPolicyProviderProps {
  children: ReactNode;
}

export interface LandingLogoProps {
  subtitle?: boolean;
}

export interface LandingHeadingProps {
  label?: string;
  title: string;
  description: string;
  className?: string;
}

export interface LandingFeatureListProps {
  items: LandingFeature[];
  grid?: boolean;
}

export interface HeroSectionProps {
  room?: Room;
}

export interface FeaturedRoomCardProps {
  room: Room;
}

export type FeaturedRoomsState =
  | { status: 'loading' }
  | { status: 'error'; error?: unknown }
  | { status: 'success'; data: Room[] };

export interface FeaturedRoomsSectionProps {
  state: FeaturedRoomsState;
  onRetry: () => void;
}

export type TenantTabId = 'invoices' | 'meters' | 'incidents' | 'contract';

export interface TenantTabItem {
  id: TenantTabId;
  label: string;
  summary: string;
}

export interface TenantPreviewProps {
  activeTab: TenantTabId;
}
