import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { authKeys } from '../features/auth/hooks/authKeys';
import { authApi } from '../features/auth/services/authApi';
import { setUnauthorizedHandler } from '../lib/apiClient';
import { queryClient } from '../lib/queryClient';
import { tokenStorage } from '../utils/tokenStorage';
import type { User, AuthContextValue, AuthProviderProps } from '../types';

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const sessionVersionRef = useRef<number>(0);

  const setUser = useCallback((nextUser: User | null) => {
    sessionVersionRef.current += 1;
    setUserState(nextUser);
  }, []);

  const clearLocalSession = useCallback(() => {
    sessionVersionRef.current += 1;
    tokenStorage.clearAuth();
    queryClient.clear();
    setUserState(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(clearLocalSession);
    return () => {
      setUnauthorizedHandler(null);
    };
  }, [clearLocalSession]);

  useEffect(() => {
    let isMounted = true;
    const storedUser = tokenStorage.getUser<User>();
    const token = tokenStorage.getAccessToken();

    if (storedUser && token) {
      setUserState(storedUser);
    }

    if (!token) {
      setIsLoading(false);
      return () => {
        isMounted = false;
      };
    }

    const mountSessionVersion = sessionVersionRef.current;

    void authApi
      .getCurrentUser()
      .then((freshUser) => {
        if (!isMounted || !freshUser) return;
        if (mountSessionVersion !== sessionVersionRef.current) return;
        if (!tokenStorage.getAccessToken()) return;
        tokenStorage.setUser(freshUser, tokenStorage.isRemembered());
        queryClient.setQueryData(authKeys.currentUser(), freshUser);
        setUserState(freshUser);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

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
