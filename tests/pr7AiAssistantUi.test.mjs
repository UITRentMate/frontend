// Compatible with Node.js 20.19+ / 22 LTS / 24+: node --test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  buildAiHistoryPayload,
  extractAiRetryAfterSeconds,
  isSafeInternalPath,
} = await import('../src/features/ai-assistant/utils/uiHelpers.ts');
const { AI_LIMITS } = await import('../src/features/ai-assistant/utils/validation.ts');
const {
  applyRoomFiltersToSearchParams,
  EMPTY_FILTERS,
  parseRoomFiltersFromSearchParams,
} = await import('../src/features/rooms/filters.ts');

test('PR 7 AI UI helpers handle Retry-After cooldown and safe internal paths', () => {
  assert.equal(
    extractAiRetryAfterSeconds({ statusCode: 429, retryAfterSeconds: 12.2 }),
    13,
  );
  assert.equal(
    extractAiRetryAfterSeconds({ statusCode: 500, retryAfterSeconds: 12 }),
    null,
  );
  assert.equal(extractAiRetryAfterSeconds({ statusCode: 429 }), null);
  assert.equal(isSafeInternalPath('/incidents'), true);
  assert.equal(isSafeInternalPath('/landlord/utilities-invoices'), true);
  assert.equal(isSafeInternalPath('/?district=Th%E1%BB%A7%20%C4%90%E1%BB%A9c&maxPrice=3500000'), true);
  assert.equal(isSafeInternalPath('/rooms?minPrice=2000000&maxPrice=3500000'), true);
  assert.equal(isSafeInternalPath('//evil.com'), false);
  assert.equal(isSafeInternalPath('/\\evil.com'), false);
  assert.equal(isSafeInternalPath('/path\nwith-newline'), false);
  assert.equal(isSafeInternalPath('/path\u0000null'), false);
  assert.equal(isSafeInternalPath('/path\u001fctrl'), false);
  assert.equal(isSafeInternalPath('/path\u007fdel'), false);
  assert.equal(isSafeInternalPath('https://evil.com'), false);
  assert.equal(isSafeInternalPath(null), false);
});

test('PR 7 buildAiHistoryPayload truncates entries over 500 chars and limits count', () => {
  const longText = 'A'.repeat(650);
  const messages = [
    { role: 'user', content: 'm1' },
    { role: 'assistant', content: '   ' },
    { role: 'user', content: 'm2' },
    { role: 'assistant', content: 'm3' },
    { role: 'user', content: 'm4' },
    { role: 'assistant', content: 'm5' },
    { role: 'user', content: 'm6' },
    { role: 'assistant', content: longText },
  ];

  const payload = buildAiHistoryPayload(messages);
  assert.equal(payload.length, AI_LIMITS.HISTORY_MAX_ITEMS);
  assert.equal(payload[0].content, 'm2');
  assert.equal(payload[payload.length - 1].role, 'assistant');
  assert.equal(payload[payload.length - 1].content.length, AI_LIMITS.HISTORY_CONTENT_MAX);
  assert.equal(payload[payload.length - 1].content, 'A'.repeat(AI_LIMITS.HISTORY_CONTENT_MAX));

  assert.deepEqual(buildAiHistoryPayload(messages, 0), []);
  assert.deepEqual(buildAiHistoryPayload([{ role: 'user', content: '   ' }]), []);
});

test('PR 7 HomePage room filter search param helpers hydrate and preserve AI query params', () => {
  const params = new URLSearchParams(
    'keyword=+may+lanh+&district=TP.+Th%E1%BB%A7+%C4%90%E1%BB%A9c&minPrice=2000000&maxPrice=3500000&minArea=22&capacity=2',
  );
  const hydrated = parseRoomFiltersFromSearchParams(params);
  assert.deepEqual(hydrated, {
    ...EMPTY_FILTERS,
    keyword: 'may lanh',
    district: 'TP. Thủ Đức',
    minPrice: 2000000,
    maxPrice: 3500000,
    minArea: 22,
    capacity: 2,
  });

  const invalidParams = new URLSearchParams(
    'minPrice=-100&maxPrice=abc&minArea=0&capacity=1.5',
  );
  const parsedInvalid = parseRoomFiltersFromSearchParams(invalidParams);
  assert.equal(parsedInvalid.minPrice, undefined);
  assert.equal(parsedInvalid.maxPrice, 0);
  assert.equal(parsedInvalid.minArea, undefined);
  assert.equal(parsedInvalid.capacity, undefined);

  const conflictAndCapParams = new URLSearchParams(
    'minPrice=4000000&maxPrice=3000000&capacity=51',
  );
  const parsedConflict = parseRoomFiltersFromSearchParams(conflictAndCapParams);
  assert.equal(parsedConflict.minPrice, undefined);
  assert.equal(parsedConflict.maxPrice, 3000000);
  assert.equal(parsedConflict.capacity, 50);

  const preserved = applyRoomFiltersToSearchParams(
    new URLSearchParams('utm=ai'),
    hydrated,
  );
  assert.equal(preserved.get('utm'), 'ai');
  assert.equal(preserved.get('keyword'), 'may lanh');
  assert.equal(preserved.get('district'), 'TP. Thủ Đức');
  assert.equal(preserved.get('minPrice'), '2000000');
  assert.equal(preserved.get('maxPrice'), '3500000');
  assert.equal(preserved.get('minArea'), '22');
  assert.equal(preserved.get('capacity'), '2');

  const cleared = applyRoomFiltersToSearchParams(preserved, EMPTY_FILTERS);
  assert.equal(cleared.get('utm'), 'ai');
  assert.equal(cleared.has('keyword'), false);
  assert.equal(cleared.has('district'), false);
  assert.equal(cleared.has('minPrice'), false);
  assert.equal(cleared.has('maxPrice'), false);
  assert.equal(cleared.has('minArea'), false);
  assert.equal(cleared.has('capacity'), false);
});
