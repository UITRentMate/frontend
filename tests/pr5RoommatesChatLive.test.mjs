// Compatible with Node.js 20.19+ / 22 LTS / 24+: node --test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  getConversationCategoryLabel,
  getSafeImageUrl,
  mergeAndSortConversationMessages,
} = await import('../src/features/conversations-api/utils/chatFormatters.ts');
const {
  formatBudgetVnd,
  getConnectionStatusLabel,
  getGroupStatusLabel,
} = await import('../src/features/roommate-matching-api/utils/liveFormatters.ts');
const { clearLeftOrDissolvedGroupCache } = await import(
  '../src/features/roommate-matching-api/utils/groupCache.ts'
);
const { roommateMatchingKeys } = await import(
  '../src/features/roommate-matching-api/hooks/roommateMatchingKeys.ts'
);
const { isApiNotFoundError } = await import('../src/utils/contractValidators.ts');
const { createRealtimeSocketManager } = await import('../src/features/realtime-socket/index.ts');

const makeMsg = (id, createdAt, content) => ({
  id,
  conversationId: '550e8400-e29b-41d4-a716-446655440099',
  senderId: '550e8400-e29b-41d4-a716-446655440001',
  senderName: 'User A',
  senderAvatarUrl: null,
  content,
  direction: 'outgoing',
  attachment: null,
  createdAt,
});

test('PR 5 chat and roommate formatters map statuses and URLs safely', () => {
  assert.equal(getConversationCategoryLabel('ROOM_TOUR'), 'Xem phòng');
  assert.equal(getConversationCategoryLabel('ROOMMATE'), 'Ở ghép');
  assert.equal(getGroupStatusLabel('LOCKED_IN_RENTAL'), 'Đang khóa theo HĐ thuê');
  assert.equal(getConnectionStatusLabel('ACCEPTED'), 'Đã kết nối');
  assert.equal(
    getSafeImageUrl('https://res.cloudinary.com/demo/pic.jpg'),
    'https://res.cloudinary.com/demo/pic.jpg',
  );
  assert.equal(getSafeImageUrl('javascript:alert(1)'), null);
  assert.ok(formatBudgetVnd(3000000).endsWith('đ'));
});

test('mergeAndSortConversationMessages converts DESC batches to ASC and deduplicates by id', () => {
  // Backend returns newest-first (DESC)
  const currentDesc = [
    makeMsg('m4', '2026-12-26T10:04:00.000Z', 'fourth'),
    makeMsg('m3', '2026-12-26T10:03:00.000Z', 'third'),
  ];
  const olderDesc = [
    makeMsg('m3', '2026-12-26T10:03:00.000Z', 'third-duplicate'),
    makeMsg('m2b', '2026-12-26T10:02:00.000Z', 'second-b'),
    makeMsg('m2a', '2026-12-26T10:02:00.000Z', 'second-a'),
    makeMsg('m1', '2026-12-26T10:01:00.000Z', 'first'),
  ];

  const merged = mergeAndSortConversationMessages(olderDesc, currentDesc);
  assert.deepEqual(
    merged.map((m) => m.id),
    ['m1', 'm2a', 'm2b', 'm3', 'm4'],
  );
  // Current batch takes precedence on duplicate id
  assert.equal(merged.find((m) => m.id === 'm3')?.content, 'third');
});

test('isApiNotFoundError returns true only for HTTP 404 errors', () => {
  assert.equal(isApiNotFoundError({ statusCode: 404, message: 'Not found' }), true);
  assert.equal(isApiNotFoundError({ response: { status: 404 } }), true);
  assert.equal(isApiNotFoundError({ statusCode: 500, message: 'Server error' }), false);
  assert.equal(isApiNotFoundError({ statusCode: 422, message: 'Unprocessable' }), false);
  assert.equal(isApiNotFoundError({ statusCode: 403, message: 'Forbidden' }), false);
  assert.equal(isApiNotFoundError(new Error('Network Error')), false);
  assert.equal(isApiNotFoundError(null), false);
  assert.equal(isApiNotFoundError(undefined), false);
  assert.equal(isApiNotFoundError(404), false);
});

test('clearLeftOrDissolvedGroupCache resets myGroup to null and invalidates invitations/candidates', () => {
  const setCalls = [];
  const invalidated = [];
  const fakeClient = {
    setQueryData(queryKey, updater) {
      setCalls.push({ queryKey, updater });
    },
    invalidateQueries(filters) {
      invalidated.push(filters.queryKey);
    },
  };

  clearLeftOrDissolvedGroupCache(fakeClient, 'user-42');

  assert.deepEqual(setCalls, [
    { queryKey: roommateMatchingKeys.myGroup('user-42'), updater: null },
  ]);
  assert.deepEqual(invalidated, [
    roommateMatchingKeys.invitationsRoot('user-42'),
    roommateMatchingKeys.candidatesRoot('user-42'),
  ]);
});

test('realtimeSocketManager.onConnect fires on socket connect and unsubscribes cleanly', () => {
  const handlers = new Map();
  const fakeSocket = {
    connected: false,
    on(event, listener) {
      handlers.set(event, listener);
    },
    off(event) {
      handlers.delete(event);
    },
    emit() {},
    disconnect() {
      this.connected = false;
    },
  };

  const manager = createRealtimeSocketManager({
    connectFactory() {
      return fakeSocket;
    },
  });

  let connectCalls = 0;
  const offConnect = manager.onConnect(() => {
    connectCalls += 1;
  });

  manager.connect({ url: 'http://localhost:5000', accessToken: 'jwt-test' });
  assert.equal(handlers.has('connect'), true);

  handlers.get('connect')?.();
  handlers.get('connect')?.();
  assert.equal(connectCalls, 2);

  offConnect();
  assert.equal(handlers.has('connect'), false);
});
