/**
 * NiceLogin React SDK
 *
 * Simple authentication for React applications.
 */

// Provider
export { NiceLoginProvider } from './NiceLoginProvider';

// Hook
export { useNiceLogin } from './useNiceLogin';

// Types
export type {
  User,
  TokenPayload,
  LoginResponse,
  RegisterResponse,
  PasswordResetResponse,
  NiceLoginConfig,
  AuthState,
  AuthContextValue,
} from './types';

export { NiceLoginError } from './types';

// Utilities
export { decodeToken, isTokenExpired } from './client';
