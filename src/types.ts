/**
 * NiceLogin React SDK Types
 */

/** Token payload decoded from JWT */
export interface TokenPayload {
  sub: string;           // User ID (UUID)
  email: string;         // User email
  company_id: string;    // Company ID (UUID)
  exp: number;           // Expiration timestamp
  iat: number;           // Issued at timestamp
  jti: string;           // JWT ID
  sid?: string;          // Session ID (optional)
  user_data?: Record<string, unknown>;  // Custom user data (optional)
}

/** User object exposed by the SDK */
export interface User {
  id: string;
  email: string;
  companyId: string;
  userData?: Record<string, unknown>;
}

/** Login response from API */
export interface LoginResponse {
  token: string;
  token_type: string;
  expires_in: number;
}

/** Register response from API */
export interface RegisterResponse {
  user_id: string;
  email: string;
  message: string;
}

/** Password reset response from API */
export interface PasswordResetResponse {
  reset_token: string;
  expires_in: number;
}

/** API error response */
export interface ApiErrorResponse {
  error: string;
  status: number;
}

/** NiceLogin SDK error */
export class NiceLoginError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'NiceLoginError';
    this.status = status;
  }
}

/** Provider configuration */
export interface NiceLoginConfig {
  apiKey: string;
  baseUrl?: string;
  storage?: 'localStorage' | 'memory';
}

/** Auth context state */
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

/** Auth context value */
export interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (email: string, password: string, userData?: Record<string, unknown>) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<string>;
}
