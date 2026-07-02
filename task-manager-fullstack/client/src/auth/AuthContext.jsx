import { createContext, useContext, useEffect, useState, useCallback } from "react";

import { apiFetch, getToken, setToken, clearToken } from "../api/client.js";

/**
 * Holds authentication state (the current user) and exposes login/register/
 * logout. The JWT lives in localStorage (via the api client) so a page refresh
 * keeps you signed in; on mount we validate it by fetching /api/auth/me.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, if a token exists, confirm it is still valid.
  useEffect(() => {
    async function restore() {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        setUser(await apiFetch("/api/auth/me"));
      } catch {
        clearToken();
      } finally {
        setLoading(false);
      }
    }
    restore();
  }, []);

  const login = useCallback(async (email, password) => {
    const { token, user: u } = await apiFetch("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    setToken(token);
    setUser(u);
  }, []);

  const register = useCallback(async (email, password) => {
    const { token, user: u } = await apiFetch("/api/auth/register", {
      method: "POST",
      body: { email, password },
    });
    setToken(token);
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
