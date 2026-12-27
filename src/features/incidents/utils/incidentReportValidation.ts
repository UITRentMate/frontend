import {
  INCIDENT_REPORT_CATEGORIES,
  INCIDENT_REPORT_DESCRIPTION_MAX,
  INCIDENT_REPORT_DESCRIPTION_MIN,
  INCIDENT_REPORT_IMAGE_TYPES,
  INCIDENT_REPORT_MAX_IMAGE_BYTES,
  INCIDENT_REPORT_MAX_IMAGES,
  INCIDENT_REPORT_TITLE_MAX,
  INCIDENT_REPORT_TITLE_MIN,
} from '../incidentReportConstants';
import type { IncidentReportDraft, IncidentReportErrors } from '../types';

export function formatIncidentReportDescription(category: string, description: string): string {
  // Multipart form fields serialize line breaks as CRLF.
  const detail = description.trim().replace(/\r\n|\r|\n/g, '\r\n');
  return `Hạng mục: ${category}\r\n\r\n${detail}`;
}

export function getIncidentReportDescriptionLength(category: string, description: string): number {
  return formatIncidentReportDescription(category, description).length;
}

export function getMaxIncidentReportDescriptionInputLength(category: string): number {
  const prefixLength = `Hạng mục: ${category}\r\n\r\n`.length;
  return Math.max(INCIDENT_REPORT_DESCRIPTION_MIN, INCIDENT_REPORT_DESCRIPTION_MAX - prefixLength);
}

export function validateIncidentReportImages(files: readonly File[]): string | undefined {
  if (files.length === 0) return 'Vui lòng đính kèm ít nhất 1 ảnh hiện trường.';
  if (files.length > INCIDENT_REPORT_MAX_IMAGES) return 'Bạn chỉ có thể đính kèm tối đa 5 ảnh.';
  if (files.some((file) => !INCIDENT_REPORT_IMAGE_TYPES.includes(file.type))) {
    return 'Vui lòng chọn ảnh JPG, PNG hoặc WebP.';
  }
  if (files.some((file) => file.size === 0 || file.size > INCIDENT_REPORT_MAX_IMAGE_BYTES)) {
    return 'Mỗi ảnh phải có nội dung và dung lượng tối đa 5 MB.';
  }
}

export function validateIncidentReport(draft: IncidentReportDraft): IncidentReportErrors {
  const errors: IncidentReportErrors = {};
  const title = draft.title.trim();
  const description = draft.description.trim();

  if (!INCIDENT_REPORT_CATEGORIES.some(({ value }) => value === draft.category)) {
    errors.category = 'Vui lòng chọn hạng mục sự cố.';
  }

  if (title.length < INCIDENT_REPORT_TITLE_MIN || title.length > INCIDENT_REPORT_TITLE_MAX) {
    errors.title = 'Tiêu đề phải có từ 5 đến 200 ký tự.';
  }

  if (description.length < INCIDENT_REPORT_DESCRIPTION_MIN) {
    errors.description = 'Mô tả phải có ít nhất 10 ký tự.';
  } else if (formatIncidentReportDescription(draft.category, description).length > INCIDENT_REPORT_DESCRIPTION_MAX) {
    errors.description = 'Mô tả quá dài. Vui lòng rút gọn nội dung.';
  }

  const attachments = validateIncidentReportImages(draft.attachments);
  if (attachments) errors.attachments = attachments;
  return errors;
}
