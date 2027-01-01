import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { authKeys } from '../features/auth/hooks/authKeys';
import { authApi } from '../features/auth/services/authApi';
import {
  realtimeSocketManager,
  resolveRealtimeSocketConfig,
} from '../features/realtime-socket';
import {
  API_BASE_URL,
  refreshAccessTokenShared,
  setActiveSessionExpectedUser,
  setTokenRefreshedHandler,
  setUnauthorizedHandler,
} from '../lib/apiClient';
import { queryClient } from '../lib/queryClient';
import {
  broadcastAuthEvent,
  SESSION_ENDED_OTHER_TAB_MESSAGE,
  SESSION_LOGGED_OUT_OTHER_TAB_MESSAGE,
  setSessionConflictNotice,
  subscribeAuthEvents,
} from '../utils/authSessionSync';
import { tokenStorage } from '../utils/tokenStorage';
import type { User, AuthContextValue, AuthProviderProps } from '../types';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const sessionVersionRef = useRef<number>(0);
  const connectedTokenRef = useRef<string | null>(null);
  const activeUserRef = useRef<User | null>(null);
  const socketRefreshInFlightRef = useRef<boolean>(false);
  const lastSocketRefreshTokenRef = useRef<string | null>(null);
  const socketRefreshAttemptsRef = useRef<number>(0);
  activeUserRef.current = user;

  const disconnectRealtimeSocket = useCallback(() => {
    connectedTokenRef.current = null;
    realtimeSocketManager.disconnect();
  }, []);

  const connectRealtimeSocket = useCallback(
    (rawToken: string | null, forceReconnect = false) => {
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

  const clearLocalSession = useCallback(() => {
    sessionVersionRef.current += 1;
    activeUserRef.current = null;
    socketRefreshInFlightRef.current = false;
    lastSocketRefreshTokenRef.current = null;
    socketRefreshAttemptsRef.current = 0;
    setActiveSessionExpectedUser(null);
    disconnectRealtimeSocket();
    tokenStorage.clearAuth();
    queryClient.clear();
    setUserState(null);
  }, [disconnectRealtimeSocket]);

  const setUser = useCallback(
    (nextUser: User | null) => {
      sessionVersionRef.current += 1;
      activeUserRef.current = nextUser;
      setActiveSessionExpectedUser(
        nextUser ? { id: nextUser.id, role: nextUser.role } : null,
      );
      setUserState(nextUser);
      if (nextUser) {
        connectRealtimeSocket(tokenStorage.getAccessToken());
        broadcastAuthEvent({
          type: 'login',
          userId: nextUser.id,
          role: nextUser.role,
        });
      } else {
        disconnectRealtimeSocket();
      }
    },
    [connectRealtimeSocket, disconnectRealtimeSocket],
  );

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearLocalSession();
    });
    setTokenRefreshedHandler((nextAccessToken) => {
      if (nextAccessToken === lastSocketRefreshTokenRef.current) return;
      connectRealtimeSocket(nextAccessToken, true);
    });
    const unsubscribeSocketConnect = realtimeSocketManager.onConnect(() => {
      lastSocketRefreshTokenRef.current = null;
      socketRefreshAttemptsRef.current = 0;
    });
    const unsubscribeSocketError = realtimeSocketManager.onConnectError((error) => {
      const msg = error instanceof Error ? error.message : String(error ?? '');
      if (msg !== 'UNAUTHORIZED') return;
      const currentToken = tokenStorage.getAccessToken();
      if (!currentToken || socketRefreshInFlightRef.current) return;
      if (lastSocketRefreshTokenRef.current === currentToken) return;
      if (socketRefreshAttemptsRef.current >= 2) return;
      socketRefreshInFlightRef.current = true;
      lastSocketRefreshTokenRef.current = currentToken;
      socketRefreshAttemptsRef.current += 1;
      void refreshAccessTokenShared()
        .catch(() => {
          // refreshAccessTokenShared tự xử lý xóa phiên nếu refresh bị từ chối
        })
        .finally(() => {
          socketRefreshInFlightRef.current = false;
        });
    });
    const unsubscribeSync = subscribeAuthEvents((event) => {
      const current = activeUserRef.current;
      if (!current) return;
      if (event.type === 'logout') {
        setSessionConflictNotice(SESSION_LOGGED_OUT_OTHER_TAB_MESSAGE);
        clearLocalSession();
        return;
      }
      if (event.type === 'login' && event.userId !== current.id) {
        setSessionConflictNotice(SESSION_ENDED_OTHER_TAB_MESSAGE);
        clearLocalSession();
      }
    });
    return () => {
      unsubscribeSocketConnect();
      unsubscribeSocketError();
      unsubscribeSync();
      setUnauthorizedHandler(null);
      setTokenRefreshedHandler(null);
      disconnectRealtimeSocket();
    };
  }, [clearLocalSession, connectRealtimeSocket, disconnectRealtimeSocket]);

  useEffect(() => {
    let isMounted = true;
    const mountSessionVersion = sessionVersionRef.current;

    const hydrateUserFromToken = async (activeToken: string) => {
      connectRealtimeSocket(activeToken);
      const freshUser = await authApi.getCurrentUser();
      if (!isMounted || mountSessionVersion !== sessionVersionRef.current) return;
      if (!freshUser) {
        disconnectRealtimeSocket();
        return;
      }
      const currentToken = tokenStorage.getAccessToken();
      if (!currentToken) {
        disconnectRealtimeSocket();
        return;
      }
      queryClient.setQueryData(authKeys.currentUser(), freshUser);
      activeUserRef.current = freshUser;
      setActiveSessionExpectedUser({ id: freshUser.id, role: freshUser.role });
      setUserState(freshUser);
      connectRealtimeSocket(currentToken);
    };

    const runBootstrap = async () => {
      try {
        const existingToken = tokenStorage.getAccessToken();
        if (existingToken) {
          await hydrateUserFromToken(existingToken);
          return;
        }

        const refreshedToken = await refreshAccessTokenShared({
          silentOnAuthFailure: true,
        });
        if (!isMounted || mountSessionVersion !== sessionVersionRef.current) return;
        if (!refreshedToken) {
          disconnectRealtimeSocket();
          return;
        }
        await hydrateUserFromToken(refreshedToken);
      } catch {
        if (isMounted && mountSessionVersion === sessionVersionRef.current) {
          disconnectRealtimeSocket();
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void runBootstrap();

    return () => {
      isMounted = false;
    };
  }, [connectRealtimeSocket, disconnectRealtimeSocket]);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authApi.logout();
    } finally {
      clearLocalSession();
      broadcastAuthEvent({ type: 'logout' });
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
