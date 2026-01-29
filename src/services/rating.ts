import AsyncStorage from "@react-native-async-storage/async-storage";
import * as StoreReview from "expo-store-review";

const FIRST_LAUNCH_KEY = "@first_launch_date";
const RATING_PROMPTED_KEY = "@rating_prompted";
const DAYS_BEFORE_PROMPT = 7;

/**
 * Record the first launch date if not already set
 */
export async function recordFirstLaunch(): Promise<void> {
  try {
    const existingDate = await AsyncStorage.getItem(FIRST_LAUNCH_KEY);
    if (!existingDate) {
      await AsyncStorage.setItem(FIRST_LAUNCH_KEY, new Date().toISOString());
      console.log("[Rating] First launch date recorded");
    }
  } catch (error) {
    console.error("[Rating] Error recording first launch:", error);
  }
}

/**
 * Check if the user has been using the app for at least N days
 */
export async function hasUsedAppForDays(days: number): Promise<boolean> {
  try {
    const firstLaunchStr = await AsyncStorage.getItem(FIRST_LAUNCH_KEY);
    if (!firstLaunchStr) {
      return false;
    }

    const firstLaunch = new Date(firstLaunchStr);
    const now = new Date();
    const diffTime = now.getTime() - firstLaunch.getTime();
    const diffDays = diffTime / (1000 * 60 * 60 * 24);

    return diffDays >= days;
  } catch (error) {
    console.error("[Rating] Error checking app usage duration:", error);
    return false;
  }
}

/**
 * Check if the rating prompt has already been shown
 */
export async function hasBeenPromptedForRating(): Promise<boolean> {
  try {
    const prompted = await AsyncStorage.getItem(RATING_PROMPTED_KEY);
    return prompted === "true";
  } catch (error) {
    console.error("[Rating] Error checking rating prompt status:", error);
    return true; // Default to true to avoid annoying users on error
  }
}

/**
 * Mark that the user has been prompted for rating
 */
export async function markRatingPrompted(): Promise<void> {
  try {
    await AsyncStorage.setItem(RATING_PROMPTED_KEY, "true");
    console.log("[Rating] Marked as prompted");
  } catch (error) {
    console.error("[Rating] Error marking rating prompted:", error);
  }
}

/**
 * Check if we should show the rating prompt
 */
export async function shouldShowRatingPrompt(): Promise<boolean> {
  try {
    // Check if store review is available
    const isAvailable = await StoreReview.isAvailableAsync();
    if (!isAvailable) {
      console.log("[Rating] Store review not available");
      return false;
    }

    // Check if already prompted
    const alreadyPrompted = await hasBeenPromptedForRating();
    if (alreadyPrompted) {
      console.log("[Rating] Already prompted");
      return false;
    }

    // Check if user has used app long enough
    const usedLongEnough = await hasUsedAppForDays(DAYS_BEFORE_PROMPT);
    if (!usedLongEnough) {
      console.log("[Rating] Not used long enough");
      return false;
    }

    return true;
  } catch (error) {
    console.error("[Rating] Error checking if should show prompt:", error);
    return false;
  }
}

/**
 * Request the native App Store review dialog
 */
export async function requestReview(): Promise<boolean> {
  try {
    const isAvailable = await StoreReview.isAvailableAsync();
    if (!isAvailable) {
      console.log("[Rating] Store review not available");
      return false;
    }

    await StoreReview.requestReview();
    console.log("[Rating] Review requested");
    return true;
  } catch (error) {
    console.error("[Rating] Error requesting review:", error);
    return false;
  }
}

/**
 * Reset rating prompt status (for testing)
 */
export async function resetRatingPrompt(): Promise<void> {
  try {
    await AsyncStorage.removeItem(RATING_PROMPTED_KEY);
    await AsyncStorage.removeItem(FIRST_LAUNCH_KEY);
    console.log("[Rating] Reset rating prompt status");
  } catch (error) {
    console.error("[Rating] Error resetting:", error);
  }
}
