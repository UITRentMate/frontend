import { MockHttpError } from '@/api/mockAdapter';

import type {
  AdminAuditActorProfile,
  AdminAuditLogDetailRecord,
} from '../types';
import {
  createMockAuditActors,
  createMockAuditLogs,
} from './mockAuditLogsData';

class MockAdminAuditLogsService {
  private logs: AdminAuditLogDetailRecord[] = createMockAuditLogs();

  private actors: AdminAuditActorProfile[] = createMockAuditActors();

  private idSequence = 0;

  private nextEventId(): string {
    this.idSequence += 1;
    return `aud-auto-${this.idSequence}`;
  }

  reset(): void {
    this.logs = createMockAuditLogs();
    this.actors = createMockAuditActors();
    this.idSequence = 0;
  }

  async getLogs(): Promise<AdminAuditLogDetailRecord[]> {
    return structuredClone(this.logs);
  }

  appendEntry(
    entry: Omit<AdminAuditLogDetailRecord, 'id' | 'eventCode'>,
  ): AdminAuditLogDetailRecord {
    const newRecord: AdminAuditLogDetailRecord = {
      ...entry,
      id: this.nextEventId(),
      eventCode: `EVT-${9050 + this.idSequence}`,
    };
    this.logs.unshift(newRecord);
    return structuredClone(newRecord);
  }

  async getActorDetail(actorId: string): Promise<{
    profile: AdminAuditActorProfile;
    activities: AdminAuditLogDetailRecord[];
  }> {
    const profile = this.actors.find((item) => item.actorId === actorId);
    if (!profile) {
      throw new MockHttpError('Không tìm thấy hồ sơ nhật ký tài khoản.', 404, 'Not Found');
    }
    const activities = this.logs.filter((item) => item.actorId === actorId);
    return {
      profile: structuredClone(profile),
      activities: structuredClone(activities),
    };
  }
}

export const mockAdminAuditLogsService = new MockAdminAuditLogsService();
