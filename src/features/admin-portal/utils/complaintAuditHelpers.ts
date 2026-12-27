import {
  ADMIN_AUDIT_CATEGORY_LABELS,
  ADMIN_COMPLAINT_STATUS_META,
  MIN_COMPLAINT_CONCLUSION_LENGTH,
} from '../constants';
import type {
  AdminAuditActorProfile,
  AdminAuditFilterState,
  AdminAuditLogDetailRecord,
  AdminComplaintActionInput,
  AdminComplaintFilterState,
  AdminComplaintRecord,
  AdminComplaintSummaryStats,
} from '../types';

function escapeCsvCell(value: string): string {
  const sanitized = /^\s*[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${sanitized.replaceAll('"', '""')}"`;
}

export function triggerCsvDownload(csvContent: string, fileName: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function paginateRecords<T>(
  records: T[],
  currentPage: number,
  pageSize: number,
): {
  items: T[];
  safePage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
} {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(records.length / safeSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startOffset = (safePage - 1) * safeSize;
  const items = records.slice(startOffset, startOffset + safeSize);

  return {
    items,
    safePage,
    totalPages,
    startIndex: records.length === 0 ? 0 : startOffset + 1,
    endIndex: Math.min(records.length, startOffset + items.length),
  };
}

export function getComplaintSummaryStats(
  complaints: AdminComplaintRecord[],
): AdminComplaintSummaryStats {
  const total = complaints.length;
  const pending = complaints.filter((item) => item.status === 'pending').length;
  const urgentPending = complaints.filter(
    (item) => item.status === 'pending' && item.priority === 'high',
  ).length;
  const inReview = complaints.filter((item) => item.status === 'in_review').length;
  const resolved = complaints.filter((item) => item.status === 'resolved').length;
  const rejected = complaints.filter((item) => item.status === 'rejected').length;
  const closedCount = resolved + rejected;
  const resolvedPercent =
    closedCount > 0 ? Math.round((resolved / closedCount) * 100) : 0;

  return {
    total,
    pending,
    urgentPending,
    inReview,
    resolved,
    resolvedPercent,
    rejected,
  };
}

export function getComplaintReasonOptions(
  complaints: AdminComplaintRecord[],
): string[] {
  const set = new Set<string>();
  for (const item of complaints) {
    set.add(item.reasonCategory);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
}

export function filterAdminComplaints(
  complaints: AdminComplaintRecord[],
  filters: AdminComplaintFilterState,
): AdminComplaintRecord[] {
  const query = filters.search.trim().toLocaleLowerCase('vi');

  return complaints.filter((item) => {
    if (filters.status !== 'all' && item.status !== filters.status) {
      return false;
    }
    if (filters.targetType !== 'all' && item.targetType !== filters.targetType) {
      return false;
    }
    if (filters.reason !== 'all' && item.reasonCategory !== filters.reason) {
      return false;
    }
    if (!query) {
      return true;
    }

    const haystack = [
      item.code,
      item.contextLabel,
      item.complainant.fullName,
      item.respondent.fullName,
      item.targetName,
      item.targetMeta,
      item.reasonCategory,
    ]
      .join(' ')
      .toLocaleLowerCase('vi');

    return haystack.includes(query);
  });
}

export function validateComplaintActionInput(
  input: AdminComplaintActionInput,
): string | null {
  const trimmed = input.conclusionNote.trim();
  if (!input.isDraft && trimmed.length < MIN_COMPLAINT_CONCLUSION_LENGTH) {
    return `Vui lòng nhập nội dung kết luận tối thiểu ${MIN_COMPLAINT_CONCLUSION_LENGTH} ký tự trước khi xác nhận.`;
  }
  if (input.decision === 'reject' && input.sanctions.length > 0) {
    return 'Không thể áp dụng chế tài khi bác bỏ khiếu nại.';
  }
  return null;
}

export function buildAdminComplaintsCsv(
  complaints: AdminComplaintRecord[],
): string {
  const header = [
    'Mã khiếu nại',
    'Ngữ cảnh',
    'Người khiếu nại',
    'Đối tượng bị khiếu nại',
    'Lý do',
    'Ngày gửi',
    'Trạng thái',
  ];

  const rows = complaints.map((item) => [
    item.code,
    item.contextLabel,
    item.complainant.fullName,
    item.targetName,
    item.reasonCategory,
    item.submittedDateLabel,
    ADMIN_COMPLAINT_STATUS_META[item.status].label,
  ]);

  return `\uFEFF${[header, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\r\n')}`;
}

export function filterAdminAuditLogs(
  logs: AdminAuditLogDetailRecord[],
  filters: AdminAuditFilterState,
): AdminAuditLogDetailRecord[] {
  const search = filters.search.trim().toLocaleLowerCase('vi');
  const actorQuery = filters.actorQuery.trim().toLocaleLowerCase('vi');
  const targetQuery = filters.targetQuery.trim().toLocaleLowerCase('vi');

  return logs.filter((item) => {
    if (filters.category !== 'all' && item.category !== filters.category) {
      return false;
    }
    if (filters.fromDate && item.occurredDateIso < filters.fromDate) {
      return false;
    }
    if (filters.toDate && item.occurredDateIso > filters.toDate) {
      return false;
    }
    if (actorQuery) {
      const actorText = `${item.actorName} ${item.actorCode}`.toLocaleLowerCase('vi');
      if (!actorText.includes(actorQuery)) {
        return false;
      }
    }
    if (targetQuery) {
      const targetText = `${item.targetCode} ${item.targetMeta}`.toLocaleLowerCase('vi');
      if (!targetText.includes(targetQuery)) {
        return false;
      }
    }
    if (search) {
      const haystack = [
        item.eventCode,
        item.actionTitle,
        item.actionDescription,
        item.actorName,
        item.actorCode,
        item.targetCode,
        item.targetMeta,
        item.ipAddress,
      ]
        .join(' ')
        .toLocaleLowerCase('vi');
      if (!haystack.includes(search)) {
        return false;
      }
    }
    return true;
  });
}

export function buildAdminAuditLogsCsv(
  logs: AdminAuditLogDetailRecord[],
): string {
  const header = [
    'Mã sự kiện',
    'Ngày',
    'Giờ (GMT+7)',
    'Tài khoản thực hiện',
    'Mã tài khoản',
    'Vai trò',
    'Nhóm nghiệp vụ',
    'Hành động',
    'Đối tượng liên quan',
    'Địa chỉ IP',
  ];

  const rows = logs.map((item) => [
    item.eventCode,
    item.dateLabel,
    item.timeLabel,
    item.actorName,
    item.actorCode,
    item.actorRole,
    ADMIN_AUDIT_CATEGORY_LABELS[item.category],
    `${item.actionTitle} — ${item.actionDescription}`,
    item.targetCode,
    item.ipAddress,
  ]);

  return `\uFEFF${[header, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\r\n')}`;
}

export function buildActorProfileCsv(
  profile: AdminAuditActorProfile,
  logs: AdminAuditLogDetailRecord[],
): string {
  const summaryRows = [
    ['Họ và tên', profile.fullName],
    ['Mã định danh', profile.accountCode],
    ['Vai trò', profile.roleLabel],
    ['Trạng thái', profile.statusLabel],
    ['Số lần cảnh cáo', `${profile.warningCount}/${profile.warningLimit}`],
    [],
  ];

  const header = ['Thời gian', 'Nhóm nghiệp vụ', 'Hành động', 'Đối tượng', 'IP'];
  const activityRows = logs.map((item) => [
    `${item.dateLabel} ${item.timeLabel}`,
    ADMIN_AUDIT_CATEGORY_LABELS[item.category],
    `${item.actionTitle} — ${item.actionDescription}`,
    item.targetCode,
    item.ipAddress,
  ]);

  return `\uFEFF${[...summaryRows, header, ...activityRows]
    .map((row) => row.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\r\n')}`;
}
