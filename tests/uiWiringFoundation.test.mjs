// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { CHAT_LIMITS, resolveRealtimeSocketConfig } = await import(
  '../src/features/realtime-socket/index.ts'
);

test('resolveRealtimeSocketConfig derives origin from API URL, respects explicit overrides, and normalizes path', () => {
  // Default fallback derives origin (never /api/v1 namespace)
  assert.deepEqual(resolveRealtimeSocketConfig({}), {
    url: 'http://localhost:5000',
    path: CHAT_LIMITS.DEFAULT_SOCKET_PATH,
  });

  // Derives origin from VITE_API_BASE_URL
  assert.deepEqual(
    resolveRealtimeSocketConfig({
      apiBaseUrl: 'https://api.rentmate.vn/api/v1/',
    }),
    {
      url: 'https://api.rentmate.vn',
      path: '/socket.io',
    },
  );

  // Explicit socketUrl strips trailing slashes and overrides apiBaseUrl
  assert.deepEqual(
    resolveRealtimeSocketConfig({
      apiBaseUrl: 'https://api.rentmate.vn/api/v1',
      socketUrl: 'https://ws.rentmate.vn///',
      socketPath: 'custom-socket',
    }),
    {
      url: 'https://ws.rentmate.vn',
      path: '/custom-socket',
    },
  );

  // Relative apiBaseUrl uses originFallback
  assert.deepEqual(
    resolveRealtimeSocketConfig({
      apiBaseUrl: '/api/v1',
      originFallback: 'https://app.rentmate.vn/',
    }),
    {
      url: 'https://app.rentmate.vn',
      path: '/socket.io',
    },
  );

  // Invalid apiBaseUrl safely falls back to originFallback
  assert.deepEqual(
    resolveRealtimeSocketConfig({
      apiBaseUrl: 'not-a-valid-url',
      originFallback: 'http://127.0.0.1:5000',
    }),
    {
      url: 'http://127.0.0.1:5000',
      path: '/socket.io',
    },
  );
});

test('PR 1 foundation keeps real API as default across main.tsx, authApi, profileApi, and .env.example', async () => {
  const [envExample, mainSrc, authApiSrc, profileApiSrc, apiClientSrc, authContextSrc] =
    await Promise.all([
      readFile(new URL('../.env.example', import.meta.url), 'utf8'),
      readFile(new URL('../src/main.tsx', import.meta.url), 'utf8'),
      readFile(new URL('../src/features/auth/services/authApi.ts', import.meta.url), 'utf8'),
      readFile(new URL('../src/features/profile/services/profileApi.ts', import.meta.url), 'utf8'),
      readFile(new URL('../src/lib/apiClient.ts', import.meta.url), 'utf8'),
      readFile(new URL('../src/context/AuthContext.tsx', import.meta.url), 'utf8'),
    ]);

  // .env.example documents real backend defaults
  assert.match(envExample, /^VITE_API_BASE_URL=http:\/\/localhost:5000\/api\/v1$/m);
  assert.match(envExample, /^VITE_USE_MOCK=false$/m);
  assert.match(envExample, /^VITE_SOCKET_PATH=\/socket\.io$/m);

  // main.tsx registers mock handlers ONLY when DEV && VITE_USE_MOCK === 'true'
  assert.match(
    mainSrc,
    /import\.meta\.env\.DEV\s*&&\s*import\.meta\.env\.VITE_USE_MOCK\s*===\s*'true'/,
  );
  assert.doesNotMatch(mainSrc, /VITE_USE_MOCK\s*!==\s*'false'/);

  // authApi and profileApi never silently fallback to mocks in DEV unless VITE_USE_MOCK === 'true'
  const implicitAuthDev = authApiSrc.match(/import\.meta\.env\.DEV(?!\s*&&\s*import\.meta\.env\.VITE_USE_MOCK\s*===\s*'true')/g);
  assert.equal(implicitAuthDev, null);
  const implicitProfileDev = profileApiSrc.match(/import\.meta\.env\.DEV(?!\s*&&\s*import\.meta\.env\.VITE_USE_MOCK\s*===\s*'true')/g);
  assert.equal(implicitProfileDev, null);

  // apiClient exposes API_BASE_URL and setTokenRefreshedHandler and invokes it on refresh
  assert.match(apiClientSrc, /export const API_BASE_URL\b/);
  assert.match(apiClientSrc, /export function setTokenRefreshedHandler\b/);
  assert.match(apiClientSrc, /tokenRefreshedHandler\?\.\(newAccessToken\)/);

  // AuthContext manages realtimeSocketManager connect/disconnect/token-refresh lifecycle
  assert.match(authContextSrc, /setTokenRefreshedHandler\(/);
  assert.match(authContextSrc, /realtimeSocketManager\.connect\(/);
  assert.match(authContextSrc, /realtimeSocketManager\.disconnect\(/);
});
