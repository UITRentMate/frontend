import { MockHttpError } from '@/api/mockAdapter';

import type {
  AddTechnicianInput,
  CompleteIncidentInput,
  CreateLandlordIncidentInput,
  IntakeIncidentInput,
  LandlordIncidentsOverview,
  LandlordIncidentTicket,
} from '../types';
import {
  formatVnd,
  recomputeIncidentsSummary,
  validateAddTechnicianInput,
  validateCompleteIncidentInput,
  validateCreateIncidentInput,
  validateIntakeIncidentInput,
} from '../utils/helpers';
import { createMockLandlordIncidentsOverview } from './mockData';

class MockLandlordIncidentsService {
  private overview: LandlordIncidentsOverview = createMockLandlordIncidentsOverview();

  private idSequence = 0;

  private nextId(prefix: string): string {
    this.idSequence += 1;
    return `${prefix}-${this.idSequence}`;
  }

  private cloneOverview(): LandlordIncidentsOverview {
    return structuredClone(this.overview);
  }

  private findTicketOrThrow(ticketId: string): LandlordIncidentTicket {
    const ticket = this.overview.tickets.find((item) => item.id === ticketId);
    if (!ticket) {
      throw new MockHttpError('Không tìm thấy phiếu sự cố tương ứng.', 404, 'Not Found');
    }
    return ticket;
  }

  private syncSummary(): void {
    this.overview.summary = recomputeIncidentsSummary(this.overview.tickets);
  }

  reset(): void {
    this.overview = createMockLandlordIncidentsOverview();
    this.idSequence = 0;
  }

  async getOverview(): Promise<LandlordIncidentsOverview> {
    return this.cloneOverview();
  }

  async createIncident(input: CreateLandlordIncidentInput): Promise<LandlordIncidentsOverview> {
    const validationError = validateCreateIncidentInput(input);
    if (validationError) {
      throw new MockHttpError(validationError, 422, 'Unprocessable Entity');
    }

    const room = this.overview.roomOptions.find((item) => item.roomCode === input.roomCode.trim());
    if (!room) {
      throw new MockHttpError('Phòng trọ được chọn không tồn tại trong cơ sở.', 404, 'Not Found');
    }

    const ticketSequence = this.overview.tickets.length + 5;
    const ticketCode = `TK-202610-${String(ticketSequence).padStart(2, '0')}`;
    const floorNumber = Number.parseInt(room.floorLabel.replace(/\D/g, ''), 10) || 1;
    const beforeMedia: LandlordIncidentTicket['beforeMedia'] = input.attachments.map((att) => ({
      id: this.nextId('media-before'),
      fileName: att.fileName,
      fileSizeLabel: att.fileSizeLabel,
      kind: att.kind,
      stage: 'before',
      url: att.url,
      capturedAtLabel: 'Vừa tạo',
    }));

    const newTicket: LandlordIncidentTicket = {
      id: this.nextId('inc'),
      ticketCode,
      roomCode: room.roomCode,
      floorNumber,
      floorLabel: room.floorLabel,
      areaLabel: room.areaLabel,
      propertyName: this.overview.propertyName,
      reporterName: room.tenantName,
      reporterPhone: room.tenantPhone,
      reportedAtLabel: 'Vừa tạo hôm nay',
      createdAtLabel: 'Hôm nay',
      sourceLabel: 'Chủ trọ lập phiếu',
      title: input.title.trim(),
      description: input.description.trim(),
      attachmentSummaryLabel:
        beforeMedia.length > 0
          ? `${String(beforeMedia.length).padStart(2, '0')} tệp hiện trường`
          : 'Chưa đính kèm ảnh/video',
      urgencyHintLabel: input.priority === 'urgent' ? 'Xử lý ngay trong ngày' : undefined,
      priority: input.priority,
      status: 'new',
      slaRemainingLabel: 'Còn 48h để tiếp nhận theo quy định',
      estimatedCostVnd: null,
      actualCostVnd: null,
      costBearer: 'undecided',
      costBearerSummaryLabel: 'Đợi thợ khảo sát',
      costLineItems: [],
      beforeMedia,
      afterMedia: [],
      timeline: [
        {
          id: this.nextId('tl'),
          timeLabel: 'Vừa tạo • Lập phiếu',
          dateShortLabel: 'Hôm nay',
          title: 'Chủ trọ chủ động tạo phiếu sửa chữa',
          description: input.title.trim(),
          completed: true,
        },
        {
          id: this.nextId('tl'),
          timeLabel: 'Tiếp nhận & Hẹn thợ',
          dateShortLabel: 'Đang chờ',
          title: 'Đang chờ điều phối kỹ thuật viên',
          description: 'Chọn thợ phụ trách và khung giờ kiểm tra.',
          completed: false,
        },
      ],
    };

    this.overview.tickets.unshift(newTicket);
    this.syncSummary();
    return this.cloneOverview();
  }

  async intakeIncident(input: IntakeIncidentInput): Promise<LandlordIncidentsOverview> {
    const validationError = validateIntakeIncidentInput(input);
    if (validationError) {
      throw new MockHttpError(validationError, 422, 'Unprocessable Entity');
    }

    const ticket = this.findTicketOrThrow(input.ticketId);
    if (ticket.status !== 'new') {
      throw new MockHttpError(
        'Chỉ phiếu ở trạng thái Mới tiếp nhận mới được lên lịch thợ.',
        409,
        'Conflict',
      );
    }

    const technician = this.overview.technicians.find((item) => item.id === input.technicianId);
    if (!input.asDraft && !technician) {
      throw new MockHttpError('Không tìm thấy kỹ thuật viên đã chọn.', 404, 'Not Found');
    }

    ticket.actionPlanNote = input.actionPlanNote.trim();
    if (input.scheduledSlotLabel.trim()) {
      ticket.scheduledSlotLabel = input.scheduledSlotLabel.trim();
    }
    if (technician) {
      ticket.technicianId = technician.id;
      ticket.technicianName = technician.name;
      ticket.technicianSpecialty = technician.specialty;
    }

    if (input.asDraft) {
      ticket.timeline.push({
        id: this.nextId('tl'),
        timeLabel: 'Lưu nháp nội bộ',
        dateShortLabel: 'Hôm nay',
        title: 'Đã lưu nháp phương án điều phối thợ',
        description: input.actionPlanNote.trim(),
        completed: true,
      });
      return this.cloneOverview();
    }

    ticket.status = 'in_progress';
    ticket.attachmentSummaryLabel = `Thợ hẹn qua: ${ticket.scheduledSlotLabel ?? 'Đã xác nhận'}`;
    ticket.costBearer = 'landlord';
    ticket.costBearerSummaryLabel = 'Chủ trọ chịu';
    ticket.timeline = ticket.timeline.map((step) => ({ ...step, completed: true }));
    ticket.timeline.push({
      id: this.nextId('tl'),
      timeLabel: 'Xác nhận tiếp nhận',
      dateShortLabel: 'Hôm nay',
      title: `Đã điều thợ ${technician?.name ?? 'kỹ thuật'} lúc ${ticket.scheduledSlotLabel}`,
      description: input.notifyTenantSms
        ? `${input.actionPlanNote.trim()} (Đã gửi SMS/Zalo cho khách)`
        : input.actionPlanNote.trim(),
      completed: true,
    });
    ticket.timeline.push({
      id: this.nextId('tl'),
      timeLabel: 'Báo xong & Quyết toán',
      dateShortLabel: 'Đang chờ',
      title: 'Chờ cập nhật ảnh sau sửa & chi phí thực tế',
      description: 'Cập nhật khi kỹ thuật viên hoàn tất thi công.',
      completed: false,
    });

    this.syncSummary();
    return this.cloneOverview();
  }

  async completeIncident(input: CompleteIncidentInput): Promise<LandlordIncidentsOverview> {
    const ticket = this.findTicketOrThrow(input.ticketId);
    if (ticket.status !== 'in_progress') {
      throw new MockHttpError(
        'Chỉ phiếu Đang xử lý mới có thể cập nhật báo xong & nghiệm thu.',
        409,
        'Conflict',
      );
    }

    const validationError = validateCompleteIncidentInput(input, ticket.afterMedia.length);
    if (validationError) {
      throw new MockHttpError(validationError, 422, 'Unprocessable Entity');
    }

    const appendedAfterPhotos: LandlordIncidentTicket['afterMedia'] = input.afterPhotos.map(
      (photo) => ({
        id: this.nextId('media-after'),
        fileName: photo.fileName,
        fileSizeLabel: photo.fileSizeLabel,
        kind: 'image',
        stage: 'after',
        url: photo.url,
        capturedAtLabel: 'Vừa cập nhật',
      }),
    );

    if (appendedAfterPhotos.length > 0) {
      ticket.afterMedia.push(...appendedAfterPhotos);
    }
    ticket.actualCostVnd = Math.round(input.actualCostVnd);
    ticket.costBearer = input.costBearer;
    ticket.costBearerSummaryLabel =
      input.costBearer === 'tenant' ? 'Khách chịu (Cộng bill kỳ sau)' : 'Chủ trọ chịu';
    ticket.technicianNote = input.messageToTenant.trim();
    ticket.costLineItems = [
      {
        id: this.nextId('cost'),
        label: 'Tổng chi phí vật tư & nhân công thực tế',
        amountVnd: Math.round(input.actualCostVnd),
      },
    ];

    if (input.asDraft) {
      ticket.timeline.push({
        id: this.nextId('tl'),
        timeLabel: 'Lưu nháp chi phí',
        dateShortLabel: 'Hôm nay',
        title: `Đã lưu nháp chi phí ${formatVnd(input.actualCostVnd)}`,
        description: 'Chưa gửi yêu cầu nghiệm thu tới khách thuê.',
        completed: true,
      });
      return this.cloneOverview();
    }

    ticket.status = 'awaiting_acceptance';
    ticket.slaRemainingLabel = 'Còn 5 ngày tự động đóng theo quy tắc UC-25';
    ticket.attachmentSummaryLabel = `Ảnh sau sửa (${ticket.afterMedia.length} ảnh)`;
    ticket.voucherCode = ticket.voucherCode ?? `#PC-${410 + this.idSequence}`;
    ticket.settlementCode = ticket.settlementCode ?? `REC-${ticket.ticketCode}`;
    ticket.timeline = ticket.timeline.map((step) => ({ ...step, completed: true }));
    ticket.timeline.push({
      id: this.nextId('tl'),
      timeLabel: 'Báo hoàn tất & Nghiệm thu',
      dateShortLabel: 'Hôm nay',
      title: `Chốt chi phí ${formatVnd(input.actualCostVnd)} (${ticket.costBearerSummaryLabel})`,
      description: input.messageToTenant.trim(),
      completed: true,
    });
    ticket.timeline.push({
      id: this.nextId('tl'),
      timeLabel: 'Chờ khách nghiệm thu',
      dateShortLabel: 'Tối đa 5 ngày',
      title: `Đang chờ ${ticket.reporterName} kiểm tra nghiệm thu trên App`,
      description: 'Tự động đóng và ghi nhận vào kỳ hóa đơn sau 5 ngày nếu không có khiếu nại.',
      completed: false,
    });

    this.syncSummary();
    return this.cloneOverview();
  }

  async remindAcceptance(ticketId: string): Promise<LandlordIncidentsOverview> {
    const ticket = this.findTicketOrThrow(ticketId);
    if (ticket.status !== 'awaiting_acceptance') {
      throw new MockHttpError(
        'Chỉ có thể nhắc duyệt đối với phiếu đang ở trạng thái Chờ nghiệm thu.',
        409,
        'Conflict',
      );
    }

    ticket.timeline.push({
      id: this.nextId('tl'),
      timeLabel: 'Gửi nhắc nghiệm thu',
      dateShortLabel: 'Vừa gửi',
      title: `Đã gửi thông báo nhắc duyệt tới ${ticket.reporterName}`,
      description: 'Hệ thống đã gửi thông báo đẩy trên App RentMate & tin nhắn Zalo.',
      completed: true,
    });

    return this.cloneOverview();
  }

  async closeBySla(ticketId: string): Promise<LandlordIncidentsOverview> {
    const ticket = this.findTicketOrThrow(ticketId);
    if (ticket.status !== 'awaiting_acceptance') {
      throw new MockHttpError(
        'Chỉ có thể đóng hồ sơ theo SLA đối với phiếu đang Chờ nghiệm thu.',
        409,
        'Conflict',
      );
    }

    ticket.status = 'closed';
    ticket.attachmentSummaryLabel = 'Nghiệm thu đạt (Đóng theo quy tắc UC-25)';
    ticket.slaRemainingLabel = 'Đã đóng & khóa hồ sơ';
    ticket.acceptanceReview = ticket.acceptanceReview ?? {
      ratingStars: 5,
      comment:
        'Hồ sơ được đóng tự động sau thời gian chờ nghiệm thu 05 ngày theo quy tắc UC-25, không ghi nhận phản hồi phát sinh.',
      reviewedAtLabel: 'Vừa khóa sổ',
      deviceLabel: 'Hệ thống UC-25 • Tự động xác nhận',
    };
    ticket.timeline = ticket.timeline.map((step) => ({ ...step, completed: true }));
    ticket.timeline.push({
      id: this.nextId('tl'),
      timeLabel: 'Khóa sổ điện tử UC-25',
      dateShortLabel: 'Xong',
      title: 'Đã đóng phiếu sự cố & chốt đối soát chi phí',
      description:
        ticket.costBearer === 'tenant'
          ? 'Chi phí sửa chữa đã được ghi nhận vào kỳ hóa đơn kế tiếp của phòng.'
          : 'Chi phí sửa chữa đã được quyết toán vào sổ chi chủ trọ.',
      completed: true,
    });

    this.syncSummary();
    return this.cloneOverview();
  }

  async addTechnician(input: AddTechnicianInput): Promise<LandlordIncidentsOverview> {
    const validationError = validateAddTechnicianInput(input);
    if (validationError) {
      throw new MockHttpError(validationError, 422, 'Unprocessable Entity');
    }

    const trimmedName = input.name.trim();
    const parts = trimmedName.split(/\s+/).filter(Boolean);
    const initials =
      parts.length >= 2
        ? `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
        : trimmedName.slice(0, 2).toUpperCase();

    this.overview.technicians.unshift({
      id: this.nextId('tech'),
      name: trimmedName,
      specialty: input.specialty.trim(),
      phone: input.phone.trim(),
      initials,
      badgeText: 'Mới thêm',
    });

    return this.cloneOverview();
  }
}

export const mockLandlordIncidentsService = new MockLandlordIncidentsService();
