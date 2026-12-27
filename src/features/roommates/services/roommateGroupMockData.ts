import {
  ROOMMATE_GROUP_CAPACITY,
  ROOMMATE_GROUP_FULL_SAMPLE_CODE,
  ROOMMATE_GROUP_JOINABLE_SAMPLE_CODE,
} from '../groupConstants';
import type { RoommateGroup, RoommateGroupMember } from '../types';

const JOINABLE_LEADER: RoommateGroupMember = {
  id: 'mock-group-leader-linh',
  name: 'Phạm Khánh Linh',
  affiliation: 'ĐH Khoa học Tự nhiên · Quận 5',
};
const DEMO_MEMBER: RoommateGroupMember = {
  id: 'mock-group-member-bao',
  name: 'Trần Quốc Bảo',
  affiliation: 'ĐH Bách Khoa TP.HCM · Quận 10',
};

export function makeMockAccountGroups(): RoommateGroup[] {
  return [{
    code: ROOMMATE_GROUP_JOINABLE_SAMPLE_CODE,
    name: 'Nhóm sinh viên tìm phòng Quận 5',
    area: 'Quận 5, TP.HCM',
    budget: '3000000',
    goal: 'Tìm phòng gần trường, ưu tiên nơi yên tĩnh và có chỗ để xe.',
    leaderId: JOINABLE_LEADER.id,
    createdAt: '2027-03-18T00:00:00.000Z',
    capacity: ROOMMATE_GROUP_CAPACITY,
    members: [JOINABLE_LEADER],
    messages: [],
  }, {
    code: ROOMMATE_GROUP_FULL_SAMPLE_CODE,
    name: 'Nhóm ghép phòng Quận 10 · AG-302',
    area: 'Quận 10, TP.HCM',
    budget: '3500000',
    goal: 'Tìm phòng Studio gần trường, ưu tiên Quận 10, chi phí hợp lý.',
    leaderId: DEMO_MEMBER.id,
    createdAt: '2027-03-15T00:00:00.000Z',
    capacity: 2,
    members: [DEMO_MEMBER, JOINABLE_LEADER],
    messages: [],
  }];
}

export function makeMockDemoGroup(actor: RoommateGroupMember): RoommateGroup {
  const group = makeMockAccountGroups()[1];
  return {
    ...group,
    leaderId: actor.id,
    members: [actor, DEMO_MEMBER],
    messages: [{
      id: 'demo-ag302-opening',
      authorId: DEMO_MEMBER.id,
      text: 'Mình ưu tiên phòng gần trường, cuối tuần mình có thể đi xem phòng.',
      sentAt: '2027-03-15T09:00:00.000Z',
    }],
  };
}
