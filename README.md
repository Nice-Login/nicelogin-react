# nicelogin-react

React SDK for NiceLogin authentication. Simple, minimal, zero external dependencies.

## Installation

```bash
npm install nicelogin-react
```

## Quick Start

### 1. Wrap your app with NiceLoginProvider

```tsx
import { NiceLoginProvider } from 'nicelogin-react';

function App() {
  return (
    <NiceLoginProvider apiKey="nicelogin_your_api_key">
      <YourApp />
    </NiceLoginProvider>
  );
}
```

### 2. Use the useNiceLogin hook

```tsx
import { useNiceLogin } from 'nicelogin-react';

function LoginPage() {
  const { login, isAuthenticated, user, isLoading } = useNiceLogin();

  if (isLoading) return <div>Loading...</div>;

  if (isAuthenticated) {
    return <div>Welcome, {user.email}!</div>;
  }

  const handleLogin = async () => {
    try {
      await login('user@email.com', 'password123');
    } catch (error) {
      console.error(error.message);
    }
  };

  return <button onClick={handleLogin}>Login</button>;
}
```

---

## API Reference

### NiceLoginProvider

Context provider that wraps your application.

```tsx
<NiceLoginProvider
  apiKey="nicelogin_xxx"          // Required: Your API key
  baseUrl="https://custom.api"    // Optional: Custom API URL
  storage="localStorage"          // Optional: "localStorage" (default) or "memory"
>
  <App />
</NiceLoginProvider>
```

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `apiKey` | `string` | Required | Your NiceLogin API key |
| `baseUrl` | `string` | `https://api.v1.nicelogin.com` | Custom API base URL |
| `storage` | `"localStorage" \| "memory"` | `"localStorage"` | Token storage method |

---

### useNiceLogin()

Main hook for authentication. Must be used within `NiceLoginProvider`.

```tsx
const {
  user,                  // User | null
  token,                 // string | null
  isAuthenticated,       // boolean
  isLoading,             // boolean
  login,                 // (email, password) => Promise<void>
  logout,                // () => void
  register,              // (email, password, userData?) => Promise<void>
  requestPasswordReset,  // (email) => Promise<string>
} = useNiceLogin();
```

#### Return Values

| Property | Type | Description |
|----------|------|-------------|
| `user` | `User \| null` | Current authenticated user |
| `token` | `string \| null` | Raw JWT token |
| `isAuthenticated` | `boolean` | `true` if user is logged in |
| `isLoading` | `boolean` | `true` during initial auth check |
| `login` | `function` | Login with email and password |
| `logout` | `function` | Logout and clear token |
| `register` | `function` | Register new user |
| `requestPasswordReset` | `function` | Request password reset token |

#### User Object

```typescript
interface User {
  id: string;         // User UUID
  email: string;      // User email
  companyId: string;  // Company UUID
  userData?: object;  // Custom user data
}
```

---

## Usage Examples

### Login

```tsx
const { login } = useNiceLogin();

try {
  await login('user@email.com', 'password123');
  // Success - user is now authenticated
} catch (error) {
  console.error(error.message); // "Invalid credentials"
}
```

### Logout

```tsx
const { logout } = useNiceLogin();

logout(); // Clears token and resets state
```

### Register

```tsx
const { register } = useNiceLogin();

try {
  await register('new@email.com', 'password123', {
    name: 'John Doe',
    plan: 'premium'
  });
  // Success - user is registered and logged in
} catch (error) {
  console.error(error.message);
}
```

### Request Password Reset

```tsx
const { requestPasswordReset } = useNiceLogin();

try {
  const resetToken = await requestPasswordReset('user@email.com');
  // Use resetToken to complete password reset
} catch (error) {
  console.error(error.message);
}
```

### Protected Route

```tsx
import { Navigate } from 'react-router-dom';
import { useNiceLogin } from 'nicelogin-react';

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useNiceLogin();

  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/login" />;

  return children;
}

// Usage
<ProtectedRoute>
  <Dashboard />
</ProtectedRoute>
```

### Access Raw Token

```tsx
const { token } = useNiceLogin();

// Use token for authenticated API requests
fetch('/api/data', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

---

## Token Storage

### localStorage (default)

- Persists across page refreshes
- Persists across browser tabs
- Auto-login on page load

### memory

- Lost on page refresh
- More secure for sensitive applications
- No persistence

```tsx
<NiceLoginProvider apiKey="xxx" storage="memory">
```

---

## Error Handling

All methods throw `NiceLoginError` on failure:

```typescript
import { NiceLoginError } from 'nicelogin-react';

try {
  await login(email, password);
} catch (error) {
  if (error instanceof NiceLoginError) {
    console.log(error.message); // Error message
    console.log(error.status);  // HTTP status code
  }
}
```

---

## Types

```typescript
import type {
  User,
  TokenPayload,
  LoginResponse,
  RegisterResponse,
  PasswordResetResponse,
  NiceLoginConfig,
  AuthState,
  AuthContextValue,
} from 'nicelogin-react';
```

---

## Utilities

### decodeToken

Decode JWT payload (no validation):

```typescript
import { decodeToken } from 'nicelogin-react';

const payload = decodeToken(token);
console.log(payload.sub);   // User ID
console.log(payload.email); // User email
console.log(payload.exp);   // Expiration timestamp
```

### isTokenExpired

Check if token is expired:

```typescript
import { isTokenExpired } from 'nicelogin-react';

if (isTokenExpired(token)) {
  console.log('Token has expired');
}
```

---

## Requirements

- React >= 18.0.0
- Modern browser with `fetch` API

---

## License

MIT
