import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  MESSAGES_PAGE_SIZE,
  MAX_MESSAGES_PAGE_SIZE,
  shouldRetryMessagesQuery,
  normalizeNonNegativeInt,
  normalizePositiveInt,
  normalizeCategoryCounts,
  normalizeMessageListResponse,
  isValidMessageCategoryFilter,
  normalizeMessageSearch,
  normalizeMessageQueryParams,
  computeMessageCategoryCounts,
  computeTotalUnreadCount,
  filterAndPaginateMessages,
  formatMessagePaginationRange,
  formatUnreadMessagesBadge,
  buildMessagePaginationItems,
} from '../src/utils/messageValidation.ts';
import { MOCK_MESSAGES } from '../src/api/messagesMockData.ts';

assert.strictEqual(MESSAGES_PAGE_SIZE, 10);
assert.strictEqual(MAX_MESSAGES_PAGE_SIZE, 100);

// 1. Category filter guard
assert.strictEqual(isValidMessageCategoryFilter('ALL'), true);
assert.strictEqual(isValidMessageCategoryFilter('ROOM_RENTAL'), true);
assert.strictEqual(isValidMessageCategoryFilter('ROOM_TOUR'), true);
assert.strictEqual(isValidMessageCategoryFilter('ROOMMATE'), true);
assert.strictEqual(isValidMessageCategoryFilter('INVALID'), false);
assert.strictEqual(isValidMessageCategoryFilter(null), false);

// 2. Search normalization & query param clamping
assert.strictEqual(normalizeMessageSearch('  Nguyễn   Văn An  '), 'Nguyễn Văn An');
assert.strictEqual(normalizeMessageSearch('Phòng\u0000 AG\u0007-302'), 'Phòng AG-302');
assert.strictEqual(normalizeMessageSearch('   '), '');
assert.strictEqual(normalizeMessageSearch('a'.repeat(150)).length, 120);

assert.deepEqual(
  normalizeMessageQueryParams({ page: 2.9, limit: 500, category: 'ROOM_TOUR', search: '  Đức  ' }),
  { page: 2, limit: MAX_MESSAGES_PAGE_SIZE, category: 'ROOM_TOUR', search: 'Đức' }
);
assert.deepEqual(
  normalizeMessageQueryParams({ page: 0.5, limit: 0.5, category: 'ALL', search: '' }),
  { page: 1, limit: MESSAGES_PAGE_SIZE, category: 'ALL', search: '' }
);

// 3. Mock dataset integrity & counts
assert.strictEqual(MOCK_MESSAGES.length, 3);
assert.deepEqual(computeMessageCategoryCounts(MOCK_MESSAGES), {
  ALL: 3,
  ROOM_RENTAL: 2,
  ROOM_TOUR: 1,
  ROOMMATE: 0,
});
assert.strictEqual(computeTotalUnreadCount(MOCK_MESSAGES), 1);

const malformedCounts = computeMessageCategoryCounts([
  ...MOCK_MESSAGES,
  { ...MOCK_MESSAGES[0], id: 'bad', category: 'UNKNOWN' },
]);
assert.deepEqual(malformedCounts, {
  ALL: 4,
  ROOM_RENTAL: 2,
  ROOM_TOUR: 1,
  ROOMMATE: 0,
});

assert.strictEqual(
  computeTotalUnreadCount([
    { unreadCount: 2 },
    { unreadCount: -3 },
    { unreadCount: Number.NaN },
    { unreadCount: 1.8 },
  ]),
  2
);

// 4. Filtering & pagination
const defaultPage = filterAndPaginateMessages(MOCK_MESSAGES, {});
assert.strictEqual(defaultPage.items.length, 3);
assert.strictEqual(defaultPage.total, 3);
assert.strictEqual(defaultPage.page, 1);
assert.strictEqual(defaultPage.limit, 10);
assert.deepEqual(defaultPage.categoryCounts, {
  ALL: 3,
  ROOM_RENTAL: 2,
  ROOM_TOUR: 1,
  ROOMMATE: 0,
});
assert.strictEqual(defaultPage.totalUnreadCount, 1);

const tourOnly = filterAndPaginateMessages(MOCK_MESSAGES, { category: 'ROOM_TOUR' });
assert.strictEqual(tourOnly.total, 1);
assert.strictEqual(tourOnly.items[0].participantName, 'Trần Minh Đức');
assert.deepEqual(tourOnly.categoryCounts, {
  ALL: 3,
  ROOM_RENTAL: 2,
  ROOM_TOUR: 1,
  ROOMMATE: 0,
});
assert.strictEqual(tourOnly.totalUnreadCount, 1);

const searchByName = filterAndPaginateMessages(MOCK_MESSAGES, { search: 'Thu Hà' });
assert.strictEqual(searchByName.total, 1);
assert.strictEqual(searchByName.items[0].roomShortLabel, 'Phòng C-104');
assert.deepEqual(searchByName.categoryCounts, {
  ALL: 1,
  ROOM_RENTAL: 1,
  ROOM_TOUR: 0,
  ROOMMATE: 0,
});
assert.strictEqual(searchByName.totalUnreadCount, 1);

const searchByContent = filterAndPaginateMessages(MOCK_MESSAGES, { search: 'vòi nước' });
assert.strictEqual(searchByContent.total, 1);
assert.strictEqual(searchByContent.items[0].participantName, 'Nguyễn Văn An');

// 5. Pagination slicing (> 10 items)
const twelveMessages = Array.from({ length: 12 }, (_, idx) => ({
  ...MOCK_MESSAGES[0],
  id: `msg-${idx + 1}`,
  participantName: `Chủ trọ ${idx + 1}`,
}));
const page1 = filterAndPaginateMessages(twelveMessages, { page: 1, limit: 10 });
const page2 = filterAndPaginateMessages(twelveMessages, { page: 2, limit: 10 });
const pageOverflow = filterAndPaginateMessages(twelveMessages, { page: 99, limit: 10 });
assert.strictEqual(page1.items.length, 10);
assert.strictEqual(page1.total, 12);
assert.strictEqual(page2.items.length, 2);
assert.strictEqual(page2.page, 2);
assert.strictEqual(pageOverflow.page, 2);
assert.strictEqual(pageOverflow.items.length, 2);

assert.strictEqual(
  filterAndPaginateMessages(MOCK_MESSAGES, { search: 'RM-CTR-001' }).items.length,
  1
);
assert.strictEqual(
  filterAndPaginateMessages(MOCK_MESSAGES, { search: 'B-205' }).items.length,
  1
);
assert.strictEqual(
  filterAndPaginateMessages(MOCK_MESSAGES, { search: 'Lịch hẹn xem phòng' }).items.length,
  1
);

assert.deepEqual(buildMessagePaginationItems(1, 1), [{ kind: 'page', page: 1 }]);
assert.strictEqual(
  buildMessagePaginationItems(3, 5).some((entry) => entry.kind === 'ellipsis'),
  false
);
assert.deepEqual(buildMessagePaginationItems(1, 8), [
  { kind: 'page', page: 1 },
  { kind: 'page', page: 2 },
  { kind: 'ellipsis', key: 'right' },
  { kind: 'page', page: 8 },
]);
assert.deepEqual(buildMessagePaginationItems(8, 8), [
  { kind: 'page', page: 1 },
  { kind: 'ellipsis', key: 'left' },
  { kind: 'page', page: 7 },
  { kind: 'page', page: 8 },
]);

assert.deepEqual(formatMessagePaginationRange(1, 10, 12), {
  start: 1,
  end: 10,
  totalPages: 2,
  safePage: 1,
});
assert.deepEqual(formatMessagePaginationRange(9, 10, 12), {
  start: 11,
  end: 12,
  totalPages: 2,
  safePage: 2,
});
assert.deepEqual(formatMessagePaginationRange(1, 10, 0), {
  start: 0,
  end: 0,
  totalPages: 1,
  safePage: 1,
});
assert.strictEqual(
  buildMessagePaginationItems(4, 8).some((entry) => entry.kind === 'ellipsis'),
  true
);

// 6. Runtime normalizers & retry policy
assert.strictEqual(normalizeNonNegativeInt(0), 0);
assert.strictEqual(normalizeNonNegativeInt(3), 3);
assert.strictEqual(normalizeNonNegativeInt(-1), undefined);
assert.strictEqual(normalizeNonNegativeInt(1.5), undefined);
assert.strictEqual(normalizeNonNegativeInt(Number.NaN), undefined);
assert.strictEqual(normalizeNonNegativeInt('2'), undefined);
assert.strictEqual(normalizePositiveInt(0), undefined);
assert.strictEqual(normalizePositiveInt(2), 2);

assert.strictEqual(normalizeMessageSearch('  a '.repeat(70)).length <= 120, true);
assert.strictEqual(normalizeMessageSearch('abc   ' + 'x'.repeat(117)), 'abc ' + 'x'.repeat(116));

assert.strictEqual(normalizeCategoryCounts(null), undefined);
assert.strictEqual(normalizeCategoryCounts({ ALL: 3, ROOM_RENTAL: 2 }), undefined);
assert.strictEqual(normalizeCategoryCounts({ ALL: 3, ROOM_RENTAL: -1, ROOM_TOUR: 1 }), undefined);
assert.strictEqual(normalizeCategoryCounts({ ALL: 3, ROOM_RENTAL: 2, ROOM_TOUR: 1, ROOMMATE: -1 }), undefined);
assert.deepEqual(normalizeCategoryCounts({ ALL: 3, ROOM_RENTAL: 2, ROOM_TOUR: 1 }), {
  ALL: 3,
  ROOM_RENTAL: 2,
  ROOM_TOUR: 1,
  ROOMMATE: 0,
});
assert.deepEqual(normalizeCategoryCounts({ ALL: 5, ROOM_RENTAL: 2, ROOM_TOUR: 1, ROOMMATE: 2 }), {
  ALL: 5,
  ROOM_RENTAL: 2,
  ROOM_TOUR: 1,
  ROOMMATE: 2,
});

assert.throws(() => normalizeMessageListResponse(null));
assert.throws(() => normalizeMessageListResponse({}));
assert.throws(() => normalizeMessageListResponse({ items: null }));
const normalizedPayload = normalizeMessageListResponse({
  items: [
    null,
    { ...MOCK_MESSAGES[0], id: '   ' },
    { ...MOCK_MESSAGES[0], participantName: '  ', participantInitials: '', unreadCount: 1.5 },
  ],
  page: -2,
  limit: 999,
  total: 0,
  categoryCounts: { ALL: 'bad' },
  totalUnreadCount: -3,
});
assert.strictEqual(normalizedPayload.items.length, 1);
assert.strictEqual(normalizedPayload.items[0].participantName, 'Người dùng');
assert.strictEqual(normalizedPayload.items[0].participantInitials, 'N');
assert.strictEqual(normalizedPayload.items[0].unreadCount, 0);
assert.strictEqual(normalizedPayload.page, 1);
assert.strictEqual(normalizedPayload.limit, 100);
assert.strictEqual(normalizedPayload.total, 1);
assert.strictEqual(normalizedPayload.categoryCounts, undefined);
assert.strictEqual(normalizedPayload.totalUnreadCount, undefined);

assert.strictEqual(shouldRetryMessagesQuery(0, Object.assign(new Error('bad'), { statusCode: 400 })), false);
assert.strictEqual(shouldRetryMessagesQuery(0, Object.assign(new Error('unauth'), { statusCode: 401 })), false);
assert.strictEqual(shouldRetryMessagesQuery(0, Object.assign(new Error('unprocessable'), { statusCode: 422 })), false);
assert.strictEqual(shouldRetryMessagesQuery(0, Object.assign(new Error('rate-limit'), { statusCode: 429 })), false);
assert.strictEqual(shouldRetryMessagesQuery(0, Object.assign(new Error('server'), { statusCode: 500 })), true);
assert.strictEqual(shouldRetryMessagesQuery(1, Object.assign(new Error('server'), { statusCode: 500 })), false);

assert.strictEqual(formatUnreadMessagesBadge(0), null);
assert.strictEqual(formatUnreadMessagesBadge(-1), null);
assert.strictEqual(formatUnreadMessagesBadge(1.5), null);
assert.strictEqual(formatUnreadMessagesBadge(1), '1');
assert.strictEqual(formatUnreadMessagesBadge(5), '5');
assert.strictEqual(formatUnreadMessagesBadge(6), '+5');
assert.strictEqual(formatUnreadMessagesBadge(42), '+5');

// 7. Static wiring assertions
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const readProjectFile = (relPath) =>
  fs.readFileSync(path.join(projectRoot, relPath), 'utf8');

const pathsSource = readProjectFile('src/routes/paths.ts');
assert.match(pathsSource, /MESSAGES:\s*'\/messages'/);

const endpointsSource = readProjectFile('src/api/endpoints.ts');
assert.match(endpointsSource, /MESSAGES:\s*\{[\s\S]*LIST:\s*'\/messages'/);

const viteEnvSource = readProjectFile('src/vite-env.d.ts');
assert.match(viteEnvSource, /readonly\s+VITE_MESSAGES_MOCK\?:\s*string/);

const appRoutesSource = readProjectFile('src/routes/AppRoutes.tsx');
assert.match(appRoutesSource, /MessagesPage/);
assert.match(appRoutesSource, /path:\s*'messages'/);

const messagesPageSource = readProjectFile('src/pages/messages/MessagesPage.tsx');
assert.match(messagesPageSource, /key=\{user\?\.id \?\? 'anonymous'\}/);

const navbarSource = readProjectFile('src/layouts/Navbar.tsx');
assert.match(navbarSource, /@\/hooks\/useUnreadMessagesCount/);
assert.doesNotMatch(navbarSource, /@\/features\/messages/);
assert.match(navbarSource, /MessageSquare/);
assert.match(navbarSource, /useUnreadMessagesCount/);
assert.match(navbarSource, /to=\{ROUTES\.MESSAGES\}/);

const userMenuDropdownSource = readProjectFile('src/layouts/UserMenuDropdown.tsx');
assert.match(userMenuDropdownSource, /MessageSquare/);
assert.match(userMenuDropdownSource, /ROUTES\.MESSAGES/);

console.log('[PASS] Messages validation unit tests passed.');
