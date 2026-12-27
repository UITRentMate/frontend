import type {
  BackendPropertyStatus,
  LandlordPropertyStatsDTO,
} from '@/features/landlord-properties/types';
import type { ManagedRoom, RoomStatus } from '@/features/rooms/types';

export interface ManagedProperty {
  id: string;
  name: string;
  profileCode?: string;
  updatedAtLabel?: string;
  city: string;
  district: string;
  ward: string;
  street: string;
  latitude?: number | null;
  longitude?: number | null;
  floors: number[];
  amenities: string[];
  amenityIds?: string[];
  houseRules?: string | null;
  coverImageUrl?: string | null;
  backendStatus?: BackendPropertyStatus;
  stats?: LandlordPropertyStatsDTO;
  gateMode: 'free' | 'scheduled';
  visitorRules?: string[];
  safetyRules: string[];
  quietPetRules?: string[];
  isArchived?: boolean;
}

export interface PropertyManagementData {
  properties: ManagedProperty[];
  rooms: ManagedRoom[];
}

export type PropertyFormValues = Pick<
  ManagedProperty,
  'name' | 'city' | 'district' | 'ward' | 'street' | 'amenities' | 'gateMode' | 'safetyRules'
> & {
  amenityIds?: string[];
  houseRules?: string;
  coverImageUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
};

export type PropertyFormErrors = Partial<Record<keyof PropertyFormValues, string>>;

export interface PropertySettingsValues {
  name: string;
  city: string;
  district: string;
  ward: string;
  street: string;
  latitude?: number | null;
  longitude?: number | null;
  amenities: string[];
  amenityIds?: string[];
  houseRules?: string;
  coverImageUrl?: string | null;
  gateMode: 'free' | 'scheduled';
  visitorRules: string[];
  safetyRules: string[];
  quietPetRules: string[];
  isArchived: boolean;
}

export type PropertySettingsErrors = Partial<
  Record<'name' | 'city' | 'district' | 'ward' | 'street', string>
>;

export interface UpdatePropertySettingsInput {
  propertyId: string;
  values: PropertySettingsValues;
  isDraft?: boolean;
}

export interface AddPropertyModalProps {
  isPending: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (values: PropertyFormValues) => void;
}

export interface PropertySettingsModalProps {
  property: ManagedProperty;
  rooms: ManagedRoom[];
  isPending: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (values: PropertySettingsValues) => void;
  onUploadCoverImage?: (file: File) => Promise<void>;
  onToggleArchive?: (nextArchived: boolean) => Promise<void>;
}

export interface PropertyAddressSectionProps {
  profileCode: string;
  values: PropertySettingsValues;
  errors: PropertySettingsErrors;
  isEditingAddress: boolean;
  onToggleEditAddress: () => void;
  onChange: (nextValues: PropertySettingsValues) => void;
}

export interface PropertyRulesSectionProps {
  values: PropertySettingsValues;
  onChangeGateMode: (mode: 'free' | 'scheduled') => void;
  onToggleRule: (field: 'visitorRules' | 'safetyRules' | 'quietPetRules', label: string) => void;
}

export interface PropertyArchiveSectionProps {
  occupiedCount: number;
  reservedCount: number;
  vacantCount: number;
  isArchived: boolean;
  isPending: boolean;
  error: string;
  onToggleArchive: () => void;
}

export interface PropertySelectorHeaderProps {
  property?: ManagedProperty;
  properties: ManagedProperty[];
  roomCount: number;
  vacantCount: number;
  onSelectProperty: (id: string) => void;
  onOpenSettings: () => void;
  onOpenAddProperty: () => void;
}

export interface PropertyMetricsGridProps {
  totalRooms: number;
  occupiedCount: number;
  vacantCount: number;
  reservedCount: number;
  expectedRevenue: number;
}

export interface RoomFilterToolbarProps {
  property?: ManagedProperty;
  rooms: ManagedRoom[];
  search: string;
  floor: string;
  status: RoomStatus | 'all';
  onSearchChange: (value: string) => void;
  onFloorChange: (value: string) => void;
  onStatusChange: (value: RoomStatus | 'all') => void;
  onClearFilters: () => void;
  onOpenAddRoom: () => void;
  viewMode?: 'grid' | 'list';
  onViewModeChange?: (mode: 'grid' | 'list') => void;
  onExportCsv?: () => void;
  onUnsupported: () => void;
}
