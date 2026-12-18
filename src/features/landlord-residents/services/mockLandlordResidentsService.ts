import type { ApiResponse } from '@/types';

import type {
  AddResidentToRoomInput,
  LandlordResidentItem,
  LandlordResidentsOverview,
  RemoveResidentInput,
} from '../types';
import {
  extractInitials,
  maskCccdNumber,
  maskPhoneNumber,
  validateAddResidentInput,
  validateRemoveResidentInput,
} from '../utils/helpers';
import { createMockLandlordResidentsOverview, recomputeResidentsSummary } from './mockData';

class MockLandlordResidentsService {
  private overview: LandlordResidentsOverview = createMockLandlordResidentsOverview();

  reset(): void {
    this.overview = createMockLandlordResidentsOverview();
  }

  private wrapResponse(message = 'Thành công'): ApiResponse<LandlordResidentsOverview> {
    const nextOverview: LandlordResidentsOverview = {
      ...this.overview,
      summary: recomputeResidentsSummary(this.overview.rooms, this.overview.residents),
      rooms: this.overview.rooms.map((room) => ({ ...room })),
      residents: this.overview.residents.map((resident) => ({ ...resident })),
      candidateDirectory: this.overview.candidateDirectory.map((candidate) => ({ ...candidate })),
    };

    return {
      success: true,
      message,
      data: nextOverview,
    };
  }

  async getOverview(): Promise<LandlordResidentsOverview> {
    return {
      ...this.overview,
      summary: recomputeResidentsSummary(this.overview.rooms, this.overview.residents),
      rooms: this.overview.rooms.map((room) => ({ ...room })),
      residents: this.overview.residents.map((resident) => ({ ...resident })),
      candidateDirectory: this.overview.candidateDirectory.map((candidate) => ({ ...candidate })),
    };
  }

  async addResidentToRoom(input: AddResidentToRoomInput): Promise<LandlordResidentsOverview> {
    const roomIndex = this.overview.rooms.findIndex((item) => item.roomCode === input.roomCode);
    const room = roomIndex >= 0 ? this.overview.rooms[roomIndex] : undefined;

    const validationError = validateAddResidentInput(input, room);
    if (validationError || !room) {
      throw Object.assign(new Error(validationError || 'Không tìm thấy phòng tiếp nhận.'), {
        statusCode: room && room.currentOccupants >= room.maxOccupants ? 422 : 400,
      });
    }

    const normalizedInputCccd = input.cccdFull.replace(/\D/g, '');
    const normalizedInputPhone = maskPhoneNumber(input.phone);
    const isDuplicateInRoom = this.overview.residents.some((existing) => {
      if (existing.roomCode !== room.roomCode) {
        return false;
      }
      const sameCccd =
        normalizedInputCccd.length >= 9 &&
        existing.cccdFull.replace(/\D/g, '') === normalizedInputCccd;
      const samePhone = existing.phone === normalizedInputPhone;
      return sameCccd || samePhone;
    });
    if (isDuplicateInRoom) {
      throw Object.assign(
        new Error(`Cư dân này đã được đăng ký lưu trú tại phòng ${room.roomCode}.`),
        { statusCode: 422 },
      );
    }

    const parsedYear = Number.parseInt(input.birthDateDisplay.split('/').pop() || '2004', 10) || 2004;
    const isVerifiedCccd = input.hasTwoSidedCccd && input.cccdFull.replace(/\D/g, '').length >= 9;

    const createdResident: LandlordResidentItem = {
      id: `res-${Date.now()}`,
      fullName: input.fullName.trim(),
      initials: extractInitials(input.fullName),
      gender: input.gender || 'Nam',
      birthYear: parsedYear,
      birthDateDisplay: input.birthDateDisplay || `01/01/${parsedYear}`,
      phone: maskPhoneNumber(input.phone),
      cccdMasked: input.cccdFull ? maskCccdNumber(input.cccdFull) : 'Chưa cập nhật',
      cccdFull: input.cccdFull.trim(),
      cccdIssuingAuthority: input.cccdIssuingAuthority || 'Cục Cảnh sát QLHC về TTXH',
      cccdVerificationStatus: isVerifiedCccd ? 'verified' : 'missing',
      cccdFrontUploaded: isVerifiedCccd,
      cccdBackUploaded: isVerifiedCccd,
      permanentAddress: input.permanentAddress.trim() || 'Chưa cập nhật địa chỉ thường trú',
      role: 'roommate',
      roleDescription: `Ở cùng ${room.holderName}`,
      roomCode: room.roomCode,
      floorNumber: room.floorNumber,
      floorLabel: room.floorLabel,
      contractCode: room.contractCode,
      moveInDateIso: input.moveInDateIso,
      isNewArrival: true,
      residenceStatus: isVerifiedCccd ? 'ready_for_batch' : 'pending_submission',
      reminderSentCount: 0,
      isCleanAccount: true,
    };

    this.overview.rooms[roomIndex] = {
      ...room,
      currentOccupants: room.currentOccupants + 1,
    };
    this.overview.residents = [createdResident, ...this.overview.residents];

    return this.getOverview();
  }

  async removeResident(input: RemoveResidentInput): Promise<LandlordResidentsOverview> {
    const error = validateRemoveResidentInput(input);
    if (error) {
      throw Object.assign(new Error(error), { statusCode: 400 });
    }

    const residentIndex = this.overview.residents.findIndex((item) => item.id === input.residentId);
    if (residentIndex === -1) {
      throw Object.assign(new Error('Không tìm thấy thông tin cư dân cần gỡ.'), {
        statusCode: 404,
      });
    }

    const resident = this.overview.residents[residentIndex];
    if (resident.role === 'contract_holder') {
      throw Object.assign(
        new Error(
          'Không thể gỡ trực tiếp Chủ hợp đồng. Vui lòng thanh lý hoặc chuyển nhượng hợp đồng trước.',
        ),
        { statusCode: 422 },
      );
    }

    this.overview.residents = this.overview.residents.filter((item) => item.id !== input.residentId);
    const roomIndex = this.overview.rooms.findIndex((room) => room.roomCode === resident.roomCode);
    if (roomIndex !== -1) {
      const currentRoom = this.overview.rooms[roomIndex];
      this.overview.rooms[roomIndex] = {
        ...currentRoom,
        currentOccupants: Math.max(0, currentRoom.currentOccupants - 1),
      };
    }

    return this.getOverview();
  }

  async remindCccd(residentId: string): Promise<LandlordResidentsOverview> {
    const index = this.overview.residents.findIndex((item) => item.id === residentId);
    if (index === -1) {
      throw Object.assign(new Error('Không tìm thấy cư dân.'), { statusCode: 404 });
    }
    const current = this.overview.residents[index];
    this.overview.residents[index] = {
      ...current,
      reminderSentCount: current.reminderSentCount + 1,
      lastRemindedAt: this.overview.todayDateIso,
    };

    return this.getOverview();
  }

  async markResidenceSubmitted(residentId: string): Promise<LandlordResidentsOverview> {
    const index = this.overview.residents.findIndex((item) => item.id === residentId);
    if (index === -1) {
      throw Object.assign(new Error('Không tìm thấy cư dân.'), { statusCode: 404 });
    }
    const current = this.overview.residents[index];
    this.overview.residents[index] = {
      ...current,
      cccdVerificationStatus: 'verified',
      cccdFrontUploaded: true,
      cccdBackUploaded: true,
      residenceStatus: 'registered',
    };

    return this.getOverview();
  }

  async wrapApiOverview(
    action: () => Promise<LandlordResidentsOverview>,
    message?: string,
  ): Promise<ApiResponse<LandlordResidentsOverview>> {
    await action();
    return this.wrapResponse(message);
  }
}

export const mockLandlordResidentsService = new MockLandlordResidentsService();
