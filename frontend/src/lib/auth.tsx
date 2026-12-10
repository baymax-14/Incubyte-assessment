import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api, setUnauthorizedHandler, tokenStore } from './api';
import type { User } from './types';

const USER_KEY = 'stub.user';

interface AuthState {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

function loadUser(): User | null {
  try {
    return tokenStore.get() ? JSON.parse(localStorage.getItem(USER_KEY) ?? 'null') : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(loadUser);

  const save = useCallback((session: { user: User; token: string } | null) => {
    tokenStore.set(session?.token ?? null);
    if (session) localStorage.setItem(USER_KEY, JSON.stringify(session.user));
    else localStorage.removeItem(USER_KEY);
    setUser(session?.user ?? null);
  }, []);

  const logout = useCallback(() => save(null), [save]);
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      logout,
      login: async (email, password) => save(await api.login({ email, password })),
      register: async (name, email, password) => save(await api.register({ name, email, password })),
    }),
    [user, logout, save],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
