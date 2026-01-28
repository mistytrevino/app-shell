import { Platform } from "react-native";
import * as AppleAuthentication from "expo-apple-authentication";
import { GoogleSignin, statusCodes } from "./googleAuth";
import { GOOGLE_WEB_CLIENT_ID } from "@env";
import { supabase, profiles } from "./supabase";
import type { AuthResult, UserProfile } from "../types";

/**
 * Configure Google Sign-In SDK. Call once at app startup.
 * Only runs on native platforms (iOS/Android).
 */
export function configureGoogleSignIn(): void {
  // Google Sign-In only works on native platforms
  if (Platform.OS === "web") {
    return;
  }

  if (!GOOGLE_WEB_CLIENT_ID) {
    console.warn("[Auth] GOOGLE_WEB_CLIENT_ID not configured");
    return;
  }

  GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    offlineAccess: true,
  });
}

/**
 * Sign in with email and password.
 */
export async function signInWithEmail(
  email: string,
  password: string
): Promise<AuthResult> {
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sign in failed";
    return { success: false, error: message };
  }
}

/**
 * Sign up with email, password, and create user profile.
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  fullName: string
): Promise<AuthResult> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    if (data.user) {
      // Create profile in profiles table
      const { error: profileError } = await profiles.insert({
        id: data.user.id,
        email: data.user.email,
        full_name: fullName,
      });

      if (profileError) {
        console.error("[Auth] Profile creation error:", profileError.message);
        // Don't fail the sign up if profile creation fails - user can still sign in
      }
    }

    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sign up failed";
    return { success: false, error: message };
  }
}

/**
 * Sign in with Apple. iOS only.
 */
export async function signInWithApple(): Promise<AuthResult> {
  if (Platform.OS !== "ios") {
    return { success: false, error: "Apple Sign-In is only available on iOS" };
  }

  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    if (!credential.identityToken) {
      return { success: false, error: "No identity token received from Apple" };
    }

    const { error } = await supabase.auth.signInWithIdToken({
      provider: "apple",
      token: credential.identityToken,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    // Create/update profile with Apple user info
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session?.user) {
      const user = sessionData.session.user;
      const fullName = credential.fullName
        ? `${credential.fullName.givenName || ""} ${credential.fullName.familyName || ""}`.trim()
        : null;

      await profiles.upsert({
        id: user.id,
        email: user.email,
        full_name: fullName || user.user_metadata?.full_name || null,
      });
    }

    return { success: true };
  } catch (err) {
    if (
      err instanceof Error &&
      "code" in err &&
      (err as Error & { code: string }).code === "ERR_REQUEST_CANCELED"
    ) {
      return { success: false, error: "Sign in cancelled" };
    }
    const message =
      err instanceof Error ? err.message : "Apple Sign-In failed";
    return { success: false, error: message };
  }
}

/**
 * Sign in with Google. Native platforms only.
 */
export async function signInWithGoogle(): Promise<AuthResult> {
  if (Platform.OS === "web") {
    return { success: false, error: "Google Sign-In is not available on web" };
  }

  try {
    await GoogleSignin.hasPlayServices();
    const response = await GoogleSignin.signIn();

    if (!response.data?.idToken) {
      return { success: false, error: "No ID token received from Google" };
    }

    const { error } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token: response.data.idToken,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    // Create/update profile with Google user info
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session?.user) {
      const user = sessionData.session.user;
      await profiles.upsert({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.full_name || response.data.user.name,
        avatar_url: user.user_metadata?.avatar_url || response.data.user.photo,
      });
    }

    return { success: true };
  } catch (err) {
    if (err instanceof Error && "code" in err) {
      const errorWithCode = err as Error & { code: string };
      if (errorWithCode.code === statusCodes.SIGN_IN_CANCELLED) {
        return { success: false, error: "Sign in cancelled" };
      }
      if (errorWithCode.code === statusCodes.IN_PROGRESS) {
        return { success: false, error: "Sign in already in progress" };
      }
      if (errorWithCode.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        return { success: false, error: "Google Play Services not available" };
      }
    }
    const message =
      err instanceof Error ? err.message : "Google Sign-In failed";
    return { success: false, error: message };
  }
}

/**
 * Sign out from Supabase and all providers.
 */
export async function signOut(): Promise<void> {
  // Sign out from Google if on native platform
  if (Platform.OS !== "web") {
    try {
      const currentUser = await GoogleSignin.getCurrentUser();
      if (currentUser) {
        await GoogleSignin.signOut();
      }
    } catch (err) {
      console.error("[Auth] Google sign out error:", err);
      // Continue with Supabase sign out even if Google fails
    }
  }

  // Sign out from Supabase
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("[Auth] Supabase sign out error:", error.message);
    throw error;
  }
}

/**
 * Fetch user profile from the profiles table.
 */
export async function fetchUserProfile(
  userId: string
): Promise<UserProfile | null> {
  try {
    const { data, error } = await profiles.select(userId);

    if (error) {
      console.error("[Auth] Fetch profile error:", error.message);
      return null;
    }

    return data as UserProfile;
  } catch (err) {
    console.error("[Auth] Fetch profile exception:", err);
    return null;
  }
}
