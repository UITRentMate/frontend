import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { maskIdCardNumber, matchesIdCardQuery } = await import('../src/utils/maskPii.ts');

test('maskIdCardNumber masks all digits except the last 4', () => {
  assert.equal(maskIdCardNumber('079204001234'), '********1234');
  assert.equal(maskIdCardNumber('123456789'), '*****6789');
  assert.equal(maskIdCardNumber(' 079204001234 '), '********1234');
});

test('maskIdCardNumber masks short values completely and returns empty string for blank inputs', () => {
  assert.equal(maskIdCardNumber('1234'), '****');
  assert.equal(maskIdCardNumber('12'), '**');
  assert.equal(maskIdCardNumber(null), '');
  assert.equal(maskIdCardNumber(undefined), '');
  assert.equal(maskIdCardNumber('   '), '');
});

test('matchesIdCardQuery accepts exact last-4 or full 9-12 digit queries only', () => {
  assert.equal(matchesIdCardQuery('079204001234', '1234'), true);
  assert.equal(matchesIdCardQuery('079204001234', ' 1234 '), true);
  assert.equal(matchesIdCardQuery('079204001234', '079204001234'), true);
  assert.equal(matchesIdCardQuery('123456789', '123456789'), true);
  assert.equal(matchesIdCardQuery(' 079204001234 ', '079204001234'), true);
});

test('matchesIdCardQuery rejects probing substrings, mismatches, and blank values', () => {
  const probes = ['0', '07', '079', '07920', '07920400', '5678', '079204001235', ''];
  for (const probe of probes) {
    assert.equal(
      matchesIdCardQuery('079204001234', probe),
      false,
      `Expected query "${probe}" to be rejected`,
    );
  }
  assert.equal(matchesIdCardQuery('079204001234', '   '), false);
  assert.equal(matchesIdCardQuery('079204001234', '12a4'), false);
  assert.equal(matchesIdCardQuery('079204001234', '0792040012345'), false);
  assert.equal(matchesIdCardQuery(null, '1234'), false);
  assert.equal(matchesIdCardQuery('', '1234'), false);
  assert.equal(matchesIdCardQuery('   ', '1234'), false);
});
