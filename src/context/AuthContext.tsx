import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { authKeys } from '../features/auth/hooks/authKeys';
import { authApi } from '../features/auth/services/authApi';
import {
  realtimeSocketManager,
  resolveRealtimeSocketConfig,
} from '../features/realtime-socket';
import {
  API_BASE_URL,
  setTokenRefreshedHandler,
  setUnauthorizedHandler,
} from '../lib/apiClient';
import { queryClient } from '../lib/queryClient';
import { tokenStorage } from '../utils/tokenStorage';
import type { User, AuthContextValue, AuthProviderProps } from '../types';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const sessionVersionRef = useRef<number>(0);
  const connectedTokenRef = useRef<string | null>(null);

  const disconnectRealtimeSocket = useCallback(() => {
    connectedTokenRef.current = null;
    realtimeSocketManager.disconnect();
  }, []);

  const connectRealtimeSocket = useCallback(
    (rawToken: string | null, forceReconnect = false) => {
      if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === 'true') {
        return;
      }
      const token = rawToken?.trim() ?? '';
      if (!token) {
        disconnectRealtimeSocket();
        return;
      }
      if (!forceReconnect && connectedTokenRef.current === token) {
        return;
      }
      try {
        const socketConfig = resolveRealtimeSocketConfig({
          apiBaseUrl: API_BASE_URL,
          socketUrl: import.meta.env?.VITE_SOCKET_URL,
          socketPath: import.meta.env?.VITE_SOCKET_PATH,
        });
        realtimeSocketManager.connect({
          url: socketConfig.url,
          path: socketConfig.path,
          accessToken: token,
        });
        connectedTokenRef.current = token;
      } catch {
        connectedTokenRef.current = null;
      }
    },
    [disconnectRealtimeSocket],
  );

  const setUser = useCallback(
    (nextUser: User | null) => {
      sessionVersionRef.current += 1;
      setUserState(nextUser);
      if (nextUser) {
        connectRealtimeSocket(tokenStorage.getAccessToken());
      } else {
        disconnectRealtimeSocket();
      }
    },
    [connectRealtimeSocket, disconnectRealtimeSocket],
  );

  const clearLocalSession = useCallback(() => {
    sessionVersionRef.current += 1;
    disconnectRealtimeSocket();
    tokenStorage.clearAuth();
    queryClient.clear();
    setUserState(null);
  }, [disconnectRealtimeSocket]);

  useEffect(() => {
    setUnauthorizedHandler(clearLocalSession);
    setTokenRefreshedHandler((nextAccessToken) => {
      connectRealtimeSocket(nextAccessToken, true);
    });
    return () => {
      setUnauthorizedHandler(null);
      setTokenRefreshedHandler(null);
      disconnectRealtimeSocket();
    };
  }, [clearLocalSession, connectRealtimeSocket, disconnectRealtimeSocket]);

  useEffect(() => {
    let isMounted = true;
    const storedUser = tokenStorage.getUser<User>();
    const token = tokenStorage.getAccessToken();

    if (storedUser && token) {
      setUserState(storedUser);
    }

    if (!token) {
      disconnectRealtimeSocket();
      setIsLoading(false);
      return () => {
        isMounted = false;
      };
    }

    connectRealtimeSocket(token);
    const mountSessionVersion = sessionVersionRef.current;

    void authApi
      .getCurrentUser()
      .then((freshUser) => {
        if (!isMounted || !freshUser) return;
        if (mountSessionVersion !== sessionVersionRef.current) return;
        const activeToken = tokenStorage.getAccessToken();
        if (!activeToken) return;
        tokenStorage.setUser(freshUser, tokenStorage.isRemembered());
        queryClient.setQueryData(authKeys.currentUser(), freshUser);
        setUserState(freshUser);
        connectRealtimeSocket(activeToken);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [connectRealtimeSocket, disconnectRealtimeSocket]);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authApi.logout();
    } finally {
      clearLocalSession();
    }
  }, [clearLocalSession]);

  const value: AuthContextValue = {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    setUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
