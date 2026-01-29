import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";
import { supabase } from "./supabase";

// Configure how notifications appear when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export interface NotificationPermissionResult {
  granted: boolean;
  token?: string;
  error?: string;
}

/**
 * Request notification permissions and get push token
 */
export async function requestNotificationPermissions(): Promise<NotificationPermissionResult> {
  try {
    // Must be a physical device for push notifications
    if (!Device.isDevice) {
      console.log("[Notifications] Must use physical device for push notifications");
      return {
        granted: false,
        error: "Push notifications require a physical device",
      };
    }

    // Check existing permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    // Request permissions if not already granted
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.log("[Notifications] Permission not granted");
      return {
        granted: false,
        error: "Notification permission denied",
      };
    }

    // Get the push token
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: process.env.EXPO_PUBLIC_PROJECT_ID,
    });

    console.log("[Notifications] Push token:", tokenData.data);

    return {
      granted: true,
      token: tokenData.data,
    };
  } catch (error) {
    console.error("[Notifications] Error requesting permissions:", error);
    return {
      granted: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Store push token in Supabase profiles table
 */
export async function storePushToken(userId: string, token: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("profiles")
      .update({ push_token: token })
      .eq("id", userId);

    if (error) {
      console.error("[Notifications] Error storing push token:", error);
      return false;
    }

    console.log("[Notifications] Push token stored successfully");
    return true;
  } catch (error) {
    console.error("[Notifications] Error storing push token:", error);
    return false;
  }
}

/**
 * Remove push token from Supabase (when user disables notifications)
 */
export async function removePushToken(userId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from("profiles")
      .update({ push_token: null })
      .eq("id", userId);

    if (error) {
      console.error("[Notifications] Error removing push token:", error);
      return false;
    }

    console.log("[Notifications] Push token removed successfully");
    return true;
  } catch (error) {
    console.error("[Notifications] Error removing push token:", error);
    return false;
  }
}

/**
 * Check if notifications are enabled
 */
export async function getNotificationPermissionStatus(): Promise<boolean> {
  const { status } = await Notifications.getPermissionsAsync();
  return status === "granted";
}

// ============================================
// Local Notification Helpers
// ============================================

export interface LocalNotificationOptions {
  title: string;
  body: string;
  data?: Record<string, unknown>;
  sound?: boolean;
  badge?: number;
}

/**
 * Schedule a local notification immediately
 */
export async function sendLocalNotification(
  options: LocalNotificationOptions
): Promise<string | null> {
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: options.title,
        body: options.body,
        data: options.data,
        sound: options.sound !== false,
        badge: options.badge,
      },
      trigger: null, // null = immediate
    });

    console.log("[Notifications] Local notification scheduled:", id);
    return id;
  } catch (error) {
    console.error("[Notifications] Error scheduling notification:", error);
    return null;
  }
}

/**
 * Schedule a local notification after a delay (in seconds)
 */
export async function scheduleLocalNotification(
  options: LocalNotificationOptions,
  delaySeconds: number
): Promise<string | null> {
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: options.title,
        body: options.body,
        data: options.data,
        sound: options.sound !== false,
        badge: options.badge,
      },
      trigger: {
        seconds: delaySeconds,
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      },
    });

    console.log("[Notifications] Notification scheduled for", delaySeconds, "seconds:", id);
    return id;
  } catch (error) {
    console.error("[Notifications] Error scheduling notification:", error);
    return null;
  }
}

/**
 * Schedule a daily notification at a specific time
 */
export async function scheduleDailyNotification(
  options: LocalNotificationOptions,
  hour: number,
  minute: number
): Promise<string | null> {
  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: options.title,
        body: options.body,
        data: options.data,
        sound: options.sound !== false,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });

    console.log("[Notifications] Daily notification scheduled for", hour, ":", minute);
    return id;
  } catch (error) {
    console.error("[Notifications] Error scheduling daily notification:", error);
    return null;
  }
}

/**
 * Cancel a scheduled notification
 */
export async function cancelNotification(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
  console.log("[Notifications] Notification cancelled:", notificationId);
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  console.log("[Notifications] All notifications cancelled");
}

/**
 * Get all scheduled notifications
 */
export async function getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
  return Notifications.getAllScheduledNotificationsAsync();
}

/**
 * Set the badge count (iOS)
 */
export async function setBadgeCount(count: number): Promise<void> {
  if (Platform.OS === "ios") {
    await Notifications.setBadgeCountAsync(count);
  }
}

/**
 * Clear the badge count (iOS)
 */
export async function clearBadgeCount(): Promise<void> {
  if (Platform.OS === "ios") {
    await Notifications.setBadgeCountAsync(0);
  }
}

// ============================================
// Notification Listeners (for use in components)
// ============================================

/**
 * Add listener for when a notification is received while app is foregrounded
 */
export function addNotificationReceivedListener(
  callback: (notification: Notifications.Notification) => void
): Notifications.Subscription {
  return Notifications.addNotificationReceivedListener(callback);
}

/**
 * Add listener for when user interacts with a notification
 */
export function addNotificationResponseListener(
  callback: (response: Notifications.NotificationResponse) => void
): Notifications.Subscription {
  return Notifications.addNotificationResponseReceivedListener(callback);
}
