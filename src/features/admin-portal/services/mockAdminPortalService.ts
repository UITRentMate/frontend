import { MockHttpError } from '@/api/mockAdapter';

import { MAX_INTERNAL_NOTE_LENGTH } from '../constants';
import type {
  AdminKycApplication,
  AdminPortalOverview,
  ApproveKycInput,
  RejectKycInput,
  SaveKycDraftInput,
} from '../types';
import { validateApproveKycChecklist, validateRejectKycInput } from '../utils/helpers';
import { createMockAdminPortalOverview } from './mockData';

class MockAdminPortalService {
  private overview: AdminPortalOverview = createMockAdminPortalOverview();

  private idSequence = 0;

  private nextId(prefix: string): string {
    this.idSequence += 1;
    return `${prefix}-${this.idSequence}`;
  }

  private cloneOverview(): AdminPortalOverview {
    return structuredClone(this.overview);
  }

  private findApplicationOrThrow(kycId: string): AdminKycApplication {
    const application = this.overview.kycApplications.find((item) => item.id === kycId);
    if (!application) {
      throw new MockHttpError('Không tìm thấy hồ sơ KYC tương ứng.', 404, 'Not Found');
    }
    return application;
  }

  reset(): void {
    this.overview = createMockAdminPortalOverview();
    this.idSequence = 0;
  }

  async getOverview(): Promise<AdminPortalOverview> {
    this.overview.lastSyncedLabel = 'Vừa cập nhật';
    return this.cloneOverview();
  }

  async saveDraft(input: SaveKycDraftInput): Promise<AdminPortalOverview> {
    if (input.internalNote.length > MAX_INTERNAL_NOTE_LENGTH) {
      throw new MockHttpError(
        `Ghi chú nội bộ tối đa ${MAX_INTERNAL_NOTE_LENGTH} ký tự.`,
        422,
        'Unprocessable Entity',
      );
    }

    const app = this.findApplicationOrThrow(input.kycId);
    app.checklist = { ...input.checklist };
    app.internalNote = input.internalNote.trim();
    app.reviewHistory.unshift({
      id: this.nextId('hist'),
      timeLabel: 'Vừa lưu nháp',
      actorName: 'Nguyễn Minh Tuấn (Admin)',
      summary: 'Lưu nháp tiến độ checklist và ghi chú thẩm định nội bộ.',
    });
    this.overview.lastSyncedLabel = 'Vừa cập nhật';
    return this.cloneOverview();
  }

  async approveKyc(input: ApproveKycInput): Promise<AdminPortalOverview> {
    const checklistError = validateApproveKycChecklist(input.checklist);
    if (checklistError) {
      throw new MockHttpError(checklistError, 422, 'Unprocessable Entity');
    }

    const app = this.findApplicationOrThrow(input.kycId);
    if (app.status === 'approved') {
      throw new MockHttpError(
        'Hồ sơ này đã được phê duyệt trước đó.',
        409,
        'Conflict',
      );
    }

    app.checklist = { ...input.checklist };
    app.internalNote = input.internalNote.trim();
    app.rejectionReason = undefined;
    app.status = 'approved';
    app.isOverdue = false;
    app.slaLabel = 'Đã duyệt hoàn tất';
    app.reviewHistory.unshift({
      id: this.nextId('hist'),
      timeLabel: 'Vừa phê duyệt',
      actorName: 'Nguyễn Minh Tuấn (Admin)',
      summary: `Phê duyệt KYC & nâng cấp quyền Chủ trọ (${app.roomCount} phòng).`,
    });

    this.overview.auditLogs.unshift({
      id: this.nextId('audit'),
      timeLabel: 'Vừa xong',
      actorCode: 'SA',
      actorName: 'Admin Tuấn',
      actionTitle: 'Duyệt KYC Chủ trọ',
      actionDetail: `${app.kycCode} • ${app.propertyName}`,
      targetLabel: `${app.fullName} (${app.regionLabel})`,
      status: 'success',
      statusLabel: 'Thành công',
    });

    this.overview.lastSyncedLabel = 'Vừa cập nhật';
    return this.cloneOverview();
  }

  async rejectKyc(input: RejectKycInput): Promise<AdminPortalOverview> {
    const validationError = validateRejectKycInput(input);
    if (validationError) {
      throw new MockHttpError(validationError, 422, 'Unprocessable Entity');
    }

    const app = this.findApplicationOrThrow(input.kycId);
    if (app.status === 'approved') {
      throw new MockHttpError(
        'Không thể từ chối hồ sơ đã được phê duyệt.',
        409,
        'Conflict',
      );
    }

    const trimmedReason = input.reason.trim();
    app.status = input.mode === 'needs_supplement' ? 'needs_supplement' : 'rejected';
    app.rejectionReason = trimmedReason;
    app.internalNote = input.internalNote.trim();
    app.slaLabel =
      input.mode === 'needs_supplement' ? 'Chờ ứng viên bổ sung' : 'Đã từ chối hồ sơ';
    app.reviewHistory.unshift({
      id: this.nextId('hist'),
      timeLabel: 'Vừa cập nhật',
      actorName: 'Nguyễn Minh Tuấn (Admin)',
      summary:
        input.mode === 'needs_supplement'
          ? `Yêu cầu bổ sung hồ sơ: ${trimmedReason}`
          : `Từ chối hồ sơ: ${trimmedReason}`,
    });

    this.overview.auditLogs.unshift({
      id: this.nextId('audit'),
      timeLabel: 'Vừa xong',
      actorCode: 'SA',
      actorName: 'Admin Tuấn',
      actionTitle:
        input.mode === 'needs_supplement' ? 'Yêu cầu bổ sung KYC' : 'Từ chối KYC Chủ trọ',
      actionDetail: trimmedReason,
      targetLabel: `${app.fullName} (${app.kycCode})`,
      status: input.mode === 'needs_supplement' ? 'warning' : 'danger',
      statusLabel: input.mode === 'needs_supplement' ? 'Cần bổ sung' : 'Đã từ chối',
    });

    this.overview.lastSyncedLabel = 'Vừa cập nhật';
    return this.cloneOverview();
  }
}

export const mockAdminPortalService = new MockAdminPortalService();
