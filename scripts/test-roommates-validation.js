import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ROOMMATES_PAGE_SIZE,
  MAX_ROOMMATES_PAGE_SIZE,
  ROOMMATE_MIN_BUDGET,
  ROOMMATE_MAX_BUDGET,
  ROOMMATE_BUDGET_STEP,
  DEFAULT_ROOMMATE_FILTERS,
  isValidRoommateGender,
  isValidRoommateLifestyle,
  isValidRoommateSort,
  isValidRoommateScenario,
  normalizeRoommateSearch,
  clampRoommateBudget,
  normalizeRoommateQueryParams,
  formatRoommateBudgetVnd,
  formatRoommateBudgetMillion,
  shouldRetryRoommatesQuery,
  normalizeRoommateListResponse,
  filterAndSortRoommates,
  resolveRoommateViewState,
  areRoommateFiltersEqual,
  formatRoommatePaginationRange,
  buildRoommatePaginationItems,
} from '../src/features/roommates/utils/validation.ts';
import {
  MOCK_ROOMMATE_CANDIDATES,
  MOCK_ROOMMATE_MY_PROFILE,
} from '../src/features/roommates/services/mockData.ts';

assert.strictEqual(ROOMMATES_PAGE_SIZE, 10);
assert.strictEqual(MAX_ROOMMATES_PAGE_SIZE, 100);
assert.strictEqual(ROOMMATE_MIN_BUDGET, 1500000);
assert.strictEqual(ROOMMATE_MAX_BUDGET, 8000000);
assert.strictEqual(ROOMMATE_BUDGET_STEP, 100000);
assert.deepEqual(DEFAULT_ROOMMATE_FILTERS, {
  gender: 'MALE',
  maxBudget: 3500000,
  area: 'QUAN_10',
  lifestyles: ['NO_SMOKING', 'SLEEP_BEFORE_23_30'],
});

// 1. Guards
assert.strictEqual(isValidRoommateGender('MALE'), true);
assert.strictEqual(isValidRoommateGender('FEMALE'), true);
assert.strictEqual(isValidRoommateGender('OTHER'), false);
assert.strictEqual(isValidRoommateLifestyle('NO_SMOKING'), true);
assert.strictEqual(isValidRoommateLifestyle('PARTY'), false);
assert.strictEqual(isValidRoommateSort('MATCH_DESC'), true);
assert.strictEqual(isValidRoommateSort('MATCH_ASC'), true);
assert.strictEqual(isValidRoommateSort('BUDGET_ASC'), true);
assert.strictEqual(isValidRoommateSort('UNKNOWN'), false);
assert.strictEqual(isValidRoommateScenario('DEFAULT'), true);
assert.strictEqual(isValidRoommateScenario('NO_PROFILE'), true);
assert.strictEqual(isValidRoommateScenario('INVALID'), false);

// 2. Sanitize & clamp
assert.strictEqual(normalizeRoommateSearch('  Bách   Khoa \u0000\u202E  '), 'Bách Khoa');
assert.strictEqual(normalizeRoommateSearch('a'.repeat(150)).length, 100);
assert.strictEqual(clampRoommateBudget(1000000), 1500000);
assert.strictEqual(clampRoommateBudget(9000000), 8000000);
assert.strictEqual(clampRoommateBudget(3540000), 3500000);
assert.strictEqual(clampRoommateBudget(Number.NaN), 3500000);

const normalizedParams = normalizeRoommateQueryParams({
  page: 2.8,
  limit: 500,
  search: '  ĐH Bách Khoa  ',
  gender: 'FEMALE',
  maxBudget: 5000000,
  area: 'ALL',
  lifestyles: ['NO_SMOKING', 'INVALID', 'NO_SMOKING'],
  sort: 'BUDGET_ASC',
  scenario: 'DEFAULT',
});
assert.deepEqual(normalizedParams, {
  page: 2,
  limit: 100,
  search: 'ĐH Bách Khoa',
  gender: 'FEMALE',
  maxBudget: 5000000,
  area: 'ALL',
  lifestyles: ['NO_SMOKING'],
  sort: 'BUDGET_ASC',
  scenario: 'DEFAULT',
});

// 3. Budget formatters
assert.match(formatRoommateBudgetVnd(3500000), /3[.,]500[.,]000/);
assert.strictEqual(formatRoommateBudgetMillion(2.5), '~2.5 triệu/tháng');
assert.strictEqual(formatRoommateBudgetMillion(3), '~3.0 triệu/tháng');

// 4. Retry policy (4xx never retried)
assert.strictEqual(
  shouldRetryRoommatesQuery(0, Object.assign(new Error('bad'), { statusCode: 400 })),
  false
);
assert.strictEqual(
  shouldRetryRoommatesQuery(0, Object.assign(new Error('rate'), { statusCode: 429 })),
  false
);
assert.strictEqual(
  shouldRetryRoommatesQuery(0, Object.assign(new Error('server'), { statusCode: 500 })),
  true
);
assert.strictEqual(
  shouldRetryRoommatesQuery(1, Object.assign(new Error('server'), { statusCode: 500 })),
  false
);

// 5. Response normalizer
assert.throws(() => normalizeRoommateListResponse(null));
assert.throws(() => normalizeRoommateListResponse([]));
assert.throws(() => normalizeRoommateListResponse({ items: null }));
const sanitized = normalizeRoommateListResponse({
  items: [
    null,
    { id: '  ', code: 'RM-00' },
    {
      ...MOCK_ROOMMATE_CANDIDATES[0],
      id: 'rm-x',
      matchScore: 140,
      displayName: '  Ứng viên \u202ERM-X  ',
    },
    {
      ...MOCK_ROOMMATE_CANDIDATES[0],
      id: 'rm-x',
    },
  ],
  page: 0,
  limit: 500,
  total: 0,
  myProfile: MOCK_ROOMMATE_MY_PROFILE,
});
assert.strictEqual(sanitized.items.length, 1);
assert.strictEqual(sanitized.items[0].matchScore, 100);
assert.strictEqual(sanitized.items[0].displayName, 'Ứng viên RM-X');
assert.strictEqual(sanitized.page, 1);
assert.strictEqual(sanitized.limit, 100);
assert.strictEqual(sanitized.total, 1);

// 6. Filter, sort, scenarios & view state
const defaultList = filterAndSortRoommates(
  MOCK_ROOMMATE_CANDIDATES,
  MOCK_ROOMMATE_MY_PROFILE,
  {
    ...DEFAULT_ROOMMATE_FILTERS,
    sort: 'MATCH_DESC',
    scenario: 'DEFAULT',
  }
);
assert.strictEqual(defaultList.items.length, 2);
assert.deepEqual(
  defaultList.items.map((item) => item.code),
  ['RM-01', 'RM-09']
);
assert.strictEqual(resolveRoommateViewState(defaultList), 'HAS_CANDIDATES');

const sortedBudgetAsc = filterAndSortRoommates(
  MOCK_ROOMMATE_CANDIDATES,
  MOCK_ROOMMATE_MY_PROFILE,
  {
    ...DEFAULT_ROOMMATE_FILTERS,
    area: 'ALL',
    lifestyles: [],
    sort: 'BUDGET_ASC',
  }
);
assert.deepEqual(
  sortedBudgetAsc.items.map((item) => item.code),
  ['RM-09', 'RM-01', 'RM-03', 'RM-02']
);

const areaAndLifestyleCases = [
  [{ area: 'QUAN_5', lifestyles: [] }, ['RM-02']],
  [{ area: 'ALL', lifestyles: ['ENJOY_COOKING'] }, ['RM-09', 'RM-03']],
  [{ area: 'QUAN_10', lifestyles: ['ENJOY_COOKING', 'SLEEP_BEFORE_23_30'] }, ['RM-09']],
];
for (const [filters, expectedCodes] of areaAndLifestyleCases) {
  const list = filterAndSortRoommates(MOCK_ROOMMATE_CANDIDATES, MOCK_ROOMMATE_MY_PROFILE, filters);
  assert.deepEqual(list.items.map((item) => item.code), expectedCodes);
}

const searchHometown = filterAndSortRoommates(
  MOCK_ROOMMATE_CANDIDATES,
  MOCK_ROOMMATE_MY_PROFILE,
  {
    ...DEFAULT_ROOMMATE_FILTERS,
    search: 'Đồng Nai',
  }
);
assert.strictEqual(searchHometown.items.length, 1);
assert.strictEqual(searchHometown.items[0].code, 'RM-09');

const noProfileList = filterAndSortRoommates(
  MOCK_ROOMMATE_CANDIDATES,
  MOCK_ROOMMATE_MY_PROFILE,
  { scenario: 'NO_PROFILE' }
);
assert.strictEqual(noProfileList.myProfile.hasProfile, false);
assert.strictEqual(resolveRoommateViewState(noProfileList), 'NO_PROFILE');

const disabledList = filterAndSortRoommates(
  MOCK_ROOMMATE_CANDIDATES,
  MOCK_ROOMMATE_MY_PROFILE,
  { scenario: 'MATCHING_DISABLED' }
);
assert.strictEqual(disabledList.myProfile.hasProfile, true);
assert.strictEqual(disabledList.myProfile.isMatchingEnabled, false);
assert.strictEqual(resolveRoommateViewState(disabledList), 'MATCHING_DISABLED');

const emptyList = filterAndSortRoommates(
  MOCK_ROOMMATE_CANDIDATES,
  MOCK_ROOMMATE_MY_PROFILE,
  { scenario: 'EMPTY_RESULTS' }
);
assert.strictEqual(emptyList.items.length, 0);
assert.strictEqual(resolveRoommateViewState(emptyList), 'EMPTY_RESULTS');

assert.strictEqual(
  areRoommateFiltersEqual(DEFAULT_ROOMMATE_FILTERS, {
    ...DEFAULT_ROOMMATE_FILTERS,
    lifestyles: ['SLEEP_BEFORE_23_30', 'NO_SMOKING'],
  }),
  true
);
assert.strictEqual(
  areRoommateFiltersEqual(DEFAULT_ROOMMATE_FILTERS, {
    ...DEFAULT_ROOMMATE_FILTERS,
    maxBudget: 4000000,
  }),
  false
);

// 7. Pagination helpers
assert.deepEqual(formatRoommatePaginationRange(1, 10, 0), {
  start: 0,
  end: 0,
  totalPages: 1,
  safePage: 1,
});
assert.deepEqual(buildRoommatePaginationItems(1, 8), [
  { kind: 'page', page: 1 },
  { kind: 'page', page: 2 },
  { kind: 'ellipsis', key: 'right' },
  { kind: 'page', page: 8 },
]);

// 8. Static wiring assertions
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const readProjectFile = (relPath) =>
  fs.readFileSync(path.join(projectRoot, relPath), 'utf8');

assert.match(readProjectFile('src/routes/paths.ts'), /ROOMMATES:\s*'\/roommates'/);
assert.match(
  readProjectFile('src/api/endpoints.ts'),
  /ROOMMATES:\s*\{[\s\S]*LIST:\s*'\/roommates'/
);
assert.match(
  readProjectFile('src/vite-env.d.ts'),
  /readonly\s+VITE_ROOMMATES_MOCK\?:\s*string/
);
assert.match(readProjectFile('src/routes/AppRoutes.tsx'), /RoommatesPage/);
assert.match(readProjectFile('src/routes/AppRoutes.tsx'), /path:\s*'roommates'/);

const navbarSource = readProjectFile('src/layouts/Navbar.tsx');
assert.match(navbarSource, /Users/);
assert.match(navbarSource, /ROUTES\.ROOMMATES/);
assert.doesNotMatch(navbarSource, /@\/features\/roommates/);

// 9. Profile validation checks
const { default: ts } = await import('typescript');
const transpile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

const constantsSrc = readProjectFile('src/features/roommates/constants.ts');
const optionsSrc = readProjectFile('src/features/roommates/profileOptions.ts');
const profileValidationSrc = readProjectFile('src/features/roommates/utils/profileValidation.ts');

const constantsMod = new Function(transpile(constantsSrc)
  .replace(/import\s+\{[\s\S]*?\}\s+from\s+['"]\.\/utils\/validation['"];?/, '')
  .replace(/export\s+\{[\s\S]*?\};?/, '')
  .replace(/export\s+const\s+/g, 'const ')
  .concat('\nreturn { ROOMMATE_BIO_LIMIT, ROOMMATE_HABITS, ROOMMATE_AREA_OPTIONS };'))();
// Note: constants re-exports budget constants from validation; pass validation constants cleanly:
const roomConstants = {
  ...constantsMod,
  ROOMMATE_BIO_LIMIT: constantsMod.ROOMMATE_BIO_LIMIT,
  ROOMMATE_HABITS: constantsMod.ROOMMATE_HABITS,
  ROOMMATE_AREA_OPTIONS: constantsMod.ROOMMATE_AREA_OPTIONS,
  ROOMMATE_MIN_BUDGET,
  ROOMMATE_MAX_BUDGET,
  ROOMMATE_BUDGET_STEP,
};
const profileOptions = new Function('constants', transpile(optionsSrc)
  .replace(/import\s+\{[^}]*\}\s+from\s+['"]\.\/constants['"];?/, 'const { ROOMMATE_AREA_OPTIONS } = constants;')
  .replace(/export\s+const\s+/g, 'const ')
  .concat('\nreturn { MAX_PROFILE_AREAS, PROFILE_AREAS, PROFILE_HOUSING_OPTIONS, PROFILE_HABIT_OPTIONS, PROFILE_SHORT_TEXT_LIMIT, EMPTY_ROOMMATE_PROFILE };'))(roomConstants);

const { validateRoommateProfile } = new Function('deps', transpile(profileValidationSrc)
  .replace(/import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/constants['"];?/, 'const { ROOMMATE_BIO_LIMIT, ROOMMATE_BUDGET_STEP, ROOMMATE_HABITS, ROOMMATE_MAX_BUDGET, ROOMMATE_MIN_BUDGET } = deps.c;')
  .replace(/import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/profileOptions['"];?/, 'const { MAX_PROFILE_AREAS, PROFILE_AREAS, PROFILE_HABIT_OPTIONS, PROFILE_HOUSING_OPTIONS, PROFILE_SHORT_TEXT_LIMIT } = deps.o;')
  .replace('export function validateRoommateProfile', 'function validateRoommateProfile')
  .concat('\nreturn { validateRoommateProfile };'))({ c: roomConstants, o: profileOptions });

const validProfile = {
  ...profileOptions.EMPTY_ROOMMATE_PROFILE,
  isMatchingEnabled: true,
  gender: 'MALE',
  budgetMin: '2000000',
  budgetMax: '3000000',
  areas: ['QUAN_10'],
  moveInMonth: '2026-09',
  housingType: 'Studio',
  habits: { SLEEP: profileOptions.PROFILE_HABIT_OPTIONS.SLEEP[0] },
};
assert.deepEqual(validateRoommateProfile(validProfile), {});

const invalidProfileErrors = validateRoommateProfile({
  ...profileOptions.EMPTY_ROOMMATE_PROFILE,
  roomStatus: 'HAS_ROOM',
  budgetMin: '1400000',
  budgetMax: '1600000',
  areas: [],
  moveInMonth: '2026-13',
  housingType: 'INVALID',
  schoolOrWork: 'x'.repeat(101),
  bio: 'y'.repeat(2001),
  habits: { SLEEP: 'INVALID_HABIT' },
});
assert.ok(invalidProfileErrors.gender);
assert.ok(invalidProfileErrors.roomName);
assert.ok(invalidProfileErrors.budgetMin);
assert.ok(invalidProfileErrors.areas);
assert.ok(invalidProfileErrors.moveInMonth);
assert.ok(invalidProfileErrors.housingType);
assert.ok(invalidProfileErrors.schoolOrWork);
assert.ok(invalidProfileErrors.bio);
assert.ok(invalidProfileErrors.habits);

// 10. Group validation checks
const groupConstantsSrc = readProjectFile('src/features/roommates/groupConstants.ts');
const groupValidationSrc = readProjectFile('src/features/roommates/utils/groupValidation.ts');
const groupConstants = new Function(
  transpile(groupConstantsSrc)
    .replace(/export\s+const\s+/g, 'const ')
    .concat('\nreturn { ROOMMATE_GROUP_CAPACITY, ROOMMATE_GROUP_NAME_LIMIT, ROOMMATE_GROUP_AREA_LIMIT, ROOMMATE_GROUP_GOAL_LIMIT, ROOMMATE_GROUP_MESSAGE_LIMIT, ROOMMATE_GROUP_BUDGET_LIMIT, ROOMMATE_GROUP_CODE_PREFIX, ROOMMATE_GROUP_FULL_SAMPLE_CODE, ROOMMATE_GROUP_JOINABLE_SAMPLE_CODE, EMPTY_GROUP_FIELDS };')
)();
const groupValidation = new Function('c', transpile(groupValidationSrc)
  .replace(/import\s+\{[\s\S]*?\}\s+from\s+['"]\.\.\/groupConstants['"];?/, 'const { ROOMMATE_GROUP_AREA_LIMIT, ROOMMATE_GROUP_BUDGET_LIMIT, ROOMMATE_GROUP_GOAL_LIMIT, ROOMMATE_GROUP_NAME_LIMIT } = c;')
  .replace(/export\s+function\s+/g, 'function ')
  .concat('\nreturn { normalizeGroupCode, isGroupCode, normalizeGroupFields, validateGroupFields };'))(groupConstants);

assert.strictEqual(groupValidation.normalizeGroupCode(' rm-grp-105 '), 'RM-GRP-105');
assert.strictEqual(groupValidation.isGroupCode('RM-GRP-105'), true);
assert.strictEqual(groupValidation.isGroupCode('RM-GRP-1A2B3C4D'), true);
assert.strictEqual(groupValidation.isGroupCode('BAD-123'), false);

assert.deepEqual(groupValidation.validateGroupFields({
  name: '  Nhóm UIT  ',
  area: '  Thủ Đức ',
  budget: ' 3000000 ',
  goal: '  Tìm phòng sạch sẽ ',
}), {});
const badGroup = groupValidation.validateGroupFields({
  name: 'AB',
  area: 'Q',
  budget: '0',
  goal: 'g'.repeat(201),
});
assert.ok(badGroup.name);
assert.ok(badGroup.area);
assert.ok(badGroup.budget);
assert.ok(badGroup.goal);

console.log('[PASS] Roommates validation unit tests passed.');
