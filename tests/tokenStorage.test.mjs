// Compatible with Node.js 20.19+ / 22 LTS / 24+: node --test tests/tokenStorage.test.mjs
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { beforeEach, test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const LEGACY_KEYS = [
  'rentmate_access_token',
  'rentmate_user_data',
  'rentmate_remember_me',
];

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => {
      store.set(key, String(value));
    },
    removeItem: (key) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };
}

function seedLegacyKeys(local, session) {
  local.setItem('rentmate_access_token', 'stale-local-jwt');
  local.setItem('rentmate_user_data', JSON.stringify({ idCardNumber: '079204001234' }));
  local.setItem('rentmate_remember_me', 'true');
  session.setItem('rentmate_access_token', 'stale-session-jwt');
  session.setItem('rentmate_user_data', JSON.stringify({ email: 'stale@rentmate.vn' }));
  session.setItem('rentmate_remember_me', 'true');
}

function installStorages(local, session) {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    writable: true,
    value: local,
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    writable: true,
    value: session,
  });
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: {
      localStorage: local,
      sessionStorage: session,
    },
  });
}

// Pre-seed legacy keys BEFORE importing tokenStorage so module-load cleanup is tested.
const preloadLocal = createMemoryStorage();
const preloadSession = createMemoryStorage();
seedLegacyKeys(preloadLocal, preloadSession);
preloadLocal.setItem('other_unrelated_key', 'keep-me');
preloadSession.setItem('other_session_key', 'keep-me-too');
installStorages(preloadLocal, preloadSession);

const { tokenStorage } = await import('../src/utils/tokenStorage.ts');
const axiosModule = await import('axios');
const axios = axiosModule.default;
const {
  refreshAccessTokenShared,
  setActiveSessionExpectedUser,
  setTokenRefreshedHandler,
  setUnauthorizedHandler,
} = await import('../src/lib/apiClient.ts');

let mockLocal = preloadLocal;
let mockSession = preloadSession;

const preloadSnapshot = {
  localLegacy: LEGACY_KEYS.map((key) => preloadLocal.getItem(key)),
  sessionLegacy: LEGACY_KEYS.map((key) => preloadSession.getItem(key)),
  localOther: preloadLocal.getItem('other_unrelated_key'),
  sessionOther: preloadSession.getItem('other_session_key'),
  initialToken: tokenStorage.getAccessToken(),
  initialUser: tokenStorage.getUser(),
  initialRemembered: tokenStorage.isRemembered(),
};

beforeEach(() => {
  mockLocal = createMemoryStorage();
  mockSession = createMemoryStorage();
  installStorages(mockLocal, mockSession);
  setUnauthorizedHandler(null);
  setTokenRefreshedHandler(null);
  setActiveSessionExpectedUser(null);
  try {
    tokenStorage.clearAuth();
  } catch {
    // Allow RED phase before clearAuth swallows storage errors
  }
});

test('module load wipes pre-seeded legacy auth keys and ignores unrelated keys', () => {
  assert.deepEqual(preloadSnapshot.localLegacy, [null, null, null]);
  assert.deepEqual(preloadSnapshot.sessionLegacy, [null, null, null]);
  assert.equal(preloadSnapshot.localOther, 'keep-me');
  assert.equal(preloadSnapshot.sessionOther, 'keep-me-too');
  assert.equal(preloadSnapshot.initialToken, null);
  assert.equal(preloadSnapshot.initialUser, null);
  assert.equal(preloadSnapshot.initialRemembered, false);
});

test('setAccessToken stores JWT in memory only and scrubs legacy Web Storage keys', () => {
  seedLegacyKeys(mockLocal, mockSession);
  mockLocal.setItem('unrelated', 'ok');

  tokenStorage.setAccessToken('jwt-1', true);

  assert.equal(tokenStorage.getAccessToken(), 'jwt-1');
  assert.equal(tokenStorage.isRemembered(), false);
  for (const key of LEGACY_KEYS) {
    assert.equal(mockLocal.getItem(key), null);
    assert.equal(mockSession.getItem(key), null);
  }
  assert.equal(mockLocal.getItem('unrelated'), 'ok');
});

test('setUser writes zero bytes to Web Storage and getUser always returns null', () => {
  seedLegacyKeys(mockLocal, mockSession);
  // Clear legacy keys first so we can verify setUser itself writes nothing.
  mockLocal.clear();
  mockSession.clear();

  tokenStorage.setUser(
    {
      id: 'u-1',
      idCardNumber: '079204001234',
      dateOfBirth: '2004-01-01',
      address: '123 Le Loi',
      email: 'user@rentmate.vn',
      phoneNumber: '0901234567',
    },
    true,
  );

  assert.equal(mockLocal.length, 0);
  assert.equal(mockSession.length, 0);
  assert.equal(tokenStorage.getUser(), null);
});

test('clearAuth clears RAM token, removes legacy keys, and never throws on blocked storage', () => {
  tokenStorage.setAccessToken('jwt-2', true);
  seedLegacyKeys(mockLocal, mockSession);

  tokenStorage.clearAuth();

  assert.equal(tokenStorage.getAccessToken(), null);
  for (const key of LEGACY_KEYS) {
    assert.equal(mockLocal.getItem(key), null);
    assert.equal(mockSession.getItem(key), null);
  }

  tokenStorage.setAccessToken('jwt-3');
  const throwingStorage = {
    getItem() {
      throw new Error('SecurityError');
    },
    setItem() {
      throw new Error('SecurityError');
    },
    removeItem() {
      throw new Error('SecurityError');
    },
    clear() {
      throw new Error('SecurityError');
    },
    key() {
      return null;
    },
    length: 0,
  };
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    writable: true,
    value: {
      get localStorage() {
        throw new Error('SecurityError');
      },
      sessionStorage: throwingStorage,
    },
  });
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    writable: true,
    value: throwingStorage,
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    writable: true,
    value: throwingStorage,
  });

  assert.doesNotThrow(() => tokenStorage.clearAuth());
  assert.equal(tokenStorage.getAccessToken(), null);
  assert.doesNotThrow(() => tokenStorage.setAccessToken('jwt-4'));
  assert.equal(tokenStorage.getAccessToken(), 'jwt-4');
});

test('refreshAccessTokenShared silentOnAuthFailure handles 401/403/missing token without notifying or setting conflict notice', async () => {
  const originalPost = axios.post;
  let unauthorizedCalls = 0;
  setUnauthorizedHandler(() => {
    unauthorizedCalls += 1;
  });

  try {
    for (const failure of [
      () =>
        Promise.reject(
          Object.assign(new Error('Unauthorized'), {
            isAxiosError: true,
            response: { status: 401, data: { code: 'UNAUTHORIZED', message: 'Expired' }, headers: {} },
          }),
        ),
      () =>
        Promise.reject(
          Object.assign(new Error('Forbidden'), {
            isAxiosError: true,
            response: { status: 403, data: { code: 'FORBIDDEN', message: 'Forbidden' }, headers: {} },
          }),
        ),
      () => Promise.resolve({ data: { accessToken: '', expiresIn: 0 } }),
    ]) {
      seedLegacyKeys(mockLocal, mockSession);
      let postCalls = 0;
      axios.post = () => {
        postCalls += 1;
        return failure();
      };

      const [first, second] = await Promise.all([
        refreshAccessTokenShared({ silentOnAuthFailure: true }),
        refreshAccessTokenShared({ silentOnAuthFailure: true }),
      ]);

      assert.equal(first, null);
      assert.equal(second, null);
      assert.equal(postCalls, 1);
      assert.equal(unauthorizedCalls, 0);
      assert.equal(mockSession.getItem('rentmate_auth_conflict_notice'), null);
      assert.equal(tokenStorage.getAccessToken(), null);
      for (const key of LEGACY_KEYS) {
        assert.equal(mockLocal.getItem(key), null);
        assert.equal(mockSession.getItem(key), null);
      }
    }
  } finally {
    axios.post = originalPost;
  }
});

test('refreshAccessTokenShared stores refreshed JWT in memory only, fires handler once, and deduplicates mixed callers', async () => {
  const originalPost = axios.post;
  let postCalls = 0;
  const refreshedTokens = [];
  let unauthorizedCalls = 0;
  setTokenRefreshedHandler((token) => refreshedTokens.push(token));
  setUnauthorizedHandler(() => {
    unauthorizedCalls += 1;
  });

  try {
    axios.post = async () => {
      postCalls += 1;
      await new Promise((resolve) => setTimeout(resolve, 10));
      return { data: { accessToken: 'fresh-jwt', expiresIn: 900 } };
    };

    const [a, b] = await Promise.all([
      refreshAccessTokenShared({ silentOnAuthFailure: true }),
      refreshAccessTokenShared(),
    ]);

    assert.equal(a, 'fresh-jwt');
    assert.equal(b, 'fresh-jwt');
    assert.equal(postCalls, 1);
    assert.deepEqual(refreshedTokens, ['fresh-jwt']);
    assert.equal(tokenStorage.getAccessToken(), 'fresh-jwt');
    assert.equal(mockLocal.length, 0);
    assert.equal(mockSession.length, 0);

    // Mixed silent + non-silent failure: silent resolves null, non-silent rejects and notifies once.
    axios.post = async () => {
      postCalls += 1;
      await new Promise((resolve) => setTimeout(resolve, 10));
      throw Object.assign(new Error('Unauthorized'), {
        isAxiosError: true,
        response: { status: 401, data: { code: 'UNAUTHORIZED', message: 'Expired' }, headers: {} },
      });
    };

    const [silentResult, strictResult] = await Promise.allSettled([
      refreshAccessTokenShared({ silentOnAuthFailure: true }),
      refreshAccessTokenShared(),
    ]);

    assert.equal(postCalls, 2);
    assert.equal(silentResult.status, 'fulfilled');
    assert.equal(silentResult.value, null);
    assert.equal(strictResult.status, 'rejected');
    assert.equal(unauthorizedCalls, 1);
    assert.equal(mockSession.getItem('rentmate_auth_conflict_notice'), null);
  } finally {
    axios.post = originalPost;
  }
});

test('stale silent refresh 401 does not wipe a newer in-memory login token', async () => {
  const originalPost = axios.post;
  let resolvePost;
  try {
    axios.post = () =>
      new Promise((_, reject) => {
        resolvePost = () =>
          reject(
            Object.assign(new Error('Unauthorized'), {
              isAxiosError: true,
              response: { status: 401, data: { code: 'UNAUTHORIZED', message: 'No cookie' }, headers: {} },
            }),
          );
      });

    const pending = refreshAccessTokenShared({ silentOnAuthFailure: true });
    tokenStorage.setAccessToken('fresh-login-jwt');
    resolvePost();

    const result = await pending;
    assert.equal(result, null);
    assert.equal(tokenStorage.getAccessToken(), 'fresh-login-jwt');
  } finally {
    axios.post = originalPost;
  }
});
