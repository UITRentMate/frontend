import type { IncidentPriority, IncidentReportDraft } from './types';

export const INCIDENT_REPORT_CATEGORIES = [
  { value: 'Điện', label: 'Điện (Đèn, ổ cắm, công tắc)' },
  { value: 'Cấp thoát nước', label: 'Nước (Đường ống, bồn rửa, vệ sinh)' },
  { value: 'Cửa và khóa', label: 'Cửa và khóa an ninh' },
  { value: 'Thiết bị', label: 'Thiết bị và nội thất' },
  { value: 'Kết cấu', label: 'Tường, trần và sàn' },
  { value: 'Khác', label: 'Hạng mục khác' },
] as const;

export const INCIDENT_REPORT_PRIORITIES: ReadonlyArray<{
  value: IncidentPriority;
  label: string;
  dotClassName: string;
}> = [
  { value: 'LOW', label: 'Thấp', dotClassName: 'bg-info' },
  { value: 'MEDIUM', label: 'Trung bình', dotClassName: 'bg-warning' },
  { value: 'HIGH', label: 'Cao', dotClassName: 'bg-danger' },
];

export const INITIAL_INCIDENT_REPORT: IncidentReportDraft = {
  category: '',
  priority: 'MEDIUM',
  title: '',
  description: '',
  attachments: [],
};

export const INCIDENT_REPORT_TITLE_MIN = 5;
export const INCIDENT_REPORT_TITLE_MAX = 200;
export const INCIDENT_REPORT_DESCRIPTION_MIN = 10;
export const INCIDENT_REPORT_DESCRIPTION_MAX = 2000;
export const INCIDENT_REPORT_MAX_IMAGES = 5;
export const INCIDENT_REPORT_MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const INCIDENT_REPORT_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
