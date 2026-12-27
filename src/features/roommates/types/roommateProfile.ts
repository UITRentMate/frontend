import type { RoommateGender, RoommateHabit } from './roommates.types';

export interface RoommateProfileForm {
  isMatchingEnabled: boolean;
  roomStatus: 'LOOKING' | 'HAS_ROOM';
  roomName: string;
  gender: RoommateGender | '';
  budgetMin: string;
  budgetMax: string;
  areas: string[];
  moveInMonth: string;
  housingType: string;
  schoolOrWork: string;
  hometown: string;
  habits: Partial<Record<RoommateHabit, string>>;
  interests: string;
  personality: string;
  bio: string;
}

export type RoommateProfileErrors = Partial<Record<keyof RoommateProfileForm, string>>;

export interface RoommateProfileFieldsProps {
  draft: RoommateProfileForm;
  errors: RoommateProfileErrors;
  onChange: <K extends keyof RoommateProfileForm>(field: K, value: RoommateProfileForm[K]) => void;
}

export interface RoommateProfileEditorProps {
  savedProfile: RoommateProfileForm | null;
}

export interface RoommateProfilePreviewProps {
  draft: RoommateProfileForm;
}
