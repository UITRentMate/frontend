import type { RoommateGroupFields } from './types';

export const ROOMMATE_GROUP_CAPACITY = 3;
export const ROOMMATE_GROUP_NAME_LIMIT = 80;
export const ROOMMATE_GROUP_AREA_LIMIT = 80;
export const ROOMMATE_GROUP_GOAL_LIMIT = 200;
export const ROOMMATE_GROUP_MESSAGE_LIMIT = 500;
export const ROOMMATE_GROUP_BUDGET_LIMIT = 100_000_000;
export const ROOMMATE_GROUP_CODE_PREFIX = 'RM-GRP-';
export const ROOMMATE_GROUP_FULL_SAMPLE_CODE = 'RM-GRP-104';
export const ROOMMATE_GROUP_JOINABLE_SAMPLE_CODE = 'RM-GRP-105';

export const EMPTY_GROUP_FIELDS: RoommateGroupFields = { name: '', area: '', budget: '', goal: '' };
