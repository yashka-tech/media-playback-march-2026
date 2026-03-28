"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { storage, STORAGE_KEYS } from "@/lib/utils/storage";
import type { User } from "@/lib/services/auth/auth.types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Use lazy initialization to load from localStorage on first render
  // This avoids calling setState in useEffect
  const [user, setUser] = useState<User | null>(() => {
    if (globalThis.window === undefined) return null;
    return storage.get<User>(STORAGE_KEYS.USER);
  });

  const [token, setToken] = useState<string | null>(() => {
    if (globalThis.window === undefined) return null;
    return storage.get<string>(STORAGE_KEYS.AUTH_TOKEN);
  });

  // Initialize loading as false since state is available immediately with lazy init
  const isLoading = false;

  // Wrapper functions that update both state and localStorage
  // These are exposed via the context API
  const handleSetUser = useCallback((newUser: User | null) => {
    setUser(newUser);
    if (newUser) {
      storage.set(STORAGE_KEYS.USER, newUser);
    } else {
      storage.remove(STORAGE_KEYS.USER);
    }
  }, []);

  const handleSetToken = useCallback((newToken: string | null) => {
    setToken(newToken);
    if (newToken) {
      storage.set(STORAGE_KEYS.AUTH_TOKEN, newToken);
    } else {
      storage.remove(STORAGE_KEYS.AUTH_TOKEN);
    }
  }, []);

  const value: AuthContextType = useMemo(() => {
    return {
      user,
      token,
      isAuthenticated: !!token && !!user,
      isLoading,
      setUser: handleSetUser,
      setToken: handleSetToken,
    };
  }, [user, token, isLoading, handleSetUser, handleSetToken]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
