"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import { apiFetch, clearToken, getToken, setToken } from "@/lib/api";
import { AuthResponse, User } from "@/types";

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadSession = async () => {
      const storedToken = getToken();
      if (!storedToken) {
        await Promise.resolve();
        if (!cancelled) {
          setUser(null);
          setTokenState(null);
          setLoading(false);
        }
        return;
      }

      try {
        const response = await apiFetch<{ user: User }>("/user");
        if (!cancelled) {
          setTokenState(storedToken);
          setUser(response.user);
        }
      } catch {
        clearToken();
        if (!cancelled) {
          setTokenState(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (payload: LoginPayload) => {
      const response = await apiFetch<AuthResponse>("/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setToken(response.token);
      setTokenState(response.token);
      setUser(response.user);
      router.push("/posts");
    },
    [router]
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      const response = await apiFetch<AuthResponse>("/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setToken(response.token);
      setTokenState(response.token);
      setUser(response.user);
      router.push("/posts");
    },
    [router]
  );

  const logout = useCallback(async () => {
    try {
      if (getToken()) {
        await apiFetch("/logout", { method: "POST" });
      }
    } catch {
      // Clear local session even if token is already invalid/expired.
    } finally {
      clearToken();
      setTokenState(null);
      setUser(null);
      router.push("/login");
    }
  }, [router]);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
