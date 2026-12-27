import assert from 'node:assert/strict';
import { register } from 'node:module';
import { describe, it } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  parseSseEventsFromBuffer,
  resolveAssistantReferencePath,
} = await import('../src/features/ai-assistant/utils/uiHelpers.ts');

describe('FE PR 21 AI chatbot SSE & reference helpers', () => {
  it('parses chunked SSE event frames and keeps incomplete tail in remainder', () => {
    const first = parseSseEventsFromBuffer(
      'event: start\ndata: {"userMessageId":"u1"}\n\nevent: delta\ndata: {"text":"Xin "}\n\nevent: del',
    );
    assert.equal(first.events.length, 2);
    assert.equal(first.events[0].event, 'start');
    assert.deepEqual(JSON.parse(first.events[0].data), { userMessageId: 'u1' });
    assert.equal(first.events[1].event, 'delta');
    assert.deepEqual(JSON.parse(first.events[1].data), { text: 'Xin ' });
    assert.equal(first.remainder, 'event: del');

    const second = parseSseEventsFromBuffer(
      `${first.remainder}ta\ndata: {"text":"chào"}\n\n`,
    );
    assert.equal(second.events.length, 1);
    assert.equal(second.events[0].event, 'delta');
    assert.deepEqual(JSON.parse(second.events[0].data), { text: 'chào' });
    assert.equal(second.remainder, '');
  });

  it('maps backend reference types to canonical frontend routes', () => {
    assert.equal(
      resolveAssistantReferencePath({ type: 'ROOM', id: 'room-1' }),
      '/rooms/room-1',
    );
    assert.equal(
      resolveAssistantReferencePath({ type: 'CONTRACT', id: 'c-1' }),
      '/contracts/c-1',
    );
    assert.equal(
      resolveAssistantReferencePath({ type: 'INVOICE', id: 'inv-1' }),
      '/invoices/inv-1',
    );
    assert.equal(
      resolveAssistantReferencePath({ type: 'REPAIR_TICKET', id: 't-1' }),
      '/incidents/t-1',
    );
    assert.equal(
      resolveAssistantReferencePath({ type: 'COMPLAINT', id: 'cp-1' }),
      '/complaints/cp-1',
    );
    assert.equal(
      resolveAssistantReferencePath({ type: 'VIEWING_APPOINTMENT', id: 'va-1' }),
      '/viewing-appointments/va-1',
    );
    assert.equal(
      resolveAssistantReferencePath({ type: 'RENTAL_REQUEST', id: 'rr-1' }),
      '/rental-requests/rr-1',
    );
    assert.equal(
      resolveAssistantReferencePath({ type: 'PLATFORM_STATS', id: 'overview' }),
      null,
    );
  });
});
