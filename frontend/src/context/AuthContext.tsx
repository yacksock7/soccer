import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { Admin, login as apiLogin, logout as apiLogout, getMe } from '@/api/auth';

const TOKEN_KEY = 'apollo-fc-token';
const ADMIN_KEY = 'apollo-fc-admin';

interface AuthContextValue {
  admin: Admin | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ mustChangePassword: boolean }>;
  logout: () => Promise<void>;
  updateAdmin: (admin: Admin) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getStoredAdmin(): Admin | null {
  try {
    const stored = localStorage.getItem(ADMIN_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(getStoredAdmin);
  const [isLoading, setIsLoading] = useState(!!localStorage.getItem(TOKEN_KEY));

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setIsLoading(false);
      return;
    }
    getMe()
      .then((me) => {
        setAdmin(me);
        localStorage.setItem(ADMIN_KEY, JSON.stringify(me));
      })
      .catch(() => {
        setAdmin(null);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(ADMIN_KEY);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const res = await apiLogin(username, password);
    localStorage.setItem(TOKEN_KEY, res.token);
    localStorage.setItem(ADMIN_KEY, JSON.stringify(res.admin));
    setAdmin(res.admin);
    return { mustChangePassword: res.mustChangePassword };
  }, []);

  const logout = useCallback(async () => {
    await apiLogout();
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ADMIN_KEY);
    setAdmin(null);
  }, []);

  const updateAdmin = useCallback((updated: Admin) => {
    setAdmin(updated);
    localStorage.setItem(ADMIN_KEY, JSON.stringify(updated));
  }, []);

  return (
    <AuthContext.Provider
      value={{ admin, isAuthenticated: !!admin, isLoading, login, logout, updateAdmin }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
