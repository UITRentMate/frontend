import { MockHttpError } from '@/api/mockAdapter';

import type { AdminUserActionInput, AdminUserRecord } from '../types';
import { isUserLocked, validateUserActionInput } from '../utils/userHelpers';
import { createMockAdminUsers } from './mockUsersData';

class MockAdminUsersService {
  private users: AdminUserRecord[] = createMockAdminUsers();

  private idSequence = 0;

  private nextActivityId(): string {
    this.idSequence += 1;
    return `usr-act-${this.idSequence}`;
  }

  private findUserOrThrow(userId: string): AdminUserRecord {
    const found = this.users.find((item) => item.id === userId);
    if (!found) {
      throw new MockHttpError('Không tìm thấy tài khoản người dùng.', 404, 'Not Found');
    }
    return found;
  }

  reset(): void {
    this.users = createMockAdminUsers();
    this.idSequence = 0;
  }

  async getUsers(): Promise<AdminUserRecord[]> {
    return structuredClone(this.users);
  }

  async getUserById(userId: string): Promise<AdminUserRecord> {
    return structuredClone(this.findUserOrThrow(userId));
  }

  async performAction(input: AdminUserActionInput): Promise<AdminUserRecord> {
    const validationError = validateUserActionInput(input);
    if (validationError) {
      throw new MockHttpError(validationError, 422, 'Unprocessable Entity');
    }

    const user = this.findUserOrThrow(input.userId);
    const reason = input.reason.trim();
    const currentlyLocked = isUserLocked(user.status);

    if (input.mode === 'lock') {
      if (currentlyLocked) {
        throw new MockHttpError('Tài khoản này đang trong trạng thái khóa.', 409, 'Conflict');
      }
      const nextStatus = input.lockType ?? 'temp_locked_7d';
      user.status = nextStatus;
      user.lockReason = reason;
      if (user.role === 'landlord') {
        const vacantMetric = user.metrics.find((metric) => metric.id === 'vacant-rooms');
        if (vacantMetric) {
          vacantMetric.subtitle = 'Đã tự động ẩn';
          vacantMetric.tone = 'warning';
        }
      }
      user.activities.unshift({
        id: this.nextActivityId(),
        timeLabel: 'Vừa xong',
        actorLabel: 'Super Admin',
        actorTone: 'admin',
        dotTone: nextStatus === 'permanently_locked' ? 'danger' : 'warning',
        actionText: 'Admin Nguyễn Minh Tuấn đã áp dụng',
        highlightText:
          nextStatus === 'permanently_locked'
            ? 'Khóa vĩnh viễn'
            : nextStatus === 'temp_locked_review'
              ? 'Tạm khóa (Chờ duyệt)'
              : 'Tạm khóa (7 ngày)',
        detailText: `Lý do: ${reason}`,
      });
    } else if (input.mode === 'unlock') {
      if (!currentlyLocked) {
        throw new MockHttpError('Tài khoản này đang hoạt động bình thường.', 409, 'Conflict');
      }
      user.status = 'active';
      user.lockReason = undefined;
      if (user.role === 'landlord') {
        const vacantMetric = user.metrics.find((metric) => metric.id === 'vacant-rooms');
        if (vacantMetric) {
          vacantMetric.subtitle = 'Đang hiển thị';
          vacantMetric.tone = 'neutral';
        }
      }
      user.activities.unshift({
        id: this.nextActivityId(),
        timeLabel: 'Vừa xong',
        actorLabel: 'Super Admin',
        actorTone: 'admin',
        dotTone: 'success',
        actionText: 'Admin Nguyễn Minh Tuấn đã',
        highlightText: 'Mở khóa tài khoản',
        detailText: `Ghi chú: ${reason}`,
      });
    } else {
      user.warningCount += 1;
      user.activities.unshift({
        id: this.nextActivityId(),
        timeLabel: 'Vừa xong',
        actorLabel: 'Super Admin',
        actorTone: 'admin',
        dotTone: 'warning',
        actionText: 'Admin Nguyễn Minh Tuấn đã gửi',
        highlightText: 'Cảnh cáo nhắc nhở',
        detailText: `Lý do: ${reason}`,
      });
    }

    return structuredClone(user);
  }
}

export const mockAdminUsersService = new MockAdminUsersService();
