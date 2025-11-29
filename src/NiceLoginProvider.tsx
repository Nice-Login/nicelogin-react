/**
 * NiceLogin React Context Provider
 */

import React, { createContext, useEffect, useState, useCallback, useMemo } from 'react';
import { NiceLoginClient, decodeToken, isTokenExpired } from './client';
import { createStorage, TokenStorage } from './storage';
import { User, AuthState, AuthContextValue, NiceLoginConfig } from './types';

/** Internal context (not exported) */
export const NiceLoginContext = createContext<AuthContextValue | null>(null);

/** Extract user from token payload */
function extractUser(token: string): User {
  const payload = decodeToken(token);
  return {
    id: payload.sub,
    email: payload.email,
    companyId: payload.company_id,
    userData: payload.user_data,
  };
}

interface NiceLoginProviderProps extends NiceLoginConfig {
  children: React.ReactNode;
}

export function NiceLoginProvider({
  apiKey,
  baseUrl,
  storage: storageType = 'localStorage',
  children,
}: NiceLoginProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Create client and storage once
  const client = useMemo(() => new NiceLoginClient(apiKey, baseUrl), [apiKey, baseUrl]);
  const storage = useMemo(() => createStorage(storageType), [storageType]);

  // Auto-login on mount
  useEffect(() => {
    const existingToken = storage.get();

    if (existingToken && !isTokenExpired(existingToken)) {
      try {
        const user = extractUser(existingToken);
        setState({
          user,
          token: existingToken,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch {
        storage.remove();
        setState(prev => ({ ...prev, isLoading: false }));
      }
    } else {
      if (existingToken) {
        storage.remove(); // Clear expired token
      }
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [storage]);

  // Login
  const login = useCallback(async (email: string, password: string) => {
    const response = await client.login(email, password);
    const token = response.token;
    const user = extractUser(token);

    storage.set(token);
    setState({
      user,
      token,
      isAuthenticated: true,
      isLoading: false,
    });
  }, [client, storage]);

  // Logout
  const logout = useCallback(() => {
    storage.remove();
    setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, [storage]);

  // Register
  const register = useCallback(async (
    email: string,
    password: string,
    userData?: Record<string, unknown>
  ) => {
    await client.register(email, password, userData);
    // Auto-login after registration
    await login(email, password);
  }, [client, login]);

  // Request password reset
  const requestPasswordReset = useCallback(async (email: string): Promise<string> => {
    const response = await client.requestPasswordReset(email);
    return response.reset_token;
  }, [client]);

  const value: AuthContextValue = useMemo(() => ({
    ...state,
    login,
    logout,
    register,
    requestPasswordReset,
  }), [state, login, logout, register, requestPasswordReset]);

  return (
    <NiceLoginContext.Provider value={value}>
      {children}
    </NiceLoginContext.Provider>
  );
}
