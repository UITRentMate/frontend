import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(new URL('../src/features/booking-detail/api/bookingDetailApi.ts', import.meta.url), 'utf8');
const fixtureSource = await readFile(new URL('../src/features/booking-detail/services/mockData.ts', import.meta.url), 'utf8');
const fixtureCode = ts.transpileModule(fixtureSource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { MOCK_BOOKING_DETAIL } = await import('data:text/javascript;base64,' + Buffer.from(fixtureCode).toString('base64'));

async function loadApi(dev, mock, client) {
  let code = ts.transpileModule(apiSource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  code = code
    .replace(/import .* from ['"]@\/api\/endpoints['"];?/, 'const ENDPOINTS = dependencies.endpoints;')
    .replace(/import .* from ['"]@\/lib\/apiClient['"];?/, 'const apiClient = dependencies.client;')
    .replace(/import .* from ['"]\.\.\/services\/mockData['"];?/, 'const MOCK_BOOKING_DETAIL = dependencies.fixture;')
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_BOOKING_DETAIL_MOCK', JSON.stringify(mock));
  const dependencies = {
    client,
    fixture: MOCK_BOOKING_DETAIL,
    endpoints: { BOOKING_DETAIL: { DETAIL: id => '/rooms/' + id, INITIATE_PAYMENT: '/initiate' } },
  };
  // Inject dependencies into an isolated module without changing the shared client.
  const factoryCode = code.replace('export const bookingDetailApi', 'const bookingDetailApi')
    .replace('export default bookingDetailApi;', 'return bookingDetailApi;');
  return new Function('dependencies', factoryCode)(dependencies);
}

const payload = { roomId: 'room-test', requestCode: 'REQ', depositAmount: 4500000 };
for (const dev of [true, false]) {
  for (const method of ['get', 'post']) {
    for (const statusCode of [400, 401, 403, 409, 422, 500, 0]) {
      const failure = { statusCode, message: statusCode ? 'failure' : 'timeout' };
      const client = { [method]: async () => { throw failure; } };
      const api = await loadApi(dev, 'false', client);
      await assert.rejects(
        method === 'get' ? api.getBookingDetail('room-test') : api.initiateDepositPayment(payload),
        error => error === failure,
      );
    }
    for (const emptyData of [{}, { data: null }]) {
      const api = await loadApi(dev, 'false', { [method]: async () => ({ data: emptyData }) });
      await assert.rejects(method === 'get' ? api.getBookingDetail('room-test') : api.initiateDepositPayment(payload));
    }
  }
}
let calls = 0;
const client = {
  get: async () => { calls++; return { data: { data: MOCK_BOOKING_DETAIL } }; },
  post: async () => { calls++; return { data: { data: { transactionCode: 'real' } } }; },
};
const mockApi = await loadApi(true, 'true', client);
assert.equal((await mockApi.getBookingDetail('room-test')).room.id, 'room-test');
assert.equal((await mockApi.initiateDepositPayment(payload)).status, 'AWAITING_PAYMENT');
assert.equal(calls, 0);
const productionApi = await loadApi(false, 'true', client);
assert.equal(await productionApi.getBookingDetail('room-test'), MOCK_BOOKING_DETAIL);
assert.equal((await productionApi.initiateDepositPayment(payload)).transactionCode, 'real');
assert.equal(calls, 2);
console.log('Booking Detail API regression tests passed.');
