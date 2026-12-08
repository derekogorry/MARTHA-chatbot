import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { UserRole } from "../types";
import * as authApi from "../services/authApi";

// email is null for an anonymous guest (no account, nothing saved)
export interface Session {
  role: UserRole;
  email: string | null;
}

interface AuthContextValue {
  session: Session | null;
  loading: boolean; // true while we ask the server "am I already signed in?"
  continueAsGuest: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const GUEST_KEY = "martha-guest-session";
const AuthContext = createContext<AuthContextValue | null>(null);

function loadGuest(): Session | null {
  try {
    return sessionStorage.getItem(GUEST_KEY) === "1"
      ? { role: "guest", email: null }
      : null;
  } catch {
    return null;
  }
}

function setGuestFlag(on: boolean) {
  try {
    if (on) sessionStorage.setItem(GUEST_KEY, "1");
    else sessionStorage.removeItem(GUEST_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // On page load, the server (via the httpOnly cookie) is the source of truth.
  useEffect(() => {
    let cancelled = false;
    authApi
      .getMe()
      .then((user) => {
        if (cancelled) return;
        setSession(user ? { role: user.role, email: user.email } : loadGuest());
      })
      .catch(() => {
        if (!cancelled) setSession(loadGuest()); // backend unreachable
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const continueAsGuest = useCallback(() => {
    setGuestFlag(true);
    setSession({ role: "guest", email: null });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const user = await authApi.login(email, password);
    setGuestFlag(false);
    setSession({ role: user.role, email: user.email });
  }, []);

  const register = useCallback(async (email: string, password: string) => {
    const user = await authApi.register(email, password);
    setGuestFlag(false);
    setSession({ role: user.role, email: user.email });
  }, []);

  const logout = useCallback(async () => {
    setGuestFlag(false);
    setSession(null); // clear the UI first so it feels instant
    try {
      await authApi.logout();
    } catch {
      /* cookie will expire on its own */
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{ session, loading, continueAsGuest, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
