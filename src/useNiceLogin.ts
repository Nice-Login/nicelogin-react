/**
 * useNiceLogin - Main hook for NiceLogin authentication
 */

import { useContext } from 'react';
import { NiceLoginContext } from './NiceLoginProvider';
import { AuthContextValue } from './types';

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
export function useNiceLogin(): AuthContextValue {
  const context = useContext(NiceLoginContext);

  if (!context) {
    throw new Error('useNiceLogin must be used within a NiceLoginProvider');
  }

  return context;
}
