import type { ReactNode } from 'react';
import type {
  Amenity,
  Building,
  Room,
  RoomBuildingSummary,
  RoomContractCondition,
  RoomFilters,
  RoomLandlordSummary,
  RoomStatus,
} from '@/types/room';

export interface DistrictCountItem {
  district: string;
  count: number;
}

export type HomeDialogView =
  | { type: 'building'; building: Building }
  | { type: 'roommate' };

export interface SearchBarProps {
  filters: RoomFilters;
  districtOptions?: DistrictCountItem[];
  onApply: (next: RoomFilters) => void;
}

export interface DiscoveryRoomCardProps {
  room: Room;
  compact?: boolean;
  onHoverChange?: (room: Room | null) => void;
}

export interface BuildingCardProps {
  building: Building;
  onOpen: () => void;
}

export interface RoomGridProps {
  rooms: Room[];
  onHoverRoom?: (room: Room | null) => void;
  compact?: boolean;
}

export interface RoomStatusBadgeProps {
  status: RoomStatus;
}

export interface RoomDetailViewProps {
  room: Room;
}

export interface RoomGalleryProps {
  images: string[];
  name: string;
  totalImagesCount?: number;
}

export interface RoomInfoSectionProps {
  room: Room;
}

export interface RoomPricingCardProps {
  room: Room;
  onOpenChat?: () => void;
  onOpenScheduleTour?: () => void;
}

export interface AmenityListProps {
  title: string;
  items: Amenity[];
  totalCount?: number;
}

export interface RoomDescriptionSectionProps {
  description: string;
}

export interface RoomConditionsSectionProps {
  conditions: RoomContractCondition[];
  fallbackConditions: string[];
  houseRules: string;
}

export interface RoomMonthlyFeesSectionProps {
  room: Room;
}

export interface RoomBuildingSectionProps {
  building: RoomBuildingSummary;
  onFilterDistrict?: (district: string) => void;
}

export interface RoomLandlordSectionProps {
  landlord: RoomLandlordSummary;
  roomId: string;
  onOpenChat?: () => void;
}

export interface LandlordChatDrawerProps {
  roomId: string;
  roomCode: string;
  propertyName: string;
  landlordId: string;
  landlordName: string;
  onClose: () => void;
}

export interface TextListSectionProps {
  title: string;
  items: string[];
}

export interface HomeLogoProps {
  footer?: boolean;
}

export interface SavedRoomsDialogProps {
  onClose: () => void;
}

export interface SavedRoomsValue {
  saved: Room[];
  isSaved: (id: string) => boolean;
  toggle: (room: Room) => void;
}

export interface SavedRoomsProviderProps {
  children: ReactNode;
}
