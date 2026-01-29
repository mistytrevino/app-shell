import {
  createContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { supabase } from "../services/supabase";
import {
  signInWithEmail as authSignInWithEmail,
  signUpWithEmail as authSignUpWithEmail,
  signInWithApple as authSignInWithApple,
  signInWithGoogle as authSignInWithGoogle,
  fetchUserProfile,
} from "../services/auth";
import type {
  AuthContextValue,
  AuthState,
  AuthResult,
  AppUser,
} from "../types";

const initialState: AuthState = {
  status: "loading",
  user: null,
};

export const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>(initialState);

  const buildAppUser = useCallback(
    async (supabaseUser: { id: string; email?: string }): Promise<AppUser> => {
      const profile = await fetchUserProfile(supabaseUser.id);
      return {
        id: supabaseUser.id,
        email: supabaseUser.email || "",
        profile,
      };
    },
    []
  );

  const refreshUser = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
      const appUser = await buildAppUser(data.session.user);
      setState({ status: "authenticated", user: appUser });
    } else {
      setState({ status: "unauthenticated", user: null });
    }
  }, [buildAppUser]);

  // Refresh just the profile data (for use after profile updates)
  const refreshProfile = useCallback(async () => {
    if (state.user?.id) {
      const profile = await fetchUserProfile(state.user.id);
      setState((prev) => ({
        ...prev,
        user: prev.user
          ? {
              ...prev.user,
              profile,
            }
          : null,
      }));
    }
  }, [state.user?.id]);

  useEffect(() => {
    // Helper to build user with timeout
    const buildAppUserWithTimeout = async (
      supabaseUser: { id: string; email?: string },
      timeoutMs: number = 5000
    ): Promise<AppUser> => {
      return Promise.race([
        buildAppUser(supabaseUser),
        new Promise<AppUser>((_, reject) =>
          setTimeout(() => reject(new Error("Profile fetch timeout")), timeoutMs)
        ),
      ]);
    };

    // Check initial session with timeout
    const initializeAuth = async () => {
      console.log("[AuthProvider] Initializing...");

      // Set a timeout to prevent infinite loading
      const timeoutId = setTimeout(() => {
        console.warn("[AuthProvider] Timeout - forcing unauthenticated state");
        setState({ status: "unauthenticated", user: null });
      }, 10000);

      try {
        const { data, error } = await supabase.auth.getSession();
        console.log("[AuthProvider] getSession result:", { data, error });
        if (error) {
          clearTimeout(timeoutId);
          console.error("[AuthProvider] Session error:", error);
          setState({ status: "unauthenticated", user: null });
          return;
        }
        if (data.session?.user) {
          try {
            const appUser = await buildAppUserWithTimeout(data.session.user);
            clearTimeout(timeoutId);
            setState({ status: "authenticated", user: appUser });
          } catch (profileErr) {
            clearTimeout(timeoutId);
            console.warn("[AuthProvider] Profile fetch failed, using basic user:", profileErr);
            // Still authenticate but without profile data
            setState({
              status: "authenticated",
              user: {
                id: data.session.user.id,
                email: data.session.user.email || "",
                profile: null,
              },
            });
          }
        } else {
          clearTimeout(timeoutId);
          console.log("[AuthProvider] No session, setting unauthenticated");
          setState({ status: "unauthenticated", user: null });
        }
      } catch (err) {
        clearTimeout(timeoutId);
        console.error("[AuthProvider] Init error:", err);
        setState({ status: "unauthenticated", user: null });
      }
    };

    initializeAuth();

    // Listen for auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("[AuthProvider] Auth state changed:", event);

      if (session?.user) {
        try {
          const appUser = await buildAppUserWithTimeout(session.user);
          setState({ status: "authenticated", user: appUser });
        } catch (profileErr) {
          console.warn("[AuthProvider] Profile fetch failed on auth change:", profileErr);
          // Still authenticate but without profile data
          setState({
            status: "authenticated",
            user: {
              id: session.user.id,
              email: session.user.email || "",
              profile: null,
            },
          });
        }
      } else {
        setState({ status: "unauthenticated", user: null });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [buildAppUser]);

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      return authSignInWithEmail(email, password);
    },
    []
  );

  const signUpWithEmail = useCallback(
    async (
      email: string,
      password: string,
      fullName: string
    ): Promise<AuthResult> => {
      return authSignUpWithEmail(email, password, fullName);
    },
    []
  );

  const signInWithApple = useCallback(async (): Promise<AuthResult> => {
    return authSignInWithApple();
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<AuthResult> => {
    return authSignInWithGoogle();
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    // Call Supabase directly to ensure sign out works
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error("[AuthProvider] signOut error:", error.message);
      throw error;
    }
    // Directly update state to ensure UI updates
    setState({ status: "unauthenticated", user: null });
  }, []);

  const value: AuthContextValue = {
    ...state,
    signInWithEmail,
    signUpWithEmail,
    signInWithApple,
    signInWithGoogle,
    signOut,
    refreshUser,
    refreshProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
