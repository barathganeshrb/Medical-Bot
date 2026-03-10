"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";

// Unified user type that works for both Supabase and cookie-based auth
interface AppUser {
  id: string;
  email: string;
  name: string | null;
  role: string;
  avatarUrl?: string | null;
  patientId?: string | null;
  // Keep Supabase compatibility for components that check user_metadata
  user_metadata?: Record<string, any>;
}

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = useMemo(() => createClient(), []);
  const fetchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasFetchedRef = useRef(false);

  const fetchCurrentUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.user) {
        setUser({
          ...data.user,
          user_metadata: {
            role: data.user.role,
            full_name: data.user.name,
            avatar_url: data.user.avatarUrl,
            email: data.user.email,
          },
        });
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    }
    setLoading(false);
    hasFetchedRef.current = true;
  }, []);

  // Debounced version for onAuthStateChange to prevent rapid-fire re-fetches
  const debouncedFetch = useCallback(() => {
    if (fetchTimeoutRef.current) {
      clearTimeout(fetchTimeoutRef.current);
    }
    fetchTimeoutRef.current = setTimeout(() => {
      fetchCurrentUser();
    }, 300);
  }, [fetchCurrentUser]);

  useEffect(() => {
    // Initial fetch
    fetchCurrentUser();

    // Listen for Supabase auth changes (Google OAuth)
    const response = supabase.auth.onAuthStateChange(
      (_event: any, _session: any) => {
        // Only re-fetch if we've already done the initial fetch
        if (hasFetchedRef.current) {
          debouncedFetch();
        }
      }
    );

    const subscription = response?.data?.subscription;

    return () => {
      subscription?.unsubscribe();
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }
    };
  }, [supabase, fetchCurrentUser, debouncedFetch]);

  const signOut = useCallback(async () => {
    // Sign out of Supabase (for OAuth users)
    await supabase.auth.signOut();
    // Also clear cookie-based session
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.href = "/login";
  }, [supabase]);

  return (
    <AuthContext.Provider value={{ user, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
