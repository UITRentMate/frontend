import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(new URL('../src/features/booking-confirmation/api/bookingConfirmationApi.ts', import.meta.url), 'utf8');
const fixtureSource = await readFile(new URL('../src/features/booking-confirmation/services/mockData.ts', import.meta.url), 'utf8');
const fixtureCode = ts.transpileModule(fixtureSource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { MOCK_BOOKING_CONFIRMATION } = await import('data:text/javascript;base64,' + Buffer.from(fixtureCode).toString('base64'));

async function loadApi(dev, mock, client) {
  let code = ts.transpileModule(apiSource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  code = code
    .replace(/import .* from ['"]@\/api\/endpoints['"];?/, 'const ENDPOINTS = dependencies.endpoints;')
    .replace(/import .* from ['"]@\/lib\/apiClient['"];?/, 'const apiClient = dependencies.client;')
    .replace(/import .* from ['"]\.\.\/services\/mockData['"];?/, 'const MOCK_BOOKING_CONFIRMATION = dependencies.fixture;')
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_BOOKING_CONFIRMATION_MOCK', JSON.stringify(mock));
  const dependencies = {
    client,
    fixture: MOCK_BOOKING_CONFIRMATION,
    endpoints: { BOOKING_CONFIRMATION: { DETAIL: id => '/rooms/' + id, CONFIRM: '/initiate' } },
  };
  // Inject dependencies into an isolated module without changing the shared client.
  const factoryCode = code.replace('export const bookingConfirmationApi', 'const bookingConfirmationApi')
    .replace('export default bookingConfirmationApi;', 'return bookingConfirmationApi;');
  return new Function('dependencies', factoryCode)(dependencies);
}

const payload = { roomId: 'room-test', requestCode: 'REQ', depositAmount: 4500000, isTermsAccepted: true };
for (const dev of [true, false]) {
  for (const method of ['get', 'post']) {
    for (const statusCode of [400, 401, 403, 409, 422, 500, 0]) {
      const failure = { statusCode, message: statusCode ? 'failure' : 'timeout' };
      const client = { [method]: async () => { throw failure; } };
      const api = await loadApi(dev, 'false', client);
      await assert.rejects(
        method === 'get' ? api.getBookingConfirmation('room-test') : api.confirmRoomBooking(payload),
        error => error === failure,
      );
    }
    const api = await loadApi(dev, 'false', { [method]: async () => ({ data: {} }) });
    await assert.rejects(method === 'get' ? api.getBookingConfirmation('room-test') : api.confirmRoomBooking(payload));
  }
}
let calls = 0;
const client = {
  get: async () => { calls++; return { data: { data: MOCK_BOOKING_CONFIRMATION } }; },
  post: async () => { calls++; return { data: { data: { transactionCode: 'real' } } }; },
};
const mockApi = await loadApi(true, 'true', client);
assert.equal((await mockApi.getBookingConfirmation('room-test')).room.id, 'room-test');
assert.equal((await mockApi.confirmRoomBooking(payload)).status, 'AWAITING_DEPOSIT');
assert.equal(calls, 0);
const productionApi = await loadApi(false, 'true', client);
assert.equal(await productionApi.getBookingConfirmation('room-test'), MOCK_BOOKING_CONFIRMATION);
assert.equal((await productionApi.confirmRoomBooking(payload)).transactionCode, 'real');
assert.equal(calls, 2);
console.log('Booking Confirmation API regression tests passed.');
