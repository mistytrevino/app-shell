import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// Secure storage keys
const BIOMETRIC_ENABLED_KEY = "biometric_enabled";
const BIOMETRIC_EMAIL_KEY = "biometric_email";
const BIOMETRIC_TOKEN_KEY = "biometric_token";

export type BiometricType = "fingerprint" | "facial" | "iris" | "none";

export interface BiometricStatus {
  isAvailable: boolean;
  isEnabled: boolean;
  biometricType: BiometricType;
  biometricName: string;
}

export interface BiometricAuthResult {
  success: boolean;
  error?: string;
  credentials?: {
    email: string;
    refreshToken: string;
  };
}

/**
 * Check if biometric authentication is available on this device
 */
export async function checkBiometricAvailability(): Promise<{
  isAvailable: boolean;
  biometricType: BiometricType;
  biometricName: string;
}> {
  try {
    // Check if hardware is available
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    if (!hasHardware) {
      return { isAvailable: false, biometricType: "none", biometricName: "Biometrics" };
    }

    // Check if biometrics are enrolled
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    if (!isEnrolled) {
      return { isAvailable: false, biometricType: "none", biometricName: "Biometrics" };
    }

    // Get supported authentication types
    const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();

    let biometricType: BiometricType = "none";
    let biometricName = "Biometrics";

    if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      biometricType = "facial";
      biometricName = Platform.OS === "ios" ? "Face ID" : "Face Recognition";
    } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      biometricType = "fingerprint";
      biometricName = Platform.OS === "ios" ? "Touch ID" : "Fingerprint";
    } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
      biometricType = "iris";
      biometricName = "Iris Scanner";
    }

    return {
      isAvailable: biometricType !== "none",
      biometricType,
      biometricName,
    };
  } catch (error) {
    console.error("[Biometrics] Error checking availability:", error);
    return { isAvailable: false, biometricType: "none", biometricName: "Biometrics" };
  }
}

/**
 * Get the full biometric status including whether it's enabled
 */
export async function getBiometricStatus(): Promise<BiometricStatus> {
  const availability = await checkBiometricAvailability();
  const isEnabled = await isBiometricEnabled();

  return {
    ...availability,
    isEnabled: availability.isAvailable && isEnabled,
  };
}

/**
 * Check if biometric login is enabled by the user
 */
export async function isBiometricEnabled(): Promise<boolean> {
  try {
    const enabled = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
    return enabled === "true";
  } catch (error) {
    console.error("[Biometrics] Error checking if enabled:", error);
    return false;
  }
}

/**
 * Enable biometric login and store credentials securely
 */
export async function enableBiometricLogin(
  email: string,
  refreshToken: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Verify biometrics are available
    const { isAvailable } = await checkBiometricAvailability();
    if (!isAvailable) {
      return { success: false, error: "Biometric authentication is not available on this device" };
    }

    // Authenticate to confirm user identity
    const authResult = await LocalAuthentication.authenticateAsync({
      promptMessage: "Confirm your identity to enable biometric login",
      fallbackLabel: "Use passcode",
      cancelLabel: "Cancel",
      disableDeviceFallback: false,
    });

    if (!authResult.success) {
      return { success: false, error: "Authentication failed" };
    }

    // Store credentials securely
    await SecureStore.setItemAsync(BIOMETRIC_EMAIL_KEY, email);
    await SecureStore.setItemAsync(BIOMETRIC_TOKEN_KEY, refreshToken);
    await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, "true");

    console.log("[Biometrics] Biometric login enabled");
    return { success: true };
  } catch (error) {
    console.error("[Biometrics] Error enabling biometric login:", error);
    return { success: false, error: "Failed to enable biometric login" };
  }
}

/**
 * Disable biometric login and clear stored credentials
 */
export async function disableBiometricLogin(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(BIOMETRIC_EMAIL_KEY);
    await SecureStore.deleteItemAsync(BIOMETRIC_TOKEN_KEY);
    await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, "false");
    console.log("[Biometrics] Biometric login disabled");
  } catch (error) {
    console.error("[Biometrics] Error disabling biometric login:", error);
  }
}

/**
 * Authenticate with biometrics and retrieve stored credentials
 */
export async function authenticateWithBiometrics(): Promise<BiometricAuthResult> {
  try {
    // Check if biometric login is enabled
    const isEnabled = await isBiometricEnabled();
    if (!isEnabled) {
      return { success: false, error: "Biometric login is not enabled" };
    }

    // Perform biometric authentication
    const { biometricName } = await checkBiometricAvailability();
    const authResult = await LocalAuthentication.authenticateAsync({
      promptMessage: `Log in with ${biometricName}`,
      fallbackLabel: "Use password",
      cancelLabel: "Cancel",
      disableDeviceFallback: false,
    });

    if (!authResult.success) {
      if (authResult.error === "user_cancel") {
        return { success: false, error: "cancelled" };
      }
      return { success: false, error: authResult.error || "Authentication failed" };
    }

    // Retrieve stored credentials
    const email = await SecureStore.getItemAsync(BIOMETRIC_EMAIL_KEY);
    const refreshToken = await SecureStore.getItemAsync(BIOMETRIC_TOKEN_KEY);

    if (!email || !refreshToken) {
      // Credentials were cleared, disable biometric login
      await disableBiometricLogin();
      return { success: false, error: "Stored credentials not found. Please log in with your password." };
    }

    return {
      success: true,
      credentials: {
        email,
        refreshToken,
      },
    };
  } catch (error) {
    console.error("[Biometrics] Error authenticating:", error);
    return { success: false, error: "Biometric authentication failed" };
  }
}

/**
 * Update stored refresh token (call this when token is refreshed)
 */
export async function updateStoredRefreshToken(refreshToken: string): Promise<void> {
  try {
    const isEnabled = await isBiometricEnabled();
    if (isEnabled) {
      await SecureStore.setItemAsync(BIOMETRIC_TOKEN_KEY, refreshToken);
      console.log("[Biometrics] Refresh token updated");
    }
  } catch (error) {
    console.error("[Biometrics] Error updating refresh token:", error);
  }
}

/**
 * Check if there are stored biometric credentials
 */
export async function hasStoredCredentials(): Promise<boolean> {
  try {
    const email = await SecureStore.getItemAsync(BIOMETRIC_EMAIL_KEY);
    const token = await SecureStore.getItemAsync(BIOMETRIC_TOKEN_KEY);
    return !!(email && token);
  } catch (error) {
    return false;
  }
}
