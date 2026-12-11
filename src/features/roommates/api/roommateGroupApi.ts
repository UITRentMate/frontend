import { getMockRoommateGroup, updateMockRoommateGroup } from '../services/roommateGroupMock';
import type { RoommateGroup, RoommateGroupAction, RoommateGroupMember, RoommateGroupMode } from '../types';
import { roommatesApi } from './roommatesApi';

export const roommateGroupApi = {
  isMock: roommatesApi.isMock,

  async get(mode: RoommateGroupMode, actor: RoommateGroupMember): Promise<RoommateGroup | null> {
    if (!roommatesApi.isMock) throw new Error('Quản lý nhóm ở ghép hiện có trong chế độ demo.');
    await new Promise((resolve) => setTimeout(resolve, 300));
    return getMockRoommateGroup(mode, actor);
  },

  async submit(mode: RoommateGroupMode, actor: RoommateGroupMember, action: RoommateGroupAction): Promise<RoommateGroup> {
    if (!roommatesApi.isMock) throw new Error('Quản lý nhóm ở ghép hiện có trong chế độ demo.');
    await new Promise((resolve) => setTimeout(resolve, 300));
    return updateMockRoommateGroup(mode, actor, action);
  },
};
