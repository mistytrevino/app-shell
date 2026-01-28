import { useContext } from "react";
import { SubscriptionContext } from "../context/SubscriptionContext";

/**
 * Hook to access subscription state and methods.
 * Must be used within a SubscriptionProvider.
 */
export function useSubscription() {
  const context = useContext(SubscriptionContext);

  if (!context) {
    throw new Error("useSubscription must be used within a SubscriptionProvider");
  }

  return context;
}
