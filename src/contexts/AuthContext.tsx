import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authApi, authToken, SESSION_EXPIRED, type RegisterData, type Role, type User } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  /** True while a saved token is being checked after a page load. */
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (details: RegisterData) => Promise<User>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => authToken.get() !== null);

  useEffect(() => {
    if (!authToken.get()) return;
    // A 401 clears the token. After any other failure it stays, so a reload can retry.
    authApi
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const expire = () => setUser(null);
    window.addEventListener(SESSION_EXPIRED, expire);
    return () => window.removeEventListener(SESSION_EXPIRED, expire);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const session = await authApi.login(email, password);
    authToken.set(session.accessToken);
    setUser(session.user);
    return session.user;
  }, []);

  const register = useCallback(async (details: RegisterData) => {
    const session = await authApi.register(details);
    authToken.set(session.accessToken);
    setUser(session.user);
    return session.user;
  }, []);

  const logout = useCallback(() => {
    authToken.clear();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}

export const homeFor = (role: Role) =>
  ({ CUSTOMER: "/dashboard", WORKER: "/dashboard/worker", ADMIN: "/dashboard/admin" })[role];
