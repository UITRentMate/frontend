import {
  ROOMMATE_GROUP_CAPACITY,
  ROOMMATE_GROUP_CODE_PREFIX,
  ROOMMATE_GROUP_MESSAGE_LIMIT,
} from '../groupConstants';
import type { RoommateGroup, RoommateGroupAction, RoommateGroupMember, RoommateGroupMode } from '../types';
import { isGroupCode, normalizeGroupCode, normalizeGroupFields, validateGroupFields } from '../utils/groupValidation';
import { makeMockAccountGroups, makeMockDemoGroup } from './roommateGroupMockData';

const GROUP_STORAGE_PREFIX = 'rentmate.roommate-groups.v1:';

export function getMockGroupStorageKey(mode: RoommateGroupMode, userId: string): string {
  return GROUP_STORAGE_PREFIX + (mode === 'demo' ? `demo:${userId}` : 'account');
}

function isStoredGroup(value: unknown): value is RoommateGroup {
  if (!value || typeof value !== 'object') return false;
  const group = value as Record<string, unknown>;
  return typeof group.code === 'string' && typeof group.leaderId === 'string' &&
    typeof group.name === 'string' && typeof group.area === 'string' &&
    typeof group.budget === 'string' && typeof group.goal === 'string' &&
    typeof group.createdAt === 'string' &&
    typeof group.capacity === 'number' && Number.isInteger(group.capacity) && group.capacity >= 1 &&
    Array.isArray(group.members) && group.members.every((member: unknown) => (
      !!member && typeof member === 'object' && 'id' in member && typeof member.id === 'string' &&
      'name' in member && typeof member.name === 'string' &&
      (!('affiliation' in member) || typeof member.affiliation === 'string')
    )) &&
    Array.isArray(group.messages) && group.messages.every((message: unknown) => (
      !!message && typeof message === 'object' && 'id' in message && typeof message.id === 'string' &&
      'authorId' in message && typeof message.authorId === 'string' &&
      'text' in message && typeof message.text === 'string' &&
      'sentAt' in message && typeof message.sentAt === 'string'
    ));
}

function readGroups(mode: RoommateGroupMode, actor: RoommateGroupMember): RoommateGroup[] {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(getMockGroupStorageKey(mode, actor.id));
  } catch {
    throw new Error('Không thể đọc dữ liệu nhóm demo trong trình duyệt.');
  }
  if (!saved) return mode === 'demo' ? [makeMockDemoGroup(actor)] : makeMockAccountGroups();
  let groups: unknown;
  try {
    groups = JSON.parse(saved);
  } catch {
    throw new Error('Không thể đọc dữ liệu nhóm demo trong trình duyệt.');
  }
  if (!Array.isArray(groups) || !groups.every(isStoredGroup)) {
    throw new Error('Không thể đọc dữ liệu nhóm demo trong trình duyệt.');
  }
  return groups;
}

export function getMockRoommateGroup(mode: RoommateGroupMode, actor: RoommateGroupMember): RoommateGroup | null {
  return readGroups(mode, actor).find((group) => group.members.some(({ id }) => id === actor.id)) ?? null;
}

function applyGroupAction(
  groups: RoommateGroup[],
  actor: RoommateGroupMember,
  action: RoommateGroupAction,
): RoommateGroup {
  const current = groups.find((group) => group.members.some(({ id }) => id === actor.id));

  if (action.type === 'create' || action.type === 'join') {
    if (current) throw new Error('Bạn đã ở trong một nhóm.');
    if (action.type === 'join') {
      const code = normalizeGroupCode(action.code);
      if (!isGroupCode(code)) throw new Error('Mã nhóm phải có dạng RM-GRP-XXX.');
      const target = groups.find((group) => group.code === code);
      if (!target) throw new Error('Không tìm thấy nhóm có mã này.');
      if (target.members.length >= target.capacity) throw new Error('Nhóm đã đủ thành viên.');
      target.members.push(actor);
      return target;
    }

    const fields = normalizeGroupFields(action.fields);
    const fieldError = Object.values(validateGroupFields(fields))[0];
    if (fieldError) throw new Error(fieldError);

    let code: string;
    do {
      code = ROOMMATE_GROUP_CODE_PREFIX + crypto.randomUUID().slice(0, 8).toUpperCase();
    } while (groups.some((group) => group.code === code));

    const group: RoommateGroup = {
      ...fields,
      code,
      leaderId: actor.id,
      createdAt: new Date().toISOString(),
      capacity: ROOMMATE_GROUP_CAPACITY,
      members: [actor],
      messages: [],
    };
    groups.push(group);
    return group;
  }

  if (!current) throw new Error('Bạn chưa tham gia nhóm này.');
  if (action.type === 'message') {
    const text = action.text.trim();
    if (!text || text.length > ROOMMATE_GROUP_MESSAGE_LIMIT) {
      throw new Error(`Nhập nội dung từ 1 đến ${ROOMMATE_GROUP_MESSAGE_LIMIT} ký tự.`);
    }
    current.messages.push({
      id: crypto.randomUUID(),
      authorId: actor.id,
      text,
      sentAt: new Date().toISOString(),
    });
    return current;
  }

  if (current.leaderId !== actor.id) throw new Error('Chỉ trưởng nhóm có quyền thực hiện thao tác này.');
  if (action.type === 'edit') {
    const fields = normalizeGroupFields(action.fields);
    const fieldError = Object.values(validateGroupFields(fields))[0];
    if (fieldError) throw new Error(fieldError);
    Object.assign(current, fields);
    return current;
  }

  if (!current.members.some(({ id }) => id === action.memberId && id !== actor.id)) {
    throw new Error('Chọn một thành viên khác để chuyển vai trò trưởng nhóm.');
  }
  current.leaderId = action.memberId;
  return current;
}

export async function updateMockRoommateGroup(
  mode: RoommateGroupMode,
  actor: RoommateGroupMember,
  action: RoommateGroupAction,
): Promise<RoommateGroup> {
  const storageKey = getMockGroupStorageKey(mode, actor.id);
  const update = () => {
    const groups = readGroups(mode, actor);
    const group = applyGroupAction(groups, actor, action);
    localStorage.setItem(storageKey, JSON.stringify(groups));
    return group;
  };
  return typeof navigator !== 'undefined' && typeof navigator.locks?.request === 'function'
    ? navigator.locks.request(storageKey, update)
    : update();
}
