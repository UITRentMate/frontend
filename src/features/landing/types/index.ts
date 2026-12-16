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

export type LandingView =
  | { kind: 'login' | 'signup' | 'invite' | 'landlord' | 'match' }
  | { kind: 'policy'; title: LandingPolicyTitle };

export interface LandingDemoContextValue {
  open: (view: LandingView) => void;
  invite: string;
  water: number | null;
}

export interface LandingDemoProviderProps {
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

export interface ProfilePreviewProps {
  draft: string;
  onInvite: () => void;
}

export interface LandlordPreviewProps {
  water: number | null;
}
