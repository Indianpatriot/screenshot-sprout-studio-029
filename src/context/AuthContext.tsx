import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { authApi, clearStoredAuth, getStoredUser, storeAuth } from "@/api/client";
import type { AuthResponse, User } from "@/types";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getStoredUser<User>());
  const [isLoading, setIsLoading] = useState(false);

  async function completeAuth(action: Promise<AuthResponse>): Promise<void> {
    setIsLoading(true);
    try {
      const auth = await action;
      storeAuth(auth);
      setUser(auth.user);
    } finally {
      setIsLoading(false);
    }
  }

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      login: (email, password) => completeAuth(authApi.login({ email, password })),
      register: (name, email, password) =>
        completeAuth(authApi.register({ name, email, password })),
      logout: () => {
        clearStoredAuth();
        setUser(null);
      },
    }),
    [isLoading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
