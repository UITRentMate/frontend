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
  assert.deepEqual(resolveRealtimeSocketConfig({}), {
    url: 'http://localhost:5000',
    path: CHAT_LIMITS.DEFAULT_SOCKET_PATH,
  });

  assert.deepEqual(
    resolveRealtimeSocketConfig({
      apiBaseUrl: 'https://api.rentmate.vn/api/v1/',
    }),
    {
      url: 'https://api.rentmate.vn',
      path: '/socket.io',
    },
  );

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

test('PR 8 foundation uses live backend API exclusively with zero mock fallbacks or flags', async () => {
  const [envExample, viteEnv, mainSrc, authApiSrc, profileApiSrc, apiClientSrc, authContextSrc] =
    await Promise.all([
      readFile(new URL('../.env.example', import.meta.url), 'utf8'),
      readFile(new URL('../src/vite-env.d.ts', import.meta.url), 'utf8'),
      readFile(new URL('../src/main.tsx', import.meta.url), 'utf8'),
      readFile(new URL('../src/features/auth/services/authApi.ts', import.meta.url), 'utf8'),
      readFile(new URL('../src/features/profile/services/profileApi.ts', import.meta.url), 'utf8'),
      readFile(new URL('../src/lib/apiClient.ts', import.meta.url), 'utf8'),
      readFile(new URL('../src/context/AuthContext.tsx', import.meta.url), 'utf8'),
    ]);

  assert.match(envExample, /^VITE_API_BASE_URL=http:\/\/localhost:5000\/api\/v1$/m);
  assert.match(envExample, /^VITE_SOCKET_PATH=\/socket\.io$/m);
  assert.doesNotMatch(envExample, /VITE_[A-Z0-9_]*MOCK/);
  assert.doesNotMatch(viteEnv, /VITE_[A-Z0-9_]*MOCK/);

  assert.doesNotMatch(mainSrc, /register[A-Za-z0-9_]*MockAdapter/);
  assert.doesNotMatch(mainSrc, /VITE_[A-Z0-9_]*MOCK/);

  assert.doesNotMatch(authApiSrc, /mockAuthData|VITE_[A-Z0-9_]*MOCK/);
  assert.doesNotMatch(profileApiSrc, /mockProfileData|VITE_[A-Z0-9_]*MOCK/);
  assert.doesNotMatch(authContextSrc, /VITE_[A-Z0-9_]*MOCK/);

  assert.match(apiClientSrc, /export const API_BASE_URL\b/);
  assert.match(apiClientSrc, /export function setTokenRefreshedHandler\b/);
  assert.match(apiClientSrc, /tokenRefreshedHandler\?\.\(newAccessToken\)/);

  assert.match(authContextSrc, /setTokenRefreshedHandler\(/);
  assert.match(authContextSrc, /realtimeSocketManager\.connect\(/);
  assert.match(authContextSrc, /realtimeSocketManager\.disconnect\(/);
});
