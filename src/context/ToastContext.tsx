import { createContext, useState, useCallback, type ReactNode } from "react";
import Toast from "../components/Toast";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastState {
  visible: boolean;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
  showError: (message: string) => void;
  showSuccess: (message: string) => void;
  hideToast: () => void;
}

const initialState: ToastState = {
  visible: false,
  message: "",
  type: "info",
};

export const ToastContext = createContext<ToastContextValue | null>(null);

interface ToastProviderProps {
  children: ReactNode;
}

/**
 * Maps common error messages to user-friendly versions
 */
function getUserFriendlyMessage(error: string): string {
  const errorMap: Record<string, string> = {
    // Network errors
    "Network request failed": "Unable to connect. Please check your internet connection.",
    "Failed to fetch": "Unable to connect. Please check your internet connection.",
    "Network Error": "Unable to connect. Please check your internet connection.",

    // Auth errors
    "Invalid login credentials": "Incorrect email or password. Please try again.",
    "Email not confirmed": "Please verify your email address before signing in.",
    "User already registered": "An account with this email already exists.",
    "Password should be at least 6 characters": "Password must be at least 6 characters long.",
    "Invalid email": "Please enter a valid email address.",

    // Generic errors
    "Something went wrong": "Something went wrong. Please try again.",
    "Unexpected error": "An unexpected error occurred. Please try again.",
  };

  // Check for partial matches
  for (const [key, value] of Object.entries(errorMap)) {
    if (error.toLowerCase().includes(key.toLowerCase())) {
      return value;
    }
  }

  // If error looks like a code or technical message, return generic message
  if (error.includes("PGRST") || error.includes("Error:") || /^[A-Z_]+$/.test(error)) {
    return "Something went wrong. Please try again.";
  }

  return error;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [state, setState] = useState<ToastState>(initialState);

  const showToast = useCallback((message: string, type: ToastType = "info") => {
    const friendlyMessage = type === "error" ? getUserFriendlyMessage(message) : message;
    setState({ visible: true, message: friendlyMessage, type });
  }, []);

  const showError = useCallback((message: string) => {
    showToast(message, "error");
  }, [showToast]);

  const showSuccess = useCallback((message: string) => {
    showToast(message, "success");
  }, [showToast]);

  const hideToast = useCallback(() => {
    setState((prev) => ({ ...prev, visible: false }));
  }, []);

  const value: ToastContextValue = {
    showToast,
    showError,
    showSuccess,
    hideToast,
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <Toast
        visible={state.visible}
        message={state.message}
        type={state.type}
        onDismiss={hideToast}
      />
    </ToastContext.Provider>
  );
}
