import { useState, useEffect, useCallback } from "react";
import { supabase } from "../services/supabase";
import {
  getBiometricStatus,
  enableBiometricLogin,
  disableBiometricLogin,
  authenticateWithBiometrics,
  updateStoredRefreshToken,
  type BiometricStatus,
} from "../services/biometrics";

interface UseBiometricsReturn {
  status: BiometricStatus;
  isLoading: boolean;
  enableBiometrics: () => Promise<boolean>;
  disableBiometrics: () => Promise<void>;
  loginWithBiometrics: () => Promise<{ success: boolean; error?: string }>;
  refreshStatus: () => Promise<void>;
}

export function useBiometrics(): UseBiometricsReturn {
  const [status, setStatus] = useState<BiometricStatus>({
    isAvailable: false,
    isEnabled: false,
    biometricType: "none",
    biometricName: "Biometrics",
  });
  const [isLoading, setIsLoading] = useState(true);

  // Load biometric status on mount
  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    setIsLoading(true);
    try {
      const biometricStatus = await getBiometricStatus();
      setStatus(biometricStatus);
    } catch (error) {
      console.error("[useBiometrics] Error loading status:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshStatus = useCallback(async () => {
    await loadStatus();
  }, []);

  const enableBiometrics = useCallback(async (): Promise<boolean> => {
    try {
      // Get current session to store the refresh token
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user?.email || !session?.refresh_token) {
        console.error("[useBiometrics] No session available");
        return false;
      }

      const result = await enableBiometricLogin(
        session.user.email,
        session.refresh_token
      );

      if (result.success) {
        await refreshStatus();
        return true;
      }

      return false;
    } catch (error) {
      console.error("[useBiometrics] Error enabling biometrics:", error);
      return false;
    }
  }, [refreshStatus]);

  const disableBiometrics = useCallback(async (): Promise<void> => {
    await disableBiometricLogin();
    await refreshStatus();
  }, [refreshStatus]);

  const loginWithBiometrics = useCallback(async (): Promise<{
    success: boolean;
    error?: string;
  }> => {
    try {
      const authResult = await authenticateWithBiometrics();

      if (!authResult.success) {
        return { success: false, error: authResult.error };
      }

      if (!authResult.credentials) {
        return { success: false, error: "No credentials found" };
      }

      // Use the refresh token to sign in
      const { data, error } = await supabase.auth.refreshSession({
        refresh_token: authResult.credentials.refreshToken,
      });

      if (error) {
        console.error("[useBiometrics] Refresh session error:", error);
        // Token might be expired, disable biometrics
        await disableBiometricLogin();
        return {
          success: false,
          error: "Session expired. Please log in with your password.",
        };
      }

      // Update stored refresh token if it changed
      if (data.session?.refresh_token) {
        await updateStoredRefreshToken(data.session.refresh_token);
      }

      return { success: true };
    } catch (error) {
      console.error("[useBiometrics] Login error:", error);
      return { success: false, error: "Biometric login failed" };
    }
  }, []);

  return {
    status,
    isLoading,
    enableBiometrics,
    disableBiometrics,
    loginWithBiometrics,
    refreshStatus,
  };
}
