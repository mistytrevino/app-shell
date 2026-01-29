import { useContext } from "react";
import { ToastContext } from "../context/ToastContext";

/**
 * Hook to access toast notifications.
 * Must be used within a ToastProvider.
 */
export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  return context;
}
