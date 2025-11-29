"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.ts
var index_exports = {};
__export(index_exports, {
  NiceLoginError: () => NiceLoginError,
  NiceLoginProvider: () => NiceLoginProvider,
  decodeToken: () => decodeToken,
  isTokenExpired: () => isTokenExpired,
  useNiceLogin: () => useNiceLogin
});
module.exports = __toCommonJS(index_exports);

// src/NiceLoginProvider.tsx
var import_react = require("react");

// src/types.ts
var NiceLoginError = class extends Error {
  constructor(message, status) {
    super(message);
    this.name = "NiceLoginError";
    this.status = status;
  }
};

// src/client.ts
var DEFAULT_BASE_URL = "https://api.v1.nicelogin.com";
function decodeToken(token) {
  const base64 = token.split(".")[1];
  const json = atob(base64.replace(/-/g, "+").replace(/_/g, "/"));
  return JSON.parse(json);
}
function isTokenExpired(token) {
  try {
    const payload = decodeToken(token);
    return Date.now() >= payload.exp * 1e3;
  } catch {
    return true;
  }
}
var NiceLoginClient = class {
  constructor(apiKey, baseUrl) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl || DEFAULT_BASE_URL;
  }
  async request(endpoint, body) {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
    const data = await response.json();
    if (!response.ok) {
      throw new NiceLoginError(
        data.error || "Request failed",
        response.status
      );
    }
    return data;
  }
  /** Login with email and password */
  async login(email, password) {
    return this.request("/login", {
      email,
      password,
      key: this.apiKey
    });
  }
  /** Register new user */
  async register(email, password, userData) {
    return this.request("/create_user", {
      email,
      password,
      api_key: this.apiKey,
      user_data: userData
    });
  }
  /** Request password reset */
  async requestPasswordReset(email) {
    return this.request("/request_password_reset", {
      email,
      api_key: this.apiKey
    });
  }
};

// src/storage.ts
var STORAGE_KEY = "nicelogin_token";
var LocalStorageAdapter = class {
  get() {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(STORAGE_KEY);
  }
  set(token) {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEY, token);
  }
  remove() {
    if (typeof window === "undefined") return;
    localStorage.removeItem(STORAGE_KEY);
  }
};
var MemoryStorageAdapter = class {
  constructor() {
    this.token = null;
  }
  get() {
    return this.token;
  }
  set(token) {
    this.token = token;
  }
  remove() {
    this.token = null;
  }
};
function createStorage(type) {
  if (type === "memory") {
    return new MemoryStorageAdapter();
  }
  return new LocalStorageAdapter();
}

// src/NiceLoginProvider.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var NiceLoginContext = (0, import_react.createContext)(null);
function extractUser(token) {
  const payload = decodeToken(token);
  return {
    id: payload.sub,
    email: payload.email,
    companyId: payload.company_id,
    userData: payload.user_data
  };
}
function NiceLoginProvider({
  apiKey,
  baseUrl,
  storage: storageType = "localStorage",
  children
}) {
  const [state, setState] = (0, import_react.useState)({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true
  });
  const client = (0, import_react.useMemo)(() => new NiceLoginClient(apiKey, baseUrl), [apiKey, baseUrl]);
  const storage = (0, import_react.useMemo)(() => createStorage(storageType), [storageType]);
  (0, import_react.useEffect)(() => {
    const existingToken = storage.get();
    if (existingToken && !isTokenExpired(existingToken)) {
      try {
        const user = extractUser(existingToken);
        setState({
          user,
          token: existingToken,
          isAuthenticated: true,
          isLoading: false
        });
      } catch {
        storage.remove();
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    } else {
      if (existingToken) {
        storage.remove();
      }
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  }, [storage]);
  const login = (0, import_react.useCallback)(async (email, password) => {
    const response = await client.login(email, password);
    const token = response.token;
    const user = extractUser(token);
    storage.set(token);
    setState({
      user,
      token,
      isAuthenticated: true,
      isLoading: false
    });
  }, [client, storage]);
  const logout = (0, import_react.useCallback)(() => {
    storage.remove();
    setState({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false
    });
  }, [storage]);
  const register = (0, import_react.useCallback)(async (email, password, userData) => {
    await client.register(email, password, userData);
    await login(email, password);
  }, [client, login]);
  const requestPasswordReset = (0, import_react.useCallback)(async (email) => {
    const response = await client.requestPasswordReset(email);
    return response.reset_token;
  }, [client]);
  const value = (0, import_react.useMemo)(() => ({
    ...state,
    login,
    logout,
    register,
    requestPasswordReset
  }), [state, login, logout, register, requestPasswordReset]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NiceLoginContext.Provider, { value, children });
}

// src/useNiceLogin.ts
var import_react2 = require("react");
function useNiceLogin() {
  const context = (0, import_react2.useContext)(NiceLoginContext);
  if (!context) {
    throw new Error("useNiceLogin must be used within a NiceLoginProvider");
  }
  return context;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  NiceLoginError,
  NiceLoginProvider,
  decodeToken,
  isTokenExpired,
  useNiceLogin
});
