import {
  createContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { useAuth } from "../hooks/useAuth";
import {
  fetchSubscription,
  calculateSubscriptionStatus,
  startFreeTrial,
  subscribeToPlan,
  restorePurchases,
  type SubscriptionStatus,
  type SubscriptionPlan,
  type SubscriptionRecord,
} from "../services/subscription";

interface SubscriptionState {
  isLoading: boolean;
  status: SubscriptionStatus;
  subscription: SubscriptionRecord | null;
  isSubscribed: boolean;
}

interface SubscriptionContextValue extends SubscriptionState {
  startTrial: (plan: SubscriptionPlan) => Promise<{ success: boolean; error?: string }>;
  subscribe: (plan: SubscriptionPlan) => Promise<{ success: boolean; error?: string }>;
  restore: () => Promise<{ success: boolean; restored: boolean; error?: string }>;
  refresh: () => Promise<void>;
}

const initialState: SubscriptionState = {
  isLoading: true,
  status: "none",
  subscription: null,
  isSubscribed: false,
};

export const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

interface SubscriptionProviderProps {
  children: ReactNode;
}

export function SubscriptionProvider({ children }: SubscriptionProviderProps) {
  const { user, status: authStatus } = useAuth();
  const [state, setState] = useState<SubscriptionState>(initialState);

  const loadSubscription = useCallback(async () => {
    if (!user?.id) {
      setState({
        isLoading: false,
        status: "none",
        subscription: null,
        isSubscribed: false,
      });
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true }));

    try {
      const subscription = await fetchSubscription(user.id);
      const status = calculateSubscriptionStatus(subscription);
      const isSubscribed = status === "active" || status === "trial";

      setState({
        isLoading: false,
        status,
        subscription,
        isSubscribed,
      });
    } catch (err) {
      console.error("[SubscriptionProvider] Load error:", err);
      setState({
        isLoading: false,
        status: "none",
        subscription: null,
        isSubscribed: false,
      });
    }
  }, [user?.id]);

  useEffect(() => {
    if (authStatus === "authenticated" && user?.id) {
      loadSubscription();
    } else if (authStatus === "unauthenticated") {
      setState(initialState);
    }
  }, [authStatus, user?.id, loadSubscription]);

  const startTrial = useCallback(
    async (plan: SubscriptionPlan) => {
      if (!user?.id) {
        return { success: false, error: "Not authenticated" };
      }

      const result = await startFreeTrial(user.id, plan);
      if (result.success) {
        await loadSubscription();
      }
      return result;
    },
    [user?.id, loadSubscription]
  );

  const subscribe = useCallback(
    async (plan: SubscriptionPlan) => {
      if (!user?.id) {
        return { success: false, error: "Not authenticated" };
      }

      const result = await subscribeToPlan(user.id, plan);
      if (result.success) {
        await loadSubscription();
      }
      return result;
    },
    [user?.id, loadSubscription]
  );

  const restore = useCallback(async () => {
    if (!user?.id) {
      return { success: false, restored: false, error: "Not authenticated" };
    }

    const result = await restorePurchases(user.id);
    if (result.success && result.restored) {
      await loadSubscription();
    }
    return result;
  }, [user?.id, loadSubscription]);

  const refresh = useCallback(async () => {
    await loadSubscription();
  }, [loadSubscription]);

  const value: SubscriptionContextValue = {
    ...state,
    startTrial,
    subscribe,
    restore,
    refresh,
  };

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
}
