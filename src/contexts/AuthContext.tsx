import { createContext, useContext, useState, ReactNode } from 'react';
import * as authApi from '@/api/auth';
import type { AuthUser } from '@/api/types';

interface RegisterData {
  name: string;
  age: number;
  email: string;
  password: string;
}

interface AuthContextType {
  currentUser: AuthUser | null;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateAuthUser: (partial: Partial<AuthUser>) => void;
  clearAuth: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_KEY = 'auth_user';

function loadStoredUser(): AuthUser | null {
  if (!localStorage.getItem('token')) return null;
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => loadStoredUser());

  const persistSession = (user: AuthUser, token: string) => {
    localStorage.setItem('token', token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    setCurrentUser(user);
  };

  const clearAuth = () => {
    localStorage.removeItem('token');
    localStorage.removeItem(USER_KEY);
    setCurrentUser(null);
  };

  const login = async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    persistSession({ userId: res.userId, name: res.name, email: res.email }, res.token);
  };

  const register = async (data: RegisterData) => {
    const res = await authApi.register(data);
    persistSession({ userId: res.userId, name: res.name, email: res.email }, res.token);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Best-effort: there is no server-side session to destroy, so we always
      // clear the local token regardless of the network result.
    }
    clearAuth();
  };

  const updateAuthUser = (partial: Partial<AuthUser>) => {
    setCurrentUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...partial };
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        login,
        register,
        logout,
        updateAuthUser,
        clearAuth,
        isAuthenticated: !!currentUser,
      }}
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
