import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

import {
  addDaysToDMY,
  isShortNoticeMoveout,
} from '../src/features/contract-termination/utils/validation.ts';

const apiSource = await readFile(
  new URL('../src/features/contract-termination/api/contractTerminationApi.ts', import.meta.url),
  'utf8'
);
const fixtureSource = await readFile(
  new URL('../src/features/contract-termination/services/mockData.ts', import.meta.url),
  'utf8'
);

const fixtureCode = ts.transpileModule(fixtureSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { MOCK_CONTRACT_TERMINATION_CONTEXT, MOCK_CONTRACT_TERMINATION_BY_ID } = await import(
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
      'const { MOCK_CONTRACT_TERMINATION_BY_ID, MOCK_CONTRACT_TERMINATION_CONTEXT } = dependencies.fixtures;'
    )
    .replace(
      /import .* from ['"]\.\.\/utils\/validation['"];?/,
      'const { isShortNoticeMoveout } = dependencies.validation;'
    )
    .replaceAll('import.meta.env.DEV', String(dev))
    .replaceAll('import.meta.env.VITE_CONTRACT_TERMINATION_MOCK', JSON.stringify(mock));

  const dependencies = {
    client,
    fixtures: { MOCK_CONTRACT_TERMINATION_BY_ID, MOCK_CONTRACT_TERMINATION_CONTEXT },
    validation: { isShortNoticeMoveout },
    endpoints: {
      CONTRACT_TERMINATION: {
        DETAIL: (id) => '/contracts/' + id,
        NOTICES: (id) => '/contracts/' + id + '/termination-notices',
      },
    },
  };

  const factoryCode = code
    .replace('export const contractTerminationApi', 'const contractTerminationApi')
    .replace('export default contractTerminationApi;', 'return contractTerminationApi;');
  return new Function('dependencies', factoryCode)(dependencies);
}

const standardDate = addDaysToDMY(new Date(), 35);
const shortDate = addDaysToDMY(new Date(), 10);
const payload = {
  contractId: 'rm-ctr-001',
  plannedMoveout: standardDate,
  reasonCode: 'CONTRACT_EXPIRY',
  reasonLabel: 'Hết hạn hợp đồng',
  note: 'Bàn giao phòng lúc 9h sáng.',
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
    };
    const api = await loadApi(dev, 'false', client);
    await assert.rejects(
      api.getTerminationContext('rm-ctr-001'),
      (error) => error === failure
    );
    await assert.rejects(
      api.createTerminationNotice(payload),
      (error) => error === failure
    );
  }

  for (const emptyData of [{}, { data: null }]) {
    const api = await loadApi(dev, 'false', {
      get: async () => ({ data: emptyData }),
      post: async () => ({ data: emptyData }),
    });
    await assert.rejects(api.getTerminationContext('rm-ctr-001'));
    await assert.rejects(api.createTerminationNotice(payload));
  }
}

let calls = 0;
const client = {
  get: async () => {
    calls++;
    return { data: { data: MOCK_CONTRACT_TERMINATION_CONTEXT } };
  },
  post: async () => {
    calls++;
    return { data: { data: { status: 'REAL_BACKEND_POST' } } };
  },
};

const mockApi = await loadApi(true, 'true', client);
assert.equal((await mockApi.getTerminationContext('contract-test')).id, 'contract-test');
assert.equal((await mockApi.getTerminationContext('RM-CTR-002')).viewerRole, 'CO_RESIDENT');
assert.equal((await mockApi.createTerminationNotice(payload)).isShortNotice, false);
assert.equal(
  (await mockApi.createTerminationNotice({ ...payload, plannedMoveout: shortDate })).isShortNotice,
  true
);
assert.equal(calls, 0);

const productionApi = await loadApi(false, 'true', client);
assert.equal(
  await productionApi.getTerminationContext('rm-ctr-001'),
  MOCK_CONTRACT_TERMINATION_CONTEXT
);
assert.equal((await productionApi.createTerminationNotice(payload)).status, 'REAL_BACKEND_POST');
assert.equal(calls, 2);

console.log('Contract Termination API regression tests passed.');
