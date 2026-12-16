import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(new URL('../src/features/deposit-payment/api/depositPaymentApi.ts', import.meta.url), 'utf8');
const fixtureSource = await readFile(new URL('../src/features/deposit-payment/services/mockData.ts', import.meta.url), 'utf8');
const fixtureCode = ts.transpileModule(fixtureSource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const { MOCK_DEPOSIT_PAYMENT_SUMMARY } = await import('data:text/javascript;base64,' + Buffer.from(fixtureCode).toString('base64'));

async function loadApi(dev, mock, client) {
  let code = ts.transpileModule(apiSource, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  code = code
    .replace(/import .* from ['"]@\/api\/endpoints['"];?/, 'const ENDPOINTS = dependencies.endpoints;')
    .replace(/import .* from ['"]@\/lib\/apiClient['"];?/, 'const apiClient = dependencies.client;')
    .replace(/import .* from ['"]\.\.\/services\/mockData['"];?/, 'const MOCK_DEPOSIT_PAYMENT_SUMMARY = dependencies.fixture;')
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_DEPOSIT_PAYMENT_MOCK', JSON.stringify(mock));
  const dependencies = {
    client,
    fixture: MOCK_DEPOSIT_PAYMENT_SUMMARY,
    endpoints: { DEPOSIT_PAYMENT: { SUMMARY: id => '/rooms/' + id, TRANSACTIONS: '/initiate' } },
  };
  // Inject dependencies into an isolated module without changing the shared client.
  const factoryCode = code.replace('export const depositPaymentApi', 'const depositPaymentApi')
    .replace('export default depositPaymentApi;', 'return depositPaymentApi;');
  return new Function('dependencies', factoryCode)(dependencies);
}

const payload = { roomId: 'room-test', requestCode: 'REQ', amount: 4500000, gateway: 'VNPAY' };
for (const dev of [true, false]) {
  for (const method of ['get', 'post']) {
    for (const statusCode of [400, 401, 403, 409, 422, 500, 0]) {
      const failure = { statusCode, message: statusCode ? 'failure' : 'timeout' };
      const client = { [method]: async () => { throw failure; } };
      const api = await loadApi(dev, 'false', client);
      await assert.rejects(
        method === 'get' ? api.getDepositPaymentSummary('room-test') : api.createDepositTransaction(payload),
        error => error === failure,
      );
    }
    for (const emptyData of [{}, { data: null }]) {
      const api = await loadApi(dev, 'false', { [method]: async () => ({ data: emptyData }) });
      await assert.rejects(method === 'get' ? api.getDepositPaymentSummary('room-test') : api.createDepositTransaction(payload));
    }
  }
}
let calls = 0;
const client = {
  get: async () => { calls++; return { data: { data: MOCK_DEPOSIT_PAYMENT_SUMMARY } }; },
  post: async () => { calls++; return { data: { data: { transactionCode: 'real' } } }; },
};
const mockApi = await loadApi(true, 'true', client);
assert.equal((await mockApi.getDepositPaymentSummary('room-test')).roomId, 'room-test');
assert.equal((await mockApi.createDepositTransaction(payload)).status, 'PENDING_GATEWAY');
assert.equal(calls, 0);
const productionApi = await loadApi(false, 'true', client);
assert.equal(await productionApi.getDepositPaymentSummary('room-test'), MOCK_DEPOSIT_PAYMENT_SUMMARY);
assert.equal((await productionApi.createDepositTransaction(payload)).transactionCode, 'real');
assert.equal(calls, 2);
console.log('Deposit Payment API regression tests passed.');
