import { MockHttpError } from '@/api/mockAdapter';

import { ADMIN_COMPLAINT_SANCTION_OPTIONS } from '../constants';
import type {
  AdminComplaintActionInput,
  AdminComplaintRecord,
} from '../types';
import { validateComplaintActionInput } from '../utils/complaintAuditHelpers';
import { mockAdminAuditLogsService } from './mockAdminAuditLogsService';
import { createMockAdminComplaints } from './mockComplaintsData';

class MockAdminComplaintsService {
  private complaints: AdminComplaintRecord[] = createMockAdminComplaints();

  private idSequence = 0;

  private nextTimelineId(): string {
    this.idSequence += 1;
    return `tl-auto-${this.idSequence}`;
  }

  private findOrThrow(complaintId: string): AdminComplaintRecord {
    const found = this.complaints.find((item) => item.id === complaintId);
    if (!found) {
      throw new MockHttpError('Không tìm thấy hồ sơ khiếu nại.', 404, 'Not Found');
    }
    return found;
  }

  reset(): void {
    this.complaints = createMockAdminComplaints();
    this.idSequence = 0;
  }

  async getComplaints(): Promise<AdminComplaintRecord[]> {
    return structuredClone(this.complaints);
  }

  async getComplaintById(complaintId: string): Promise<AdminComplaintRecord> {
    return structuredClone(this.findOrThrow(complaintId));
  }

  async resolveComplaint(
    input: AdminComplaintActionInput,
  ): Promise<AdminComplaintRecord> {
    const validationError = validateComplaintActionInput(input);
    if (validationError) {
      throw new MockHttpError(validationError, 422, 'Unprocessable Entity');
    }

    const complaint = this.findOrThrow(input.complaintId);
    if (complaint.status === 'resolved' || complaint.status === 'rejected') {
      throw new MockHttpError(
        'Hồ sơ khiếu nại này đã được chốt kết luận trước đó.',
        409,
        'Conflict',
      );
    }

    const note = input.conclusionNote.trim();
    const sanctions = input.decision === 'resolve' ? [...input.sanctions] : [];

    if (input.isDraft) {
      complaint.status = 'in_review';
      complaint.resolution = {
        decision: input.decision,
        sanctions,
        conclusionNote: note,
        isDraft: true,
      };
      complaint.timeline.unshift({
        id: this.nextTimelineId(),
        timeLabel: 'Vừa lưu nháp',
        actorName: 'Admin Nguyễn Minh Tuấn',
        summary: 'Lưu bản nháp thẩm định & đề xuất phương án xử lý.',
      });
      return structuredClone(complaint);
    }

    const previousStatus = complaint.status;
    const nextStatus = input.decision === 'resolve' ? 'resolved' : 'rejected';
    complaint.status = nextStatus;
    complaint.resolution = {
      decision: input.decision,
      sanctions,
      conclusionNote: note,
      decidedBy: 'Admin Nguyễn Minh Tuấn',
      decidedAtLabel: 'Vừa xong',
      isDraft: false,
    };

    const sanctionLabels = sanctions
      .map((id) => ADMIN_COMPLAINT_SANCTION_OPTIONS.find((opt) => opt.id === id)?.label)
      .filter(Boolean)
      .join(', ');

    complaint.timeline.unshift({
      id: this.nextTimelineId(),
      timeLabel: 'Vừa xong',
      actorName: 'Admin Nguyễn Minh Tuấn',
      summary:
        nextStatus === 'resolved'
          ? `Giải quyết khiếu nại${sanctionLabels ? ` (Chế tài: ${sanctionLabels})` : ''}.`
          : 'Bác bỏ khiếu nại do chưa đủ căn cứ.',
    });

    mockAdminAuditLogsService.appendEntry({
      occurredDateIso: '2026-09-14',
      dateLabel: '14/09/2026',
      timeLabel: 'Vừa xong',
      actorId: 'actor-minh-tuan',
      actorName: 'Nguyễn Minh Tuấn',
      actorCode: '#ADM-01',
      actorRole: 'Quản trị viên',
      category: 'complaint',
      actionTitle:
        nextStatus === 'resolved' ? 'Giải quyết hồ sơ khiếu nại' : 'Bác bỏ hồ sơ khiếu nại',
      actionDescription: note,
      targetCode: `#${complaint.code}`,
      targetMeta: complaint.contextLabel,
      targetType: 'complaint',
      targetRouteId: complaint.id,
      ipAddress: '171.244.12.90',
      deviceLabel: 'Admin Console',
      changes: [
        {
          fieldLabel: 'Trạng thái khiếu nại',
          beforeValue: previousStatus === 'pending' ? 'Chờ xử lý' : 'Đang xử lý',
          afterValue: nextStatus === 'resolved' ? 'Đã giải quyết' : 'Bị từ chối',
        },
      ],
    });

    return structuredClone(complaint);
  }
}

export const mockAdminComplaintsService = new MockAdminComplaintsService();
