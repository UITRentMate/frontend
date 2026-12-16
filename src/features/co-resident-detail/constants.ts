import type { CoResidentMemberRole, CoResidentRecordStatus } from './types';

export const CO_RESIDENT_BADGE_LABELS: Record<CoResidentMemberRole, string> = {
  CO_RESIDENT: 'Người ở cùng',
};

export const CO_RESIDENT_ROLE_DESCRIPTIONS: Record<CoResidentMemberRole, string> = {
  CO_RESIDENT: 'Người ở cùng (Thành viên cư trú)',
};

export const CO_RESIDENT_RECORD_STATUS_LABELS: Record<CoResidentRecordStatus, string> = {
  ACTIVE: 'Đang cư trú hợp lệ',
  MOVED_OUT: 'Đã ngừng cư trú',
};

export const PHONE_MASKING_POLICY_NOTE =
  'Đã che bớt chữ số theo chính sách bảo mật thông tin nội bộ';

export const DEFAULT_AUTHORITY_SCOPE_NOTE =
  'Không nắm quyền đại diện tài chính hoặc thay đổi hợp đồng';

export const CO_RESIDENT_GOVERNANCE_CALLOUT = {
  title: 'Lưu ý về quyền hạn',
  description:
    'Theo quy định hợp đồng và chính sách RentMate, người ở cùng không thể thay mặt Chủ hợp đồng thực hiện các giao dịch tài chính, xác nhận thông tin hợp đồng, gia hạn hoặc thanh lý hợp đồng.',
} as const;
