import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

const apiSource = await readFile(
  new URL('../src/features/contract-confirmation/api/contractConfirmationApi.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/contract-confirmation/services/mockData.ts', import.meta.url),
  'utf8'
);

const DEFAULT_DEPOSIT_DEADLINE_HOURS = 72;

const fixtureCode = ts.transpileModule(fixtureSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { MOCK_CONTRACT_CONFIRMATION_DETAIL, MOCK_CONTRACT_CONFIRMATION_BY_ID } = await import(
  'data:text/javascript;base64,' + Buffer.from(fixtureCode).toString('base64')
);

async function loadApi(dev, mock, client) {
  let code = ts.transpileModule(apiSource, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  code = code
    .replace(/import .* from ['"]@\/api\/endpoints['"];?/, 'const ENDPOINTS = dependencies.endpoints;')
    .replace(/import .* from ['"]@\/lib\/apiClient['"];?/, 'const apiClient = dependencies.client;')
    .replace(
      /import .* from ['"]\.\.\/constants['"];?/,
      'const { DEFAULT_DEPOSIT_DEADLINE_HOURS } = dependencies.constants;'
    )
    .replace(
      /import[\s\S]*?from ['"]\.\.\/services\/mockData['"];?/,
      'const { MOCK_CONTRACT_CONFIRMATION_BY_ID, MOCK_CONTRACT_CONFIRMATION_DETAIL } = dependencies.fixtures;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_CONTRACT_CONFIRMATION_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    constants: { DEFAULT_DEPOSIT_DEADLINE_HOURS },
    fixtures: { MOCK_CONTRACT_CONFIRMATION_BY_ID, MOCK_CONTRACT_CONFIRMATION_DETAIL },
    endpoints: {
      CONTRACT_CONFIRMATION: {
        DETAIL: (id) => '/contracts/' + id,
        ACCEPT: (id) => '/contracts/' + id + '/accept',
        REQUEST_REVISION: (id) => '/contracts/' + id + '/request-revision',
      },
    },
  };

  const factoryCode = code
    .replace('export const contractConfirmationApi', 'const contractConfirmationApi')
    .replace('export default contractConfirmationApi;', 'return contractConfirmationApi;');
  return new Function('dependencies', factoryCode)(dependencies);
}

const acceptPayload = { contractId: 'rm-ctr-003', isTermsConfirmed: true };
const revisionPayload = {
  contractId: 'rm-ctr-003',
  note: 'Cần cập nhật lại chỉ số điện đầu kỳ thực tế trên công tơ.',
};

for (const dev of [true, false]) {
  for (const statusCode of [400, 401, 403, 404, 409, 422, 500, 0]) {
    const failure = { statusCode, message: statusCode ? 'failure' : 'timeout' };
    const client = {
      get: async () => {
        throw failure;
      },
      patch: async () => {
        throw failure;
      },
    };
    const api = await loadApi(dev, 'false', client);
    await assert.rejects(
      api.getContractForConfirmation('rm-ctr-003'),
      (error) => error === failure
    );
    await assert.rejects(
      api.acceptContractTerms(acceptPayload),
      (error) => error === failure
    );
    await assert.rejects(
      api.requestContractRevision(revisionPayload),
      (error) => error === failure
    );
  }

  for (const emptyData of [{}, { data: null }]) {
    const api = await loadApi(dev, 'false', {
      get: async () => ({ data: emptyData }),
      patch: async () => ({ data: emptyData }),
    });
    await assert.rejects(api.getContractForConfirmation('rm-ctr-003'));
    await assert.rejects(api.acceptContractTerms(acceptPayload));
    await assert.rejects(api.requestContractRevision(revisionPayload));
  }
}

let calls = 0;
const client = {
  get: async () => {
    calls++;
    return { data: { data: MOCK_CONTRACT_CONFIRMATION_DETAIL } };
  },
  patch: async () => {
    calls++;
    return { data: { data: { nextStatus: 'REAL_BACKEND' } } };
  },
};

const mockApi = await loadApi(true, 'true', client);
assert.equal((await mockApi.getContractForConfirmation('contract-test')).id, 'contract-test');
assert.equal((await mockApi.getContractForConfirmation('RM-CTR-002')).viewerRole, 'CO_RESIDENT');
assert.equal((await mockApi.getContractForConfirmation('ctr-003')).room.title, 'Phòng C-104');
assert.equal((await mockApi.acceptContractTerms(acceptPayload)).nextStatus, 'AWAITING_DEPOSIT');
assert.equal((await mockApi.requestContractRevision(revisionPayload)).nextStatus, 'DRAFT');
assert.equal(calls, 0);

const productionApi = await loadApi(false, 'true', client);
assert.equal(
  await productionApi.getContractForConfirmation('rm-ctr-003'),
  MOCK_CONTRACT_CONFIRMATION_DETAIL
);
assert.equal((await productionApi.acceptContractTerms(acceptPayload)).nextStatus, 'REAL_BACKEND');
assert.equal(
  (await productionApi.requestContractRevision(revisionPayload)).nextStatus,
  'REAL_BACKEND'
);
assert.equal(calls, 3);

console.log('Contract Confirmation API regression tests passed.');
