// Compatible with Node.js 20.19+ / 22 LTS / 24+: node --test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  extractAiRetryAfterSeconds,
  isSafeInternalPath,
} = await import('../src/features/ai-assistant/utils/uiHelpers.ts');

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
  assert.equal(isSafeInternalPath('//evil.com'), false);
  assert.equal(isSafeInternalPath('https://evil.com'), false);
  assert.equal(isSafeInternalPath(null), false);
});
