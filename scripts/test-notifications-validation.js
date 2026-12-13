import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { matchPath } from 'react-router-dom';
import ts from 'typescript';

const transpile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;

const [validationSource, displaySource, pathsSource] = await Promise.all([
  readFile(new URL('../src/utils/notificationValidation.ts', import.meta.url), 'utf8'),
  readFile(
    new URL('../src/features/notifications/utils/notificationDisplay.ts', import.meta.url),
    'utf8',
  ),
  readFile(new URL('../src/routes/paths.ts', import.meta.url), 'utf8'),
]);

const { ROUTES } = await import(
  'data:text/javascript;base64,' + Buffer.from(transpile(pathsSource)).toString('base64')
);

const validationCode = transpile(validationSource)
  .replace(/export\s+function\s+/g, 'function ')
  .concat('\nreturn { isValidNonNegativeInt, assertValidUnreadCount, getErrorStatusCode, shouldRetryNotificationsQuery };');
const validation = new Function(validationCode)();

const displayCode = transpile(displaySource)
  .replace(/import\s+\{\s*matchPath\s*\}\s+from\s+['"]react-router-dom['"];?/, 'const { matchPath } = dependencies.router;')
  .replace(/import\s+\{\s*ROUTES\s*\}\s+from\s+['"]@\/routes\/paths['"];?/, 'const { ROUTES } = dependencies.paths;')
  .replace(/export\s+function\s+/g, 'function ')
  .concat('\nreturn { getNotificationKind, getNotificationContext, getNotificationDestination, formatNotificationDate, normalizeNotificationSearch };');
const display = new Function('dependencies', displayCode)({
  router: { matchPath },
  paths: { ROUTES },
});

// 1. notificationValidation checks
assert.strictEqual(validation.isValidNonNegativeInt(0), true);
assert.strictEqual(validation.isValidNonNegativeInt(12), true);
assert.strictEqual(validation.isValidNonNegativeInt(-1), false);
assert.strictEqual(validation.isValidNonNegativeInt(1.5), false);
assert.strictEqual(validation.isValidNonNegativeInt(NaN), false);
assert.strictEqual(validation.isValidNonNegativeInt('3'), false);

assert.strictEqual(validation.assertValidUnreadCount(4, 'err'), 4);
assert.throws(() => validation.assertValidUnreadCount(-2, 'bad count'), /bad count/);
assert.throws(() => validation.assertValidUnreadCount(null, 'bad count'), /bad count/);

assert.strictEqual(validation.getErrorStatusCode({ statusCode: 401 }), 401);
assert.strictEqual(validation.getErrorStatusCode({ response: { status: 404 } }), 404);
assert.strictEqual(validation.getErrorStatusCode(new Error('network')), undefined);

assert.strictEqual(validation.shouldRetryNotificationsQuery(0, { statusCode: 400 }), false);
assert.strictEqual(validation.shouldRetryNotificationsQuery(0, { statusCode: 401 }), false);
assert.strictEqual(validation.shouldRetryNotificationsQuery(0, { response: { status: 403 } }), false);
assert.strictEqual(validation.shouldRetryNotificationsQuery(0, { statusCode: 500 }), true);
assert.strictEqual(validation.shouldRetryNotificationsQuery(1, { statusCode: 500 }), false);

// 2. Notification kind & context
const baseItem = {
  id: 'n-1',
  eventType: 'SYSTEM_ANNOUNCEMENT',
  category: 'SYSTEM',
  title: 'Thông báo hệ thống',
  content: 'Nội dung',
  actionUrl: null,
  relatedEntityType: null,
  relatedEntityId: null,
  payload: null,
  isRead: false,
  createdAt: '2026-10-10T08:30:00+07:00',
};

assert.strictEqual(display.getNotificationKind({ ...baseItem, eventType: 'MESSAGE_RECEIVED' }), 'message');
assert.strictEqual(display.getNotificationKind({ ...baseItem, relatedEntityType: 'CONVERSATION' }), 'message');
assert.strictEqual(display.getNotificationKind({ ...baseItem, eventType: 'COMPLAINT_UPDATED' }), 'complaint');
assert.strictEqual(display.getNotificationKind({ ...baseItem, eventType: 'INVOICE_DUE' }), 'invoice');
assert.strictEqual(display.getNotificationKind({ ...baseItem, eventType: 'REPAIR_TICKET_DONE' }), 'incident');
assert.strictEqual(display.getNotificationKind({ ...baseItem, eventType: 'CONTRACT_SIGNED' }), 'contract');
assert.strictEqual(display.getNotificationKind(baseItem), 'system');

assert.strictEqual(
  display.getNotificationContext({
    ...baseItem,
    payload: { roomCode: 'AG-302', incidentCode: 'INC-01', contractCode: ' ' },
  }),
  'Phòng AG-302 · INC-01',
);

// 3. Safe destination parsing including newly merged staging routes & open-redirect protection
assert.strictEqual(display.getNotificationDestination({ ...baseItem, actionUrl: '/messages/conv-12?tab=all#last' }, 'message'), '/messages/conv-12?tab=all#last');
assert.strictEqual(display.getNotificationDestination({ ...baseItem, actionUrl: '/incidents/inc-99' }, 'incident'), '/incidents/inc-99');
assert.strictEqual(display.getNotificationDestination({ ...baseItem, actionUrl: '/incidents/report' }, 'incident'), '/incidents/report');
assert.strictEqual(display.getNotificationDestination({ ...baseItem, actionUrl: '/repair-tickets/rt-77' }, 'incident'), '/repair-tickets/rt-77');
assert.strictEqual(display.getNotificationDestination({ ...baseItem, actionUrl: 'https://evil.example/phish' }, 'contract'), ROUTES.CONTRACTS);
assert.strictEqual(display.getNotificationDestination({ ...baseItem, actionUrl: '//evil.example/phish' }, 'invoice'), ROUTES.INVOICES);
assert.strictEqual(display.getNotificationDestination({ ...baseItem, actionUrl: '/\\evil.example' }, 'complaint'), ROUTES.COMPLAINTS);
assert.strictEqual(display.getNotificationDestination({ ...baseItem, actionUrl: '/unknown-route' }, 'system'), undefined);

// 4. Date formatting & Vietnamese search normalization
assert.match(display.formatNotificationDate('2026-10-10T08:30:00+07:00'), /10\/10\/2026 · 08:30/);
assert.strictEqual(display.formatNotificationDate('not-a-date'), 'Không rõ thời gian');
assert.strictEqual(display.normalizeNotificationSearch('  Hóa Đơn Đã Đọc  '), 'hoa don da doc');

console.log('[PASS] Notifications validation unit tests passed.');
