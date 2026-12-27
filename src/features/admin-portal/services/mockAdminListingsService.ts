import { MockHttpError } from '@/api/mockAdapter';

import type {
  AdminListingModerationInput,
  AdminListingRecord,
  AdminListingReportReviewInput,
} from '../types';
import {
  validateListingModerationInput,
  validateListingReportReviewInput,
} from '../utils/listingHelpers';
import { createMockAdminListings } from './mockListingsData';

class MockAdminListingsService {
  private listings: AdminListingRecord[] = createMockAdminListings();

  private idSequence = 0;

  private nextHistoryId(): string {
    this.idSequence += 1;
    return `lh-auto-${this.idSequence}`;
  }

  private findListingOrThrow(listingId: string): AdminListingRecord {
    const found = this.listings.find((item) => item.id === listingId);
    if (!found) {
      throw new MockHttpError('Không tìm thấy tin đăng phòng trọ.', 404, 'Not Found');
    }
    return found;
  }

  reset(): void {
    this.listings = createMockAdminListings();
    this.idSequence = 0;
  }

  async getListings(): Promise<AdminListingRecord[]> {
    return structuredClone(this.listings);
  }

  async getListingById(listingId: string): Promise<AdminListingRecord> {
    return structuredClone(this.findListingOrThrow(listingId));
  }

  async moderateListing(
    input: AdminListingModerationInput,
  ): Promise<AdminListingRecord> {
    const validationError = validateListingModerationInput(input);
    if (validationError) {
      throw new MockHttpError(validationError, 422, 'Unprocessable Entity');
    }

    const listing = this.findListingOrThrow(input.listingId);
    const reason = input.reason.trim();

    if (input.mode === 'force_hide') {
      if (listing.status === 'hidden_by_admin') {
        throw new MockHttpError(
          'Tin đăng này đã được ẩn bởi quản trị viên trước đó.',
          409,
          'Conflict',
        );
      }
      listing.status = 'hidden_by_admin';
      listing.hiddenReason = reason;
      listing.availableRoomsLabel = 'Đang tạm khóa hiển thị';
      listing.updatedAtLabel = 'Vừa cập nhật';
      listing.history.unshift({
        id: this.nextHistoryId(),
        timeLabel: 'Vừa xong',
        actorLabel: 'Super Admin',
        dotTone: 'danger',
        title: 'Cưỡng chế ẩn tin đăng',
        detail: `${reason}${input.notifyLandlord ? ' (Đã gửi thông báo tới chủ trọ).' : ''}`,
      });
    } else {
      if (listing.status !== 'hidden_by_admin') {
        throw new MockHttpError(
          'Chỉ có thể khôi phục tin đăng đang bị ẩn bởi quản trị viên.',
          409,
          'Conflict',
        );
      }
      listing.status = 'active';
      listing.hiddenReason = undefined;
      listing.availableRoomsLabel = 'Đã khôi phục hiển thị';
      listing.updatedAtLabel = 'Vừa cập nhật';
      listing.history.unshift({
        id: this.nextHistoryId(),
        timeLabel: 'Vừa xong',
        actorLabel: 'Super Admin',
        dotTone: 'success',
        title: 'Khôi phục hiển thị tin đăng',
        detail: `${reason}${input.notifyLandlord ? ' (Đã gửi thông báo tới chủ trọ).' : ''}`,
      });
    }

    return structuredClone(listing);
  }

  async reviewReport(
    input: AdminListingReportReviewInput,
  ): Promise<AdminListingRecord> {
    const validationError = validateListingReportReviewInput(input);
    if (validationError) {
      throw new MockHttpError(validationError, 422, 'Unprocessable Entity');
    }

    const listing = this.findListingOrThrow(input.listingId);
    const report = listing.reports.find((item) => item.id === input.reportId);
    if (!report) {
      throw new MockHttpError('Không tìm thấy báo cáo vi phạm tương ứng.', 404, 'Not Found');
    }
    if (report.status === 'reviewed') {
      throw new MockHttpError('Báo cáo này đã được đánh dấu rà soát.', 409, 'Conflict');
    }

    const note = input.reviewNote.trim();
    report.status = 'reviewed';
    report.reviewNote = note;
    listing.pendingReportsCount = listing.reports.filter(
      (item) => item.status === 'pending',
    ).length;
    listing.history.unshift({
      id: this.nextHistoryId(),
      timeLabel: 'Vừa xong',
      actorLabel: 'Super Admin',
      dotTone: 'info',
      title: `Đã rà soát báo cáo ${report.code}`,
      detail: note,
    });

    return structuredClone(listing);
  }
}

export const mockAdminListingsService = new MockAdminListingsService();
