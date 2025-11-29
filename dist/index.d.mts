import * as react_jsx_runtime from 'react/jsx-runtime';
import React from 'react';

/**
 * NiceLogin React SDK Types
 */
/** Token payload decoded from JWT */
interface TokenPayload {
    sub: string;
    email: string;
    company_id: string;
    exp: number;
    iat: number;
    jti: string;
    sid?: string;
    user_data?: Record<string, unknown>;
}
/** User object exposed by the SDK */
interface User {
    id: string;
    email: string;
    companyId: string;
    userData?: Record<string, unknown>;
}
/** Login response from API */
interface LoginResponse {
    token: string;
    token_type: string;
    expires_in: number;
}
/** Register response from API */
interface RegisterResponse {
    user_id: string;
    email: string;
    message: string;
}
/** Password reset response from API */
interface PasswordResetResponse {
    reset_token: string;
    expires_in: number;
}
/** NiceLogin SDK error */
declare class NiceLoginError extends Error {
    status: number;
    constructor(message: string, status: number);
}
/** Provider configuration */
interface NiceLoginConfig {
    apiKey: string;
    baseUrl?: string;
    storage?: 'localStorage' | 'memory';
}
/** Auth context state */
interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
}
/** Auth context value */
interface AuthContextValue extends AuthState {
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
    register: (email: string, password: string, userData?: Record<string, unknown>) => Promise<void>;
    requestPasswordReset: (email: string) => Promise<string>;
}

interface NiceLoginProviderProps extends NiceLoginConfig {
    children: React.ReactNode;
}
declare function NiceLoginProvider({ apiKey, baseUrl, storage: storageType, children, }: NiceLoginProviderProps): react_jsx_runtime.JSX.Element;

/**
 * useNiceLogin - Main hook for NiceLogin authentication
 */

/**
 * Hook to access NiceLogin authentication state and methods.
 * Must be used within a NiceLoginProvider.
 *
 * @returns {AuthContextValue} Authentication state and methods
 * @throws {Error} If used outside of NiceLoginProvider
 *
 * @example
 * ```tsx
 * function LoginPage() {
 *   const { login, isAuthenticated, user } = useNiceLogin();
 *
 *   if (isAuthenticated) {
 *     return <div>Welcome, {user.email}!</div>;
 *   }
 *
 *   const handleLogin = async () => {
 *     await login('user@email.com', 'password123');
 *   };
 *
 *   return <button onClick={handleLogin}>Login</button>;
 * }
 * ```
 */
declare function useNiceLogin(): AuthContextValue;

/**
 * NiceLogin HTTP Client (fetch-based)
 */

/** Decode JWT payload (no validation) */
declare function decodeToken(token: string): TokenPayload;
/** Check if token is expired */
declare function isTokenExpired(token: string): boolean;

export { type AuthContextValue, type AuthState, type LoginResponse, type NiceLoginConfig, NiceLoginError, NiceLoginProvider, type PasswordResetResponse, type RegisterResponse, type TokenPayload, type User, decodeToken, isTokenExpired, useNiceLogin };
