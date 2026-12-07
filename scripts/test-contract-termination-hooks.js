import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { QueryClient } from '@tanstack/react-query';
import ts from 'typescript';

for (const hookName of ['useCreateTerminationNotice']) {
  const source = await readFile(new URL('../src/features/contract-termination/hooks/' + hookName + '.ts', import.meta.url), 'utf8');
  let code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  code = code
    .replace(/import .* from ['"]@tanstack\/react-query['"];?/, 'const {useMutation, useQueryClient} = dependencies;')
    .replace(/import .* from ['"]@\/features\/contract-detail\/hooks\/contractDetailKeys['"];?/, 'const contractDetailKeys = { all: ["contract-detail"] };')
    .replace(/import .* from ['"]@\/features\/contract-renewal\/hooks\/contractRenewalKeys['"];?/, 'const contractRenewalKeys = { all: ["contract-renewal"] };')
    .replace(/import .* from ['"]@\/features\/contracts\/hooks\/contractKeys['"];?/, 'const contractKeys = { all: ["contracts"] };')
    .replace(/import .* from ['"]\.\.\/api\/contractTerminationApi['"];?/, 'const contractTerminationApi = {};')
    .replace(/import .* from ['"]\.\/contractTerminationKeys['"];?/, 'const contractTerminationKeys = dependencies.keys;')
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
    const keys = { detail: id => ['contract-termination', id], createNotice: () => ['create'] };
    for (const id of ['alias', 'canonical', 'other']) {
      client.setQueryData(keys.detail(id), { id, activeNotice: { id: 'previous' } });
    }
    const hook = new Function('dependencies', code)({
      useMutation: options => options,
      useQueryClient: () => client,
      keys,
    });
    const options = hook(routeId);
    const response = { noticeId: 'new', status: 'PENDING', plannedMoveout: '01/01/2028', submittedAt: 'now' };
    options.onSuccess(response, { contractId: ' canonical ' });
    const affectedIds = new Set([routeId.trim(), 'canonical'].filter(Boolean));
    for (const id of affectedIds) {
      const notice = client.getQueryData(keys.detail(id)).activeNotice;
      assert.equal(notice?.id ?? null, 'new');
      assert.equal(notice.reasonLabel, null);
      assert.equal(notice.note, null);
      assert.equal(notice.isShortNotice, false);
    }
    assert(
      invalidated.includes('contracts') &&
        invalidated.includes('contract-detail') &&
        invalidated.includes('contract-renewal')
    );
    assert.equal(client.getQueryData(keys.detail('other')).activeNotice.id, 'previous');
    client.clear();
  }
}
console.log('Contract Termination cache alias regression tests passed.');
