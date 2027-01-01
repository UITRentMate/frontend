const ACCESS_TOKEN_KEY = 'rentmate_access_token';
const USER_DATA_KEY = 'rentmate_user_data';
const REMEMBER_ME_KEY = 'rentmate_remember_me';

const LEGACY_STORAGE_KEYS = [
  ACCESS_TOKEN_KEY,
  USER_DATA_KEY,
  REMEMBER_ME_KEY,
] as const;

let inMemoryAccessToken: string | null = null;

function scrubStorage(getStorage: () => Storage | undefined): void {
  try {
    const storage = getStorage();
    if (!storage) return;
    for (const key of LEGACY_STORAGE_KEYS) {
      storage.removeItem(key);
    }
  } catch {
    // Ignore blocked or unavailable Web Storage
  }
}

function clearLegacyWebStorage(): void {
  scrubStorage(() => {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    return typeof localStorage !== 'undefined' ? localStorage : undefined;
  });
  scrubStorage(() => {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return window.sessionStorage;
    }
    return typeof sessionStorage !== 'undefined' ? sessionStorage : undefined;
  });
}

if (typeof window !== 'undefined') {
  clearLegacyWebStorage();
}

/**
 * In-memory access token holder; never persists JWTs or user PII in Web Storage.
 */
export const tokenStorage = {
  getAccessToken: (): string | null => {
    return inMemoryAccessToken;
  },

  setAccessToken: (token: string, _rememberMe?: boolean): void => {
    inMemoryAccessToken = token;
    clearLegacyWebStorage();
  },

  getUser: <T = unknown>(): T | null => {
    return null;
  },

  setUser: <T = unknown>(_user: T, _rememberMe?: boolean): void => {
    // No-op: user profile PII lives only in React state and TanStack Query memory cache.
  },

  isRemembered: (): boolean => {
    return false;
  },

  clearAuth: (): void => {
    inMemoryAccessToken = null;
    clearLegacyWebStorage();
  },
};

export default tokenStorage;
