import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

import { calculateEstimatedRenewalDuration } from '../src/features/contract-renewal/utils/validation.ts';

const apiSource = await readFile(
  new URL('../src/features/contract-renewal/api/contractRenewalApi.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/contract-renewal/services/mockData.ts', import.meta.url),
  'utf8'
);

const fixtureCode = ts.transpileModule(fixtureSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { MOCK_CONTRACT_RENEWAL_CONTEXT, MOCK_CONTRACT_RENEWAL_BY_ID } = await import(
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
      /import[\s\S]*?from ['"]\.\.\/services\/mockData['"];?/,
      'const { MOCK_CONTRACT_RENEWAL_BY_ID, MOCK_CONTRACT_RENEWAL_CONTEXT } = dependencies.fixtures;'
    )
    .replace(
      /import .* from ['"]\.\.\/utils\/validation['"];?/,
      'const { calculateEstimatedRenewalDuration } = dependencies.validation;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_CONTRACT_RENEWAL_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    fixtures: { MOCK_CONTRACT_RENEWAL_BY_ID, MOCK_CONTRACT_RENEWAL_CONTEXT },
    validation: { calculateEstimatedRenewalDuration },
    endpoints: {
      CONTRACT_RENEWAL: {
        DETAIL: (id) => '/contracts/' + id,
        RENEWALS: (id) => '/contracts/' + id + '/renewals',
        CANCEL: (id, renewalId) => '/contracts/' + id + '/renewals/' + renewalId + '/cancel',
      },
    },
  };

  const factoryCode = code
    .replace('export const contractRenewalApi', 'const contractRenewalApi')
    .replace('export default contractRenewalApi;', 'return contractRenewalApi;');
  return new Function('dependencies', factoryCode)(dependencies);
}

const createPayload = {
  contractId: 'rm-ctr-001',
  proposedEndDate: '31/10/2028',
  note: 'Mong muốn tiếp tục thuê thêm 12 tháng.',
};
const cancelPayload = {
  contractId: 'rm-ctr-001',
  renewalId: 'ren-001',
};

for (const dev of [true, false]) {
  for (const statusCode of [400, 401, 403, 404, 409, 422, 500, 0]) {
    const failure = { statusCode, message: statusCode ? 'failure' : 'timeout' };
    const client = {
      get: async () => {
        throw failure;
      },
      post: async () => {
        throw failure;
      },
      patch: async () => {
        throw failure;
      },
    };
    const api = await loadApi(dev, 'false', client);
    await assert.rejects(
      api.getContractRenewalContext('rm-ctr-001'),
      (error) => error === failure
    );
    await assert.rejects(
      api.createContractRenewal(createPayload),
      (error) => error === failure
    );
    await assert.rejects(
      api.cancelContractRenewal(cancelPayload),
      (error) => error === failure
    );
  }

  for (const emptyData of [{}, { data: null }]) {
    const api = await loadApi(dev, 'false', {
      get: async () => ({ data: emptyData }),
      post: async () => ({ data: emptyData }),
      patch: async () => ({ data: emptyData }),
    });
    await assert.rejects(api.getContractRenewalContext('rm-ctr-001'));
    await assert.rejects(api.createContractRenewal(createPayload));
    await assert.rejects(api.cancelContractRenewal(cancelPayload));
  }
}

let calls = 0;
const client = {
  get: async () => {
    calls++;
    return { data: { data: MOCK_CONTRACT_RENEWAL_CONTEXT } };
  },
  post: async () => {
    calls++;
    return { data: { data: { status: 'REAL_BACKEND_POST' } } };
  },
  patch: async () => {
    calls++;
    return { data: { data: { status: 'REAL_BACKEND_PATCH' } } };
  },
};

const mockApi = await loadApi(true, 'true', client);
assert.equal((await mockApi.getContractRenewalContext('contract-test')).id, 'contract-test');
assert.equal((await mockApi.getContractRenewalContext('RM-CTR-002')).viewerRole, 'CO_RESIDENT');
const createdMock = await mockApi.createContractRenewal(createPayload);
assert.equal(createdMock.status, 'PENDING');
assert.equal(createdMock.estimatedDurationLabel, '12 tháng (đến 31/10/2028)');
assert.equal((await mockApi.cancelContractRenewal(cancelPayload)).status, 'CANCELLED');
assert.equal(calls, 0);

const productionApi = await loadApi(false, 'true', client);
assert.equal(
  await productionApi.getContractRenewalContext('rm-ctr-001'),
  MOCK_CONTRACT_RENEWAL_CONTEXT
);
assert.equal((await productionApi.createContractRenewal(createPayload)).status, 'REAL_BACKEND_POST');
assert.equal((await productionApi.cancelContractRenewal(cancelPayload)).status, 'REAL_BACKEND_PATCH');
assert.equal(calls, 3);

console.log('Contract Renewal API regression tests passed.');
