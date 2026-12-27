export type UtilitiesTab = 'meter-readings' | 'dashboard' | 'batch-issue' | 'surcharges';

export interface RoomDraftInput {
  electricValue: string;
  waterValue: string;
  electricPhoto: File | null;
  waterPhoto: File | null;
}

export interface OptionalPhotoButtonProps {
  label: string;
  file: File | null;
  disabled: boolean;
  onSelect: (file: File | null) => void;
  onError: (msg: string) => void;
}
