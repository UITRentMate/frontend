import {
  ROOMMATE_GROUP_AREA_LIMIT,
  ROOMMATE_GROUP_BUDGET_LIMIT,
  ROOMMATE_GROUP_GOAL_LIMIT,
  ROOMMATE_GROUP_NAME_LIMIT,
} from '../groupConstants';
import type { RoommateGroupFields } from '../types';

export function normalizeGroupCode(code: string): string {
  return code.trim().toUpperCase();
}

export function isGroupCode(code: string): boolean {
  return /^RM-GRP-[A-Z0-9]{3,8}$/.test(code);
}

export function normalizeGroupFields(fields: RoommateGroupFields): RoommateGroupFields {
  return {
    name: fields.name.trim(),
    area: fields.area.trim(),
    budget: fields.budget.trim(),
    goal: fields.goal.trim(),
  };
}

export function validateGroupFields(fields: RoommateGroupFields): Partial<Record<keyof RoommateGroupFields, string>> {
  const { name, area, budget, goal } = normalizeGroupFields(fields);
  const errors: Partial<Record<keyof RoommateGroupFields, string>> = {};
  if (name.length < 3 || name.length > ROOMMATE_GROUP_NAME_LIMIT) {
    errors.name = `Nhập tên nhóm từ 3 đến ${ROOMMATE_GROUP_NAME_LIMIT} ký tự.`;
  }
  if (area.length < 2 || area.length > ROOMMATE_GROUP_AREA_LIMIT) {
    errors.area = `Nhập khu vực từ 2 đến ${ROOMMATE_GROUP_AREA_LIMIT} ký tự.`;
  }
  if (!/^\d+$/.test(budget) || Number(budget) < 1 || Number(budget) > ROOMMATE_GROUP_BUDGET_LIMIT) {
    errors.budget = 'Nhập ngân sách theo VND, từ 1 đến 100.000.000 đ.';
  }
  if (goal.length > ROOMMATE_GROUP_GOAL_LIMIT) {
    errors.goal = `Mục tiêu tối đa ${ROOMMATE_GROUP_GOAL_LIMIT} ký tự.`;
  }
  return errors;
}
