/**
 * Token storage abstraction
 */

const STORAGE_KEY = 'nicelogin_token';

export interface TokenStorage {
  get(): string | null;
  set(token: string): void;
  remove(): void;
}

/** localStorage-based storage */
class LocalStorageAdapter implements TokenStorage {
  get(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEY);
  }

  set(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, token);
  }

  remove(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEY);
  }
}

/** Memory-based storage (lost on page refresh) */
class MemoryStorageAdapter implements TokenStorage {
  private token: string | null = null;

  get(): string | null {
    return this.token;
  }

  set(token: string): void {
    this.token = token;
  }

  remove(): void {
    this.token = null;
  }
}

/** Create storage adapter based on type */
export function createStorage(type: 'localStorage' | 'memory'): TokenStorage {
  if (type === 'memory') {
    return new MemoryStorageAdapter();
  }
  return new LocalStorageAdapter();
}
