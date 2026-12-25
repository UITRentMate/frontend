import { MESSAGES_PAGE_SIZE } from '@/utils/messageValidation';

import type {
  MessageAvatarTone,
  MessageAvatarToneVisualMeta,
  MessageCategoryTabOption,
} from './types';

export { MESSAGES_PAGE_SIZE };

export const MESSAGE_TEXT_MAX_LENGTH = 2000;
export const MESSAGE_ATTACHMENT_MAX_BYTES = 5 * 1024 * 1024;
export const MESSAGE_ALLOWED_IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';

export const MESSAGE_CATEGORY_TABS: readonly MessageCategoryTabOption[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'ROOM_RENTAL', label: 'Phòng trọ' },
  { value: 'ROOM_TOUR', label: 'Lịch hẹn xem phòng' },
  { value: 'ROOMMATE', label: 'Ở ghép' },
];

export const MESSAGE_AVATAR_TONE_META: Record<MessageAvatarTone, MessageAvatarToneVisualMeta> = {
  brand: {
    containerClassName: 'bg-brand-50 text-brand-500 border border-brand-100',
  },
  info: {
    containerClassName: 'bg-info-soft text-settled-text border border-info-border',
  },
  eco: {
    containerClassName: 'bg-success-soft text-secondary-600 border border-success-border',
  },
};
