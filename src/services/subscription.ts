import { supabase } from "./supabase";

/**
 * Subscription plan types
 */
export type SubscriptionPlan = "monthly" | "annual";

/**
 * Subscription status types
 */
export type SubscriptionStatus = "active" | "trial" | "expired" | "none";

/**
 * Subscription record from database
 */
export interface SubscriptionRecord {
  id: string;
  user_id: string;
  plan: SubscriptionPlan | null;
  status: SubscriptionStatus;
  trial_start: string | null;
  trial_end: string | null;
  subscription_start: string | null;
  subscription_end: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Product IDs for StoreKit (placeholders - replace with real IDs)
 */
export const PRODUCT_IDS = {
  monthly: "com.cartovida.subscription.monthly",
  annual: "com.cartovida.subscription.annual",
};

/**
 * Pricing information
 */
export const PRICING = {
  monthly: {
    price: 11.99,
    period: "month",
    displayPrice: "$11.99/month",
  },
  annual: {
    price: 99.99,
    period: "year",
    displayPrice: "$99.99/year",
    savings: 43.89, // 11.99 * 12 - 99.99
  },
  trialDays: 7,
};

/**
 * Fetch user's subscription from Supabase
 */
export async function fetchSubscription(
  userId: string
): Promise<SubscriptionRecord | null> {
  try {
    const { data, error } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        // No subscription found
        return null;
      }
      console.error("[Subscription] Fetch error:", error.message);
      return null;
    }

    return data as SubscriptionRecord;
  } catch (err) {
    console.error("[Subscription] Fetch exception:", err);
    return null;
  }
}

/**
 * Calculate current subscription status based on dates
 */
export function calculateSubscriptionStatus(
  subscription: SubscriptionRecord | null
): SubscriptionStatus {
  if (!subscription) return "none";

  const now = new Date();

  // Check if in active trial
  if (subscription.trial_end) {
    const trialEnd = new Date(subscription.trial_end);
    if (now < trialEnd) {
      return "trial";
    }
  }

  // Check if subscription is active
  if (subscription.subscription_end) {
    const subEnd = new Date(subscription.subscription_end);
    if (now < subEnd) {
      return "active";
    }
  }

  // Check if ever had subscription
  if (subscription.subscription_start || subscription.trial_start) {
    return "expired";
  }

  return "none";
}

/**
 * Start a free trial for the user
 * PLACEHOLDER: In production, this would go through StoreKit
 */
export async function startFreeTrial(
  userId: string,
  plan: SubscriptionPlan
): Promise<{ success: boolean; error?: string }> {
  try {
    const now = new Date();
    const trialEnd = new Date(now);
    trialEnd.setDate(trialEnd.getDate() + PRICING.trialDays);

    const { error } = await supabase.from("subscriptions").upsert({
      user_id: userId,
      plan,
      status: "trial",
      trial_start: now.toISOString(),
      trial_end: trialEnd.toISOString(),
      updated_at: now.toISOString(),
    });

    if (error) {
      console.error("[Subscription] Start trial error:", error.message);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to start trial";
    return { success: false, error: message };
  }
}

/**
 * Subscribe user to a plan
 * PLACEHOLDER: In production, this would go through StoreKit
 */
export async function subscribeToPlan(
  userId: string,
  plan: SubscriptionPlan
): Promise<{ success: boolean; error?: string }> {
  try {
    // PLACEHOLDER: This is where you'd integrate with StoreKit
    // For now, we'll simulate a successful subscription
    console.log(`[Subscription] PLACEHOLDER: Would purchase ${plan} plan via StoreKit`);

    const now = new Date();
    const subscriptionEnd = new Date(now);

    if (plan === "monthly") {
      subscriptionEnd.setMonth(subscriptionEnd.getMonth() + 1);
    } else {
      subscriptionEnd.setFullYear(subscriptionEnd.getFullYear() + 1);
    }

    const { error } = await supabase.from("subscriptions").upsert({
      user_id: userId,
      plan,
      status: "active",
      subscription_start: now.toISOString(),
      subscription_end: subscriptionEnd.toISOString(),
      updated_at: now.toISOString(),
    });

    if (error) {
      console.error("[Subscription] Subscribe error:", error.message);
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to subscribe";
    return { success: false, error: message };
  }
}

/**
 * Restore previous purchases
 * PLACEHOLDER: In production, this would go through StoreKit
 */
export async function restorePurchases(
  userId: string
): Promise<{ success: boolean; restored: boolean; error?: string }> {
  try {
    // PLACEHOLDER: This is where you'd integrate with StoreKit to restore purchases
    console.log("[Subscription] PLACEHOLDER: Would restore purchases via StoreKit");

    // Check if user has an existing subscription in our database
    const subscription = await fetchSubscription(userId);

    if (subscription && subscription.status === "active") {
      return { success: true, restored: true };
    }

    // In production, StoreKit would tell us about previous purchases
    // For now, we return that nothing was found to restore
    return { success: true, restored: false };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to restore purchases";
    return { success: false, restored: false, error: message };
  }
}

/**
 * Cancel subscription
 * PLACEHOLDER: In production, user would manage this through App Store
 */
export async function cancelSubscription(
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Note: On iOS, users cancel through the App Store, not the app
    // This is just for updating our database when we receive a webhook
    console.log("[Subscription] PLACEHOLDER: Subscription cancellation");

    const { error } = await supabase
      .from("subscriptions")
      .update({ status: "expired", updated_at: new Date().toISOString() })
      .eq("user_id", userId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to cancel";
    return { success: false, error: message };
  }
}
