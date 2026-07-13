import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { UserRole } from "../types";
import { apiFetch } from "../services/api";

const STORAGE_KEY = "pitchside_session_v1";

export interface AuthUser {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
}

interface StoredSession {
  user: AuthUser;
  token: string;
}

interface AuthContextValue {
  currentUser: AuthUser | null;
  /** The bearer token for authenticated API calls. Null when signed out. */
  token: string | null;
  /** True while restoring/verifying a session on first load. */
  isLoading: boolean;
  logIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    role: UserRole
  ) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function loadStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // On first load, restore the session from localStorage, then verify the
  // token is still valid against the server (it may have expired).
  useEffect(() => {
    const stored = loadStoredSession();
    if (!stored) {
      setIsLoading(false);
      return;
    }
    setCurrentUser(stored.user);
    setToken(stored.token);

    apiFetch<{ user: AuthUser }>("/api/auth/me", { token: stored.token })
      .then(({ user }) => setCurrentUser(user))
      .catch(() => {
        // Token expired or invalid — sign out quietly.
        setCurrentUser(null);
        setToken(null);
        localStorage.removeItem(STORAGE_KEY);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const persist = (user: AuthUser, tok: string) => {
    setCurrentUser(user);
    setToken(tok);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token: tok }));
  };

  const logIn = async (email: string, password: string): Promise<AuthUser> => {
    const { user, token: tok } = await apiFetch<{ user: AuthUser; token: string }>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    persist(user, tok);
    return user;
  };

  const signUp = async (
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    role: UserRole
  ): Promise<AuthUser> => {
    const { user, token: tok } = await apiFetch<{ user: AuthUser; token: string }>("/api/auth/signup", {
      method: "POST",
      body: { firstName, lastName, email, password, role },
    });
    persist(user, tok);
    return user;
  };

  const logout = () => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <AuthContext.Provider value={{ currentUser, token, isLoading, logIn, signUp, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
