import type { AppUser } from "./user";

/**
 * Authentication status states.
 */
export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

/**
 * Authentication state managed by AuthContext.
 */
export interface AuthState {
  status: AuthStatus;
  user: AppUser | null;
}

/**
 * Value provided by AuthContext.
 */
export interface AuthContextValue extends AuthState {
  signInWithEmail: (email: string, password: string) => Promise<AuthResult>;
  signUpWithEmail: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<AuthResult>;
  signInWithApple: () => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

/**
 * Result of an authentication operation.
 */
export interface AuthResult {
  success: boolean;
  error?: string;
}
