import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { QueryClient } from '@tanstack/react-query';
import ts from 'typescript';

for (const hookName of ['useCreateContractRenewal', 'useCancelContractRenewal']) {
  const source = await readFile(new URL('../src/features/contract-renewal/hooks/' + hookName + '.ts', import.meta.url), 'utf8');
  let code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  code = code
    .replace(/import .* from ['"]@tanstack\/react-query['"];?/, 'const {useMutation, useQueryClient} = dependencies;')
    .replace(/import .* from ['"]@\/features\/contract-detail\/hooks\/contractDetailKeys['"];?/, 'const contractDetailKeys = { all: ["contract-detail"] };')
    .replace(/import .* from ['"]@\/features\/contracts\/hooks\/contractKeys['"];?/, 'const contractKeys = { all: ["contracts"] };')
    .replace(/import .* from ['"]\.\.\/api\/contractRenewalApi['"];?/, 'const contractRenewalApi = {};')
    .replace(/import .* from ['"]\.\/contractRenewalKeys['"];?/, 'const contractRenewalKeys = dependencies.keys;')
    .replace('export function ' + hookName, 'function ' + hookName)
    .replace('export default ' + hookName + ';', 'return ' + hookName + ';');
  for (const routeId of [' alias ', 'canonical', '']) {
    const client = new QueryClient();
    const invalidated = [];
    const origInvalidate = client.invalidateQueries.bind(client);
    client.invalidateQueries = (opts) => {
      invalidated.push(opts?.queryKey?.[0]);
      return origInvalidate(opts);
    };
    const keys = { detail: id => ['contract-renewal', id], create: () => ['create'], cancel: () => ['cancel'] };
    for (const id of ['alias', 'canonical', 'other']) {
      client.setQueryData(keys.detail(id), { id, activeRenewal: { id: 'previous' } });
    }
    const hook = new Function('dependencies', code)({
      useMutation: options => options,
      useQueryClient: () => client,
      keys,
    });
    const options = hook(routeId);
    const response = { renewalId: 'new', status: 'PENDING', proposedEndDate: '01/01/2028', estimatedDurationLabel: '6 tháng', submittedAt: 'now' };
    options.onSuccess(response, { contractId: ' canonical ' });
    const affectedIds = new Set([routeId.trim(), 'canonical'].filter(Boolean));
    for (const id of affectedIds) {
      const renewal = client.getQueryData(keys.detail(id)).activeRenewal;
      assert.equal(renewal?.id ?? null, hookName === 'useCreateContractRenewal' ? 'new' : null);
      if (hookName === 'useCreateContractRenewal') {
        assert.equal(renewal.note, null);
      }
    }
    assert(invalidated.includes('contracts') && invalidated.includes('contract-detail'));
    assert.equal(client.getQueryData(keys.detail('other')).activeRenewal.id, 'previous');
    client.clear();
  }
}
console.log('Contract Renewal cache alias regression tests passed.');
