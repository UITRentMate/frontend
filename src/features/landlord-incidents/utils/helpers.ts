import {
  MAX_ATTACHMENT_SIZE_BYTES,
  MAX_CREATE_ATTACHMENTS,
  MAX_DESCRIPTION_LENGTH,
} from '../constants';
import type {
  AddTechnicianInput,
  CompleteIncidentInput,
  CreateLandlordIncidentInput,
  IntakeIncidentInput,
  LandlordIncidentFilterTab,
  LandlordIncidentsSummary,
  LandlordIncidentTicket,
} from '../types';

export function shouldRetryIncidentQuery(failureCount: number, error: unknown): boolean {
  if (failureCount >= 1) {
    return false;
  }
  const statusCode =
    typeof error === 'object' && error !== null
      ? ((error as { statusCode?: number; response?: { status?: number } }).statusCode ??
        (error as { response?: { status?: number } }).response?.status)
      : undefined;

  if (typeof statusCode === 'number' && statusCode >= 400 && statusCode < 500) {
    return false;
  }
  return true;
}

export function formatVnd(amountVnd: number): string {
  const rounded = Math.round(amountVnd);
  const abs = Math.abs(rounded).toLocaleString('vi-VN');
  return rounded < 0 ? `-${abs} đ` : `${abs} đ`;
}

export function formatFileSizeLabel(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 KB';
  }
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Không thể đọc tệp đính kèm đã chọn.'));
      }
    };
    reader.onerror = () => reject(new Error('Không thể đọc tệp đính kèm đã chọn.'));
    reader.readAsDataURL(file);
  });
}

export function getIncidentTabCounts(
  tickets: LandlordIncidentTicket[],
): Record<LandlordIncidentFilterTab, number> {
  return {
    all: tickets.length,
    new: tickets.filter((item) => item.status === 'new').length,
    in_progress: tickets.filter((item) => item.status === 'in_progress').length,
    awaiting_acceptance: tickets.filter((item) => item.status === 'awaiting_acceptance').length,
    closed: tickets.filter((item) => item.status === 'closed').length,
  };
}

export function recomputeIncidentsSummary(
  tickets: LandlordIncidentTicket[],
): LandlordIncidentsSummary {
  const counts = getIncidentTabCounts(tickets);
  return {
    totalCount: counts.all,
    newCount: counts.new,
    inProgressCount: counts.in_progress,
    awaitingAcceptanceCount: counts.awaiting_acceptance,
    closedCount: counts.closed,
    urgentOpenCount: tickets.filter(
      (item) => item.priority === 'urgent' && item.status !== 'closed',
    ).length,
  };
}

export function filterLandlordIncidents(
  tickets: LandlordIncidentTicket[],
  activeTab: LandlordIncidentFilterTab,
  searchQuery: string,
): LandlordIncidentTicket[] {
  const query = searchQuery.trim().toLocaleLowerCase('vi');

  return tickets.filter((item) => {
    if (activeTab !== 'all' && item.status !== activeTab) {
      return false;
    }
    if (!query) {
      return true;
    }
    const haystack = [
      item.ticketCode,
      item.roomCode,
      item.title,
      item.description,
      item.reporterName,
      item.reporterPhone,
      item.technicianName ?? '',
    ]
      .join(' ')
      .toLocaleLowerCase('vi');

    return haystack.includes(query);
  });
}

export function validateCreateIncidentInput(input: CreateLandlordIncidentInput): string | null {
  if (!input.roomCode.trim()) {
    return 'Vui lòng chọn phòng trọ gặp sự cố.';
  }
  if (input.title.trim().length < 5) {
    return 'Vui lòng nhập tiêu đề sự cố tối thiểu 5 ký tự.';
  }
  if (input.description.trim().length < 10) {
    return 'Vui lòng mô tả hiện trạng sự cố tối thiểu 10 ký tự.';
  }
  if (input.description.trim().length > MAX_DESCRIPTION_LENGTH) {
    return `Mô tả hiện trạng tối đa ${MAX_DESCRIPTION_LENGTH} ký tự.`;
  }
  if (input.attachments.length > MAX_CREATE_ATTACHMENTS) {
    return `Chỉ được đính kèm tối đa ${MAX_CREATE_ATTACHMENTS} tệp hiện trường.`;
  }
  return null;
}

export function validateIntakeIncidentInput(input: IntakeIncidentInput): string | null {
  if (!input.asDraft && !input.scheduledSlotLabel.trim()) {
    return 'Vui lòng chọn hoặc nhập thời gian thợ qua sửa.';
  }
  if (!input.asDraft && !input.technicianId.trim()) {
    return 'Vui lòng chọn kỹ thuật viên phụ trách.';
  }
  if (input.actionPlanNote.trim().length < 6) {
    return 'Vui lòng nhập phương án xử lý hoặc ghi chú tối thiểu 6 ký tự.';
  }
  return null;
}

export function validateCompleteIncidentInput(
  input: CompleteIncidentInput,
  existingAfterCount = 0,
): string | null {
  if (!Number.isFinite(input.actualCostVnd) || input.actualCostVnd < 0) {
    return 'Tổng chi phí sửa chữa không hợp lệ.';
  }
  if (!input.asDraft && input.afterPhotos.length + existingAfterCount < 1) {
    return 'Vui lòng tải lên tối thiểu 01 ảnh chụp sau khi sửa xong trước khi gửi nghiệm thu.';
  }
  if (!input.asDraft && input.messageToTenant.trim().length < 6) {
    return 'Vui lòng nhập lời nhắn gửi khách kiểm tra nghiệm thu.';
  }
  return null;
}

const STRICT_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const STRICT_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export function validateIncidentMediaFile(
  file: { name: string; size: number; type: string },
  allowVideo = true,
): string | null {
  if (!allowVideo) {
    if (!STRICT_IMAGE_MIME_TYPES.has(file.type.toLowerCase())) {
      return `Tệp "${file.name}" phải là định dạng hình ảnh JPG, PNG hoặc WEBP.`;
    }
    if (file.size <= 0) {
      return `Tệp "${file.name}" không hợp lệ hoặc bị rỗng.`;
    }
    if (file.size > STRICT_IMAGE_MAX_BYTES) {
      return `Tệp "${file.name}" vượt quá dung lượng tối đa 5MB.`;
    }
    return null;
  }

  const isImage = file.type.startsWith('image/');
  const isVideo = file.type.startsWith('video/');

  if (!isImage && !isVideo) {
    return `Tệp "${file.name}" không đúng định dạng ảnh hoặc video được hỗ trợ.`;
  }

  if (file.size > MAX_ATTACHMENT_SIZE_BYTES) {
    return `Tệp "${file.name}" vượt quá dung lượng tối đa 25MB.`;
  }

  return null;
}

export function validateAddTechnicianInput(input: AddTechnicianInput): string | null {
  if (input.name.trim().length < 2) {
    return 'Vui lòng nhập tên thợ kỹ thuật.';
  }
  if (input.specialty.trim().length < 2) {
    return 'Vui lòng nhập chuyên môn của thợ (VD: Điện & Nước).';
  }
  if (!/^0\d{8,10}$/.test(input.phone.replace(/\s+/g, ''))) {
    return 'Số điện thoại thợ không hợp lệ (gồm 9–11 chữ số, bắt đầu bằng 0).';
  }
  return null;
}
