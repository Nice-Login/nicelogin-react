/**
 * NiceLogin HTTP Client (fetch-based)
 */

import {
  LoginResponse,
  RegisterResponse,
  PasswordResetResponse,
  NiceLoginError,
  TokenPayload,
} from './types';

const DEFAULT_BASE_URL = 'https://api.v1.nicelogin.com';

/** Decode JWT payload (no validation) */
export function decodeToken(token: string): TokenPayload {
  const base64 = token.split('.')[1];
  const json = atob(base64.replace(/-/g, '+').replace(/_/g, '/'));
  return JSON.parse(json);
}

/** Check if token is expired */
export function isTokenExpired(token: string): boolean {
  try {
    const payload = decodeToken(token);
    return Date.now() >= payload.exp * 1000;
  } catch {
    return true;
  }
}

/** HTTP client for NiceLogin API */
export class NiceLoginClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl?: string) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl || DEFAULT_BASE_URL;
  }

  private async request<T>(endpoint: string, body: Record<string, unknown>): Promise<T> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new NiceLoginError(
        data.error || 'Request failed',
        response.status
      );
    }

    return data as T;
  }

  /** Login with email and password */
  async login(email: string, password: string): Promise<LoginResponse> {
    return this.request<LoginResponse>('/login', {
      email,
      password,
      key: this.apiKey,
    });
  }

  /** Register new user */
  async register(
    email: string,
    password: string,
    userData?: Record<string, unknown>
  ): Promise<RegisterResponse> {
    return this.request<RegisterResponse>('/create_user', {
      email,
      password,
      api_key: this.apiKey,
      user_data: userData,
    });
  }

  /** Request password reset */
  async requestPasswordReset(email: string): Promise<PasswordResetResponse> {
    return this.request<PasswordResetResponse>('/request_password_reset', {
      email,
      api_key: this.apiKey,
    });
  }
}
