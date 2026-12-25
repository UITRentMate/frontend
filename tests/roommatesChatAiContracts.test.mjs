// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { ENDPOINTS } = await import('../src/api/endpoints.ts');
const { parseRetryAfterSeconds } = await import('../src/utils/contractValidators.ts');

const {
  buildRoommateCandidatesParams,
  buildRoommateConnectionsParams,
  buildRoommateGroupInvitationsParams,
  validateCreateGroupInvitationPayload,
  validateCreateRoommateConnectionPayload,
  validateCreateRoommateGroupPayload,
  validateJoinGroupByCodePayload,
  validateRespondGroupInvitationPayload,
  validateTransferGroupLeaderPayload,
  validateUpsertRoommateProfilePayload,
  validateVisibilityPayload,
} = await import('../src/features/roommate-matching-api/utils/validation.ts');
const { roommateMatchingKeys } = await import(
  '../src/features/roommate-matching-api/hooks/roommateMatchingKeys.ts'
);

const {
  buildConversationListParams,
  buildMessageHistoryParams,
  validateOpenConversationPayload,
  validateSendMessageInput,
} = await import('../src/features/conversations-api/utils/validation.ts');
const { conversationKeys } = await import(
  '../src/features/conversations-api/hooks/conversationKeys.ts'
);

const {
  CHAT_LIMITS,
  SOCKET_EVENTS,
  buildConversationRoom,
  buildUserRoom,
  createRealtimeSocketManager,
  inferMessageDirection,
  normalizeSocketUuid,
} = await import('../src/features/realtime-socket/index.ts');

const {
  buildAiAssistantQueryBody,
  buildAiRoomSearchBody,
  isAiDegradedResponse,
  validateAiMatchExplanationRequest,
} = await import('../src/features/ai-assistant/utils/validation.ts');
const { aiAssistantKeys } = await import(
  '../src/features/ai-assistant/hooks/aiAssistantKeys.ts'
);

const UUID_1 = '550e8400-e29b-41d4-a716-446655440001';
const UUID_2 = '550e8400-e29b-41d4-a716-446655440002';
const UUID_3 = '550e8400-e29b-41d4-a716-446655440003';
const BAD_UUID = 'not-a-uuid';

test('Endpoints match all 31 Phase 5 OpenAPI endpoints and preserve legacy keys', () => {
  // roommate-matching.yaml (21 endpoints)
  assert.equal(ENDPOINTS.ROOMMATE_MATCHING.MY_PROFILE, '/roommate-profiles/me');
  assert.equal(ENDPOINTS.ROOMMATE_MATCHING.MY_VISIBILITY, '/roommate-profiles/me/visibility');
  assert.equal(ENDPOINTS.ROOMMATE_MATCHING.CANDIDATES, '/roommate-matches/candidates');
  assert.equal(ENDPOINTS.ROOMMATE_MATCHING.CANDIDATE_DETAIL(UUID_1), `/roommate-matches/${UUID_1}`);
  assert.equal(
    ENDPOINTS.ROOMMATE_MATCHING.COMPATIBILITY(UUID_1),
    `/roommate-matches/${UUID_1}/compatibility`,
  );
  assert.equal(ENDPOINTS.ROOMMATE_MATCHING.CONNECTIONS, '/roommate-connections');
  assert.equal(
    ENDPOINTS.ROOMMATE_MATCHING.ACCEPT_CONNECTION(UUID_1),
    `/roommate-connections/${UUID_1}/accept`,
  );
  assert.equal(
    ENDPOINTS.ROOMMATE_MATCHING.REJECT_CONNECTION(UUID_1),
    `/roommate-connections/${UUID_1}/reject`,
  );
  assert.equal(
    ENDPOINTS.ROOMMATE_MATCHING.CANCEL_CONNECTION(UUID_1),
    `/roommate-connections/${UUID_1}/cancel`,
  );
  assert.equal(ENDPOINTS.ROOMMATE_MATCHING.GROUPS, '/roommate-groups');
  assert.equal(ENDPOINTS.ROOMMATE_MATCHING.MY_GROUP, '/roommate-groups/me');
  assert.equal(ENDPOINTS.ROOMMATE_MATCHING.JOIN_GROUP_BY_CODE, '/roommate-groups/join-by-code');
  assert.equal(
    ENDPOINTS.ROOMMATE_MATCHING.GROUP_INVITATIONS(UUID_1),
    `/roommate-groups/${UUID_1}/invitations`,
  );
  assert.equal(ENDPOINTS.ROOMMATE_MATCHING.INVITATIONS, '/roommate-group-invitations');
  assert.equal(
    ENDPOINTS.ROOMMATE_MATCHING.RESPOND_INVITATION(UUID_1),
    `/roommate-group-invitations/${UUID_1}/respond`,
  );
  assert.equal(
    ENDPOINTS.ROOMMATE_MATCHING.TRANSFER_LEADER(UUID_1),
    `/roommate-groups/${UUID_1}/transfer-leader`,
  );
  assert.equal(ENDPOINTS.ROOMMATE_MATCHING.LEAVE_GROUP(UUID_1), `/roommate-groups/${UUID_1}/leave`);
  assert.equal(
    ENDPOINTS.ROOMMATE_MATCHING.REMOVE_MEMBER(UUID_1, UUID_2),
    `/roommate-groups/${UUID_1}/members/${UUID_2}/remove`,
  );
  assert.equal(
    ENDPOINTS.ROOMMATE_MATCHING.DISSOLVE_GROUP(UUID_1),
    `/roommate-groups/${UUID_1}/dissolve`,
  );

  // conversations.yaml (7 endpoints)
  assert.equal(ENDPOINTS.CONVERSATIONS.LIST, '/conversations');
  assert.equal(ENDPOINTS.CONVERSATIONS.OPEN, '/conversations');
  assert.equal(ENDPOINTS.CONVERSATIONS.DETAIL(UUID_1), `/conversations/${UUID_1}`);
  assert.equal(ENDPOINTS.CONVERSATIONS.DELETE(UUID_1), `/conversations/${UUID_1}`);
  assert.equal(ENDPOINTS.CONVERSATIONS.MESSAGES(UUID_1), `/conversations/${UUID_1}/messages`);
  assert.equal(ENDPOINTS.CONVERSATIONS.SEND_MESSAGE(UUID_1), `/conversations/${UUID_1}/messages`);
  assert.equal(ENDPOINTS.CONVERSATIONS.MARK_READ(UUID_1), `/conversations/${UUID_1}/read`);

  // ai-assistant.yaml (3 endpoints)
  assert.equal(ENDPOINTS.AI_ASSISTANT.QUERY, '/ai/assistant/query');
  assert.equal(ENDPOINTS.AI_ASSISTANT.ROOM_SEARCH, '/ai/room-search');
  assert.equal(ENDPOINTS.AI_ASSISTANT.ROOMMATE_MATCH_EXPLANATION, '/ai/roommate-match-explanation');

  // Legacy endpoints preserved
  assert.equal(ENDPOINTS.ROOMMATES.LIST, '/roommates');
  assert.equal(ENDPOINTS.MESSAGES.LIST, '/messages');
});

test('Roommate matching validators enforce profile, candidate, connection, and group rules', () => {
  assert.equal(
    validateUpsertRoommateProfilePayload({
      gender: 'MALE',
      preferredGender: 'ANY',
      districtKeyword: 'Thủ Đức, Quận 9',
      maxBudget: 3500000,
      sleepSchedule: 'EARLY',
      smoking: false,
      hasPets: false,
      cookingFrequency: 'OCCASIONALLY',
      noiseLevel: 'QUIET',
      bio: 'Sinh viên gọn gàng',
    }),
    null,
  );
  assert.ok(
    validateUpsertRoommateProfilePayload({
      gender: 'MALE',
      preferredGender: 'MALE',
      districtKeyword: 'A',
      maxBudget: 3500000,
      sleepSchedule: 'EARLY',
      smoking: false,
      hasPets: false,
      cookingFrequency: 'OCCASIONALLY',
      noiseLevel: 'QUIET',
    }),
  );
  assert.ok(
    validateUpsertRoommateProfilePayload({
      gender: 'MALE',
      preferredGender: 'MALE',
      districtKeyword: ', , ',
      maxBudget: 3500000,
      sleepSchedule: 'EARLY',
      smoking: false,
      hasPets: false,
      cookingFrequency: 'OCCASIONALLY',
      noiseLevel: 'QUIET',
    }),
  );
  assert.ok(
    validateUpsertRoommateProfilePayload({
      gender: 'MALE',
      preferredGender: 'MALE',
      districtKeyword: 'Thủ Đức',
      maxBudget: 0,
      sleepSchedule: 'EARLY',
      smoking: false,
      hasPets: false,
      cookingFrequency: 'OCCASIONALLY',
      noiseLevel: 'QUIET',
    }),
  );
  assert.ok(
    validateUpsertRoommateProfilePayload({
      gender: 'MALE',
      preferredGender: 'MALE',
      districtKeyword: 'Thủ Đức',
      maxBudget: 3500000,
      sleepSchedule: 'EARLY',
      smoking: false,
      hasPets: false,
      cookingFrequency: 'OCCASIONALLY',
      noiseLevel: 'QUIET',
      bio: 'x'.repeat(2001),
    }),
  );

  assert.equal(validateVisibilityPayload({ status: 'SEARCHING' }), null);
  assert.equal(validateVisibilityPayload({ status: 'PAUSED' }), null);

  assert.deepEqual(
    buildRoommateCandidatesParams({
      page: 2,
      pageSize: 20,
      district: '  Thủ Đức  ',
      university: ' UIT ',
      minBudget: 1500000,
      maxBudget: 4000000,
      preferredGender: 'MALE',
      sleepSchedule: 'EARLY',
      smoking: false,
      hasPets: true,
    }),
    {
      page: 2,
      pageSize: 20,
      district: 'Thủ Đức',
      university: 'UIT',
      minBudget: 1500000,
      maxBudget: 4000000,
      preferredGender: 'MALE',
      sleepSchedule: 'EARLY',
      smoking: false,
      hasPets: true,
    },
  );
  assert.throws(() => buildRoommateCandidatesParams({ minBudget: 5000000, maxBudget: 3000000 }));
  assert.throws(() => buildRoommateCandidatesParams({ district: 'Q' }));
  assert.throws(() => buildRoommateCandidatesParams({ pageSize: 51 }));

  assert.deepEqual(
    buildRoommateConnectionsParams({ direction: 'RECEIVED', status: 'PENDING', page: 1, pageSize: 10 }),
    { direction: 'RECEIVED', status: 'PENDING', page: 1, pageSize: 10 },
  );
  assert.equal(
    validateCreateRoommateConnectionPayload({ receiverProfileId: UUID_1, message: 'Chào bạn' }),
    null,
  );
  assert.ok(validateCreateRoommateConnectionPayload({ receiverProfileId: BAD_UUID }));
  assert.ok(
    validateCreateRoommateConnectionPayload({
      receiverProfileId: UUID_1,
      message: 'a'.repeat(501),
    }),
  );

  assert.equal(
    validateCreateRoommateGroupPayload({
      name: 'Nhóm Thủ Đức',
      districtKeyword: 'Thủ Đức',
      budgetPerPerson: 2500000,
      maxMembers: 4,
    }),
    null,
  );
  assert.ok(
    validateCreateRoommateGroupPayload({
      name: 'Nhóm 1 người',
      districtKeyword: 'Thủ Đức',
      budgetPerPerson: 2500000,
      maxMembers: 1,
    }),
  );
  assert.ok(
    validateCreateRoommateGroupPayload({
      name: 'Nhóm quá đông',
      districtKeyword: 'Thủ Đức',
      budgetPerPerson: 2500000,
      maxMembers: 7,
    }),
  );
  assert.equal(validateJoinGroupByCodePayload({ groupCode: 'ab12cd34' }), null);
  assert.ok(validateJoinGroupByCodePayload({ groupCode: 'SHORT' }));
  assert.equal(validateCreateGroupInvitationPayload({ invitedProfileId: UUID_2 }), null);
  assert.equal(validateRespondGroupInvitationPayload({ status: 'ACCEPTED' }), null);
  assert.equal(validateTransferGroupLeaderPayload({ targetProfileId: UUID_3 }), null);
  assert.deepEqual(
    buildRoommateGroupInvitationsParams({ direction: 'SENT', status: 'PENDING', page: 1, pageSize: 15 }),
    { direction: 'SENT', status: 'PENDING', page: 1, pageSize: 15 },
  );

  // User-scoped query keys
  assert.deepEqual(roommateMatchingKeys.myProfile('u-1'), ['roommate-matching', 'u-1', 'profile']);
  assert.notDeepEqual(
    roommateMatchingKeys.candidates('u-1', { page: 1 }),
    roommateMatchingKeys.candidates('u-2', { page: 1 }),
  );
});

test('Conversations validators enforce UUID, category, search, and 5MB image-only uploads', () => {
  assert.deepEqual(
    buildConversationListParams({ category: 'ROOMMATE', search: '  UIT  ', page: 1, limit: 20 }),
    { category: 'ROOMMATE', search: 'UIT', page: 1, limit: 20 },
  );
  assert.throws(() => buildConversationListParams({ limit: 51 }));
  assert.throws(() => buildConversationListParams({ search: 's'.repeat(121) }));

  assert.deepEqual(
    buildMessageHistoryParams({ before: UUID_1, limit: 30, direction: 'incoming', attachment: true }),
    { before: UUID_1, limit: 30, direction: 'incoming', attachment: true },
  );
  assert.throws(() => buildMessageHistoryParams({ limit: 101 }));
  assert.throws(() => buildMessageHistoryParams({ before: 'invalid-cursor' }));

  assert.equal(
    validateOpenConversationPayload({ relatedType: 'ROOMMATE_GROUP', relatedId: UUID_1 }),
    null,
  );
  assert.ok(validateOpenConversationPayload({ relatedType: 'CONTRACT', relatedId: BAD_UUID }));

  assert.equal(validateSendMessageInput({ content: 'Xin chào' }), null);
  assert.ok(validateSendMessageInput({ content: '   ' }));
  assert.ok(validateSendMessageInput({ content: 'a'.repeat(2001) }));
  assert.equal(
    validateSendMessageInput({ file: { type: 'image/webp', size: 1024 } }),
    null,
  );
  assert.ok(validateSendMessageInput({ file: { type: 'application/pdf', size: 1024 } }));
  assert.ok(
    validateSendMessageInput({ file: { type: 'image/png', size: 5 * 1024 * 1024 + 1 } }),
  );

  assert.notDeepEqual(conversationKeys.list('u-1'), conversationKeys.list('u-2'));
});

test('Realtime Socket.IO contract and manager handle rooms, events, acks, and cleanup', async () => {
  assert.equal(SOCKET_EVENTS.CONVERSATION_JOIN, 'conversation:join');
  assert.equal(SOCKET_EVENTS.CONVERSATION_LEAVE, 'conversation:leave');
  assert.equal(SOCKET_EVENTS.CONVERSATION_TYPING, 'conversation:typing');
  assert.equal(SOCKET_EVENTS.MESSAGE_SEND, 'message:send');
  assert.equal(SOCKET_EVENTS.MESSAGE_NEW, 'message:new');
  assert.equal(SOCKET_EVENTS.MESSAGES_READ, 'messages:read');
  assert.equal(SOCKET_EVENTS.CONVERSATION_UPDATED, 'conversation:updated');
  assert.equal(SOCKET_EVENTS.CONVERSATION_DELETED, 'conversation:deleted');
  assert.equal(SOCKET_EVENTS.NOTIFICATION_NEW, 'notification:new');
  assert.equal(CHAT_LIMITS.MAX_MESSAGE_LENGTH, 2000);

  assert.equal(normalizeSocketUuid(`  ${UUID_1.toUpperCase()} `), UUID_1.toLowerCase());
  assert.equal(buildUserRoom(UUID_1), `user:${UUID_1.toLowerCase()}`);
  assert.equal(buildConversationRoom(UUID_1), `conversation:${UUID_1.toLowerCase()}`);
  assert.equal(inferMessageDirection(UUID_1, UUID_1), 'outgoing');
  assert.equal(inferMessageDirection(UUID_2, UUID_1), 'incoming');
  assert.equal(inferMessageDirection('', ''), 'incoming');

  const handlers = new Map();
  const emitted = [];
  let disconnectCalled = false;
  let capturedAuth = null;

  const fakeSocket = {
    connected: true,
    on(event, listener) {
      handlers.set(event, listener);
    },
    off(event) {
      handlers.delete(event);
    },
    emit(event, payload, ack) {
      emitted.push({ event, payload });
      if (typeof ack === 'function') {
        ack({ ok: true, conversationId: payload.conversationId });
      }
    },
    disconnect() {
      disconnectCalled = true;
      this.connected = false;
    },
  };

  const manager = createRealtimeSocketManager({
    connectFactory(url, options) {
      assert.equal(url, 'http://localhost:5000');
      capturedAuth = options.auth;
      return fakeSocket;
    },
  });

  // Safe no-op before connect
  assert.equal((await manager.joinConversation(UUID_1)).ok, false);

  manager.connect({ url: 'http://localhost:5000', accessToken: 'jwt-test' });
  assert.deepEqual(capturedAuth, { token: 'jwt-test' });

  const joinAck = await manager.joinConversation(` ${UUID_1.toUpperCase()} `);
  assert.deepEqual(joinAck, { ok: true, conversationId: UUID_1.toLowerCase() });
  assert.deepEqual(emitted[0], {
    event: 'conversation:join',
    payload: { conversationId: UUID_1.toLowerCase() },
  });

  const badJoinAck = await manager.joinConversation(BAD_UUID);
  assert.equal(badJoinAck.ok, false);
  assert.equal(badJoinAck.error, 'INVALID_CONVERSATION_ID');

  const badSendAck = await manager.sendMessage(UUID_1, 'x'.repeat(2001));
  assert.equal(badSendAck.ok, false);
  assert.equal(badSendAck.error, 'VALIDATION_ERROR');

  const received = [];
  const unsubscribe = manager.onMessageNew((evt) => received.push(evt));
  handlers.get('message:new')?.({
    conversationId: UUID_1,
    participantIds: [UUID_1, UUID_2],
    message: {
      id: UUID_3,
      conversationId: UUID_1,
      senderId: UUID_2,
      senderName: 'B',
      senderAvatarUrl: null,
      content: 'Hi',
      attachment: null,
      createdAt: '2026-12-25T08:00:00.000Z',
    },
    lastMessagePreview: 'Hi',
    lastMessageAt: '2026-12-25T08:00:00.000Z',
  });
  assert.equal(received.length, 1);
  unsubscribe();
  assert.equal(handlers.has('message:new'), false);

  // Listener registered before connect() survives reconnect after token refresh
  const reconnectReceived = [];
  const unsubReconnect = manager.onMessagesRead((evt) => reconnectReceived.push(evt));
  manager.connect({ url: 'http://localhost:5000', accessToken: 'jwt-refreshed' });
  assert.equal(handlers.has('messages:read'), true);
  handlers.get('messages:read')?.({
    conversationId: UUID_1,
    userId: UUID_2,
    participantIds: [UUID_1, UUID_2],
    lastReadAt: '2026-12-25T08:05:00.000Z',
    unreadCount: 0,
  });
  assert.equal(reconnectReceived.length, 1);
  unsubReconnect();

  manager.disconnect();
  assert.equal(disconnectCalled, true);
});

test('AI Assistant validators, Retry-After parsing, and degraded state helper work', () => {
  assert.deepEqual(
    buildAiAssistantQueryBody({
      question: '  Tháng này còn hóa đơn nào?  ',
      history: [{ role: 'user', content: '  Xin chào  ' }],
    }),
    {
      question: 'Tháng này còn hóa đơn nào?',
      history: [{ role: 'user', content: 'Xin chào' }],
    },
  );
  assert.throws(() => buildAiAssistantQueryBody({ question: 'Hi' }));
  assert.throws(() =>
    buildAiAssistantQueryBody({
      question: 'Hỏi hợp lệ',
      history: Array.from({ length: 7 }, () => ({ role: 'user', content: 'a' })),
    }),
  );

  assert.deepEqual(
    buildAiRoomSearchBody({ query: '  Phòng Thủ Đức dưới 3tr5  ', page: 1, pageSize: 10 }),
    { query: 'Phòng Thủ Đức dưới 3tr5', page: 1, pageSize: 10 },
  );
  assert.throws(() => buildAiRoomSearchBody({ query: 'ab' }));
  assert.throws(() => buildAiRoomSearchBody({ query: 'Phòng trọ', pageSize: 31 }));
  assert.throws(() => buildAiRoomSearchBody({ query: 'Phòng trọ', page: 1001 }));

  assert.equal(validateAiMatchExplanationRequest({ candidateProfileId: UUID_2 }), null);
  assert.ok(validateAiMatchExplanationRequest({ candidateProfileId: BAD_UUID }));

  assert.equal(parseRetryAfterSeconds({ 'Retry-After': '42' }), 42);
  assert.equal(parseRetryAfterSeconds({ get: (k) => (k === 'retry-after' ? '15' : undefined) }), 15);
  assert.equal(isAiDegradedResponse({ aiStatus: 'DEGRADED', fallbackUsed: true }), true);
  assert.equal(isAiDegradedResponse({ aiStatus: 'OK', fallbackUsed: false }), false);

  assert.notDeepEqual(
    aiAssistantKeys.roomSearch('u-1', { query: 'Thủ Đức' }),
    aiAssistantKeys.roomSearch(null, { query: 'Thủ Đức' }),
  );
});
