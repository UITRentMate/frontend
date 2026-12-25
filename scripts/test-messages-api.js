import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/api/messagesApi.ts', import.meta.url),
  'utf8'
);
const validationSource = await readFile(
  new URL('../src/utils/messageValidation.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/api/messagesMockData.ts', import.meta.url),
  'utf8'
);

const validationCode = ts.transpileModule(validationSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const validationModule = await import(
  'data:text/javascript;base64,' + Buffer.from(validationCode).toString('base64')
);

const fixtureCode = ts.transpileModule(fixtureSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const fixtureUrl = 'data:text/javascript;base64,' + Buffer.from(fixtureCode).toString('base64');
const { MOCK_MESSAGES } = await import(fixtureUrl);
const detailMockSource = await readFile(new URL('../src/api/messageDetailMockData.ts', import.meta.url), 'utf8');
const detailMockCode = ts.transpileModule(detailMockSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText.replace('./messagesMockData', fixtureUrl);
const detailMockModule = await import('data:text/javascript;base64,' + Buffer.from(detailMockCode).toString('base64'));

async function loadApi(dev, mock, client) {
  let code = ts.transpileModule(apiSource, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

  code = code
    .replace(
      /import\s+.*?\s+from\s+['"]@\/api\/endpoints['"];?/,
      'const ENDPOINTS = dependencies.endpoints;'
    )
    .replace(
      /import\s+.*?\s+from\s+['"]@\/api\/messageDetailMockData['"];?/,
      'const { getMockMessageSummaries, getMockMessageDetail, sendMockMessage } = dependencies.fixtures;'
    )
    .replace(
      /import\s+.*?\s+from\s+['"]@\/lib\/apiClient['"];?/,
      'const apiClient = dependencies.client;'
    )
    .replace(
      /import\s+\{[\s\S]*?\}\s+from\s+['"]@\/utils\/messageValidation['"];?/,
      'const { MAX_MESSAGES_PAGE_SIZE, filterAndPaginateMessages, isValidMessageCategoryFilter, normalizeMessageConversationItem, normalizeMessageListResponse, normalizeMessageSearch, normalizePositiveInt } = dependencies.validation;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_MESSAGES_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    fixtures: detailMockModule,
    validation: validationModule,
    endpoints: {
      MESSAGES: {
        LIST: '/messages',
        DETAIL: (id) => `/messages/${encodeURIComponent(id)}`,
        SEND: (id) => `/messages/${encodeURIComponent(id)}/messages`,
      },
    },
  };

  const factoryCode = code
    .replace('export const messagesApi', 'const messagesApi')
    .replace('export default messagesApi;', 'return messagesApi;');

  return new Function('dependencies', factoryCode)(dependencies);
}

for (const dev of [true, false]) {
  for (const statusCode of [400, 401, 403, 404, 422, 429, 500, 0]) {
    const failure = { statusCode, message: statusCode ? 'failure' : 'timeout' };
    const client = {
      get: async () => {
        throw failure;
      },
    };
    const api = await loadApi(dev, 'false', client);
    await assert.rejects(
      api.getMessages({ page: 1, limit: 10 }),
      (error) => error === failure
    );
  }

  for (const malformedBody of [
    {},
    { data: null },
    { data: undefined },
    { data: {} },
    { data: [] },
    { data: { items: null } },
  ]) {
    const api = await loadApi(dev, 'false', { get: async () => ({ data: malformedBody }) });
    await assert.rejects(api.getMessages({ page: 1, limit: 10 }));
  }
}

let calls = 0;
let lastUrl = '';
let lastParams = null;
const sampleResponse = validationModule.filterAndPaginateMessages(MOCK_MESSAGES, {
  page: 1,
  limit: 10,
});
const client = {
  get: async (url, config) => {
    calls += 1;
    lastUrl = url;
    lastParams = config?.params ?? null;
    return { data: { data: sampleResponse } };
  },
};

const mockApi = await loadApi(true, 'true', client);
const mockAll = await mockApi.getMessages({ page: 1, limit: 10 });
assert.equal(mockAll.items.length, 3);
assert.equal(mockAll.total, 3);
assert.deepEqual(mockAll.categoryCounts, {
  ALL: 3,
  ROOM_RENTAL: 2,
  ROOM_TOUR: 1,
  ROOMMATE: 0,
});
assert.equal(mockAll.totalUnreadCount, 1);

const mockTour = await mockApi.getMessages({ category: 'ROOM_TOUR' });
assert.equal(mockTour.items.length, 1);
assert.equal(mockTour.items[0].participantName, 'Trần Minh Đức');
assert.equal(calls, 0);

const productionApi = await loadApi(false, 'true', client);
const prodRes = await productionApi.getMessages({
  page: 2,
  limit: 10,
  category: 'ROOM_RENTAL',
  search: '  Nguyễn Văn An  ',
});
assert.deepEqual(prodRes, sampleResponse);
assert.equal(calls, 1);
assert.equal(lastUrl, '/messages');
assert.deepEqual(lastParams, {
  page: 2,
  limit: 10,
  category: 'ROOM_RENTAL',
  search: 'Nguyễn Văn An',
});

await productionApi.getMessages({
  page: Number.POSITIVE_INFINITY,
  limit: 500,
  category: 'ALL',
  search: '   ',
});
assert.deepEqual(lastParams, { limit: 100 });

await productionApi.getMessages({
  page: 0.5,
  limit: 0.5,
  category: 'ALL',
});
assert.deepEqual(lastParams, {});

// Sanitizes malformed totalUnreadCount / categoryCounts when items array is valid
const sanitizedApi = await loadApi(false, 'false', {
  get: async () => ({
    data: {
      data: {
        items: [null, { ...MOCK_MESSAGES[0], unreadCount: 2 }],
        totalUnreadCount: -9,
        categoryCounts: { ALL: 1 },
      },
    },
  }),
});
const sanitized = await sanitizedApi.getMessages({ page: 1, limit: 10 });
assert.equal(sanitized.items.length, 1);
assert.equal(sanitized.totalUnreadCount, undefined);
assert.equal(sanitized.categoryCounts, undefined);

const threadId = MOCK_MESSAGES[0].id;
const originalThread = await mockApi.getMessageDetail(threadId, 'tenant-a');
assert.equal(originalThread.messages.length, 4);
assert.equal(originalThread.conversation.id, threadId);
assert.equal(originalThread.roomLinkLabel, 'AG-302');
await assert.rejects(mockApi.getMessageDetail('missing-thread', 'tenant-a'), { statusCode: 404 });

const sent = await mockApi.sendMessage(threadId, { text: '  Tin nhắn mới  ' }, 'tenant-a');
assert.equal(sent.direction, 'outgoing');
assert.equal(sent.text, 'Tin nhắn mới');
const updatedThread = await mockApi.getMessageDetail(threadId, 'tenant-a');
assert.equal(updatedThread.messages.at(-1).id, sent.id);
const updatedList = await mockApi.getMessages({}, 'tenant-a');
assert.equal(updatedList.items[0].lastMessagePreview, sent.text);

const otherThread = await mockApi.getMessageDetail(threadId, 'tenant-b');
assert.equal(otherThread.messages.length, originalThread.messages.length);
assert.equal(otherThread.conversation.lastMessagePreview, originalThread.conversation.lastMessagePreview);

const productionDetailMismatch = await productionApi.getMessageDetail(threadId, 'tenant-a').catch((error) => error);
assert.ok(productionDetailMismatch instanceof Error);

// Production getMessageDetail & sendMessage contracts
let lastPostCall = null;
let lastPostFormCall = null;
const prodDetailClient = {
  get: async (url) => ({
    data: {
      data: {
        conversation: MOCK_MESSAGES[0],
        participantRoleLabel: '  Chủ trọ  ',
        roomId: 'room-1',
        roomLinkLabel: 'AG-302',
        messages: [
          {
            id: 'm-text',
            direction: 'incoming',
            text: 'Xin chào',
            sentAt: '2027-03-12T10:00:00+07:00',
          },
          {
            id: 'm-file-only',
            direction: 'outgoing',
            text: null,
            sentAt: '2027-03-12T10:05:00+07:00',
            attachment: { name: 'hop-dong.pdf', url: 'https://example.com/hop-dong.pdf' },
          },
        ],
      },
    },
  }),
  post: async (url, body) => {
    lastPostCall = { url, body };
    return {
      data: {
        data: {
          id: 'm-sent-1',
          direction: 'outgoing',
          text: body.text,
          sentAt: '2027-03-12T10:10:00+07:00',
        },
      },
    };
  },
  postForm: async (url, form) => {
    lastPostFormCall = { url, text: form.get('text'), file: form.get('file') };
    return {
      data: {
        data: {
          id: 'm-sent-2',
          direction: 'outgoing',
          text: null,
          sentAt: '2027-03-12T10:11:00+07:00',
          attachment: { name: 'anh.png', url: 'https://example.com/anh.png' },
        },
      },
    };
  },
};

const prodDetailApi = await loadApi(false, 'false', prodDetailClient);
const validDetail = await prodDetailApi.getMessageDetail(threadId, 'tenant-a');
assert.equal(validDetail.participantRoleLabel, 'Chủ trọ');
assert.equal(validDetail.messages.length, 2);
assert.equal(validDetail.messages[1].text, '');
assert.equal(validDetail.messages[1].attachment.name, 'hop-dong.pdf');

const sentProdText = await prodDetailApi.sendMessage(threadId, { text: '  Alo  ' }, 'tenant-a');
assert.equal(sentProdText.text, 'Alo');
assert.deepEqual(lastPostCall, {
  url: `/messages/${encodeURIComponent(threadId)}/messages`,
  body: { text: 'Alo' },
});

const mockFile = new File(['hello'], 'anh.png', { type: 'image/png' });
const sentProdFile = await prodDetailApi.sendMessage(threadId, { text: '', file: mockFile }, 'tenant-a');
assert.equal(sentProdFile.text, '');
assert.equal(sentProdFile.attachment.name, 'anh.png');
assert.equal(lastPostFormCall.url, `/messages/${encodeURIComponent(threadId)}/messages`);
assert.equal(lastPostFormCall.text, '');
assert.equal(lastPostFormCall.file, mockFile);

await assert.rejects(prodDetailApi.sendMessage(threadId, { text: '   ' }, 'tenant-a'));
await assert.rejects(mockApi.sendMessage(threadId, { text: '   ' }, 'tenant-a'));

console.log('[PASS] Messages API regression tests passed.');
