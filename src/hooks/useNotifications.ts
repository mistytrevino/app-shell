import { useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "./useAuth";
import {
  requestNotificationPermissions,
  storePushToken,
  removePushToken,
  getNotificationPermissionStatus,
  sendLocalNotification,
  scheduleLocalNotification,
  addNotificationReceivedListener,
  addNotificationResponseListener,
} from "../services/notifications";
import type { Notification, NotificationResponse } from "expo-notifications";

const NOTIFICATIONS_ENABLED_KEY = "@notifications_enabled";

interface UseNotificationsReturn {
  isEnabled: boolean;
  isLoading: boolean;
  hasPermission: boolean;
  enableNotifications: () => Promise<boolean>;
  disableNotifications: () => Promise<void>;
  toggleNotifications: (enabled: boolean) => Promise<boolean>;
  sendTestNotification: () => Promise<void>;
}

export function useNotifications(): UseNotificationsReturn {
  const { user } = useAuth();
  const [isEnabled, setIsEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasPermission, setHasPermission] = useState(false);

  // Load saved notification preference and check permission status
  useEffect(() => {
    const loadNotificationState = async () => {
      try {
        // Check if notifications are enabled in settings
        const savedState = await AsyncStorage.getItem(NOTIFICATIONS_ENABLED_KEY);
        const enabledInSettings = savedState === "true";

        // Check actual permission status
        const permissionGranted = await getNotificationPermissionStatus();

        setHasPermission(permissionGranted);
        setIsEnabled(enabledInSettings && permissionGranted);
      } catch (error) {
        console.error("[useNotifications] Error loading state:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadNotificationState();
  }, []);

  // Set up notification listeners
  useEffect(() => {
    const receivedSubscription = addNotificationReceivedListener(
      (notification: Notification) => {
        console.log("[useNotifications] Notification received:", notification);
      }
    );

    const responseSubscription = addNotificationResponseListener(
      (response: NotificationResponse) => {
        console.log("[useNotifications] Notification response:", response);
        // Handle notification tap - navigate to relevant screen based on data
        const data = response.notification.request.content.data;
        if (data?.screen) {
          // Navigation logic would go here
          console.log("[useNotifications] Navigate to:", data.screen);
        }
      }
    );

    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, []);

  const enableNotifications = useCallback(async (): Promise<boolean> => {
    setIsLoading(true);
    try {
      const result = await requestNotificationPermissions();

      if (!result.granted) {
        console.log("[useNotifications] Permission denied");
        setHasPermission(false);
        setIsEnabled(false);
        await AsyncStorage.setItem(NOTIFICATIONS_ENABLED_KEY, "false");
        return false;
      }

      setHasPermission(true);

      // Store push token if we have a user
      if (user?.id && result.token) {
        await storePushToken(user.id, result.token);
      }

      setIsEnabled(true);
      await AsyncStorage.setItem(NOTIFICATIONS_ENABLED_KEY, "true");
      return true;
    } catch (error) {
      console.error("[useNotifications] Error enabling:", error);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  const disableNotifications = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      // Remove push token from Supabase
      if (user?.id) {
        await removePushToken(user.id);
      }

      setIsEnabled(false);
      await AsyncStorage.setItem(NOTIFICATIONS_ENABLED_KEY, "false");
    } catch (error) {
      console.error("[useNotifications] Error disabling:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  const toggleNotifications = useCallback(
    async (enabled: boolean): Promise<boolean> => {
      if (enabled) {
        return enableNotifications();
      } else {
        await disableNotifications();
        return true;
      }
    },
    [enableNotifications, disableNotifications]
  );

  const sendTestNotification = useCallback(async (): Promise<void> => {
    if (!isEnabled) {
      console.log("[useNotifications] Notifications not enabled");
      return;
    }

    await sendLocalNotification({
      title: "CartoVida",
      body: "This is a test notification!",
      data: { screen: "Home" },
    });
  }, [isEnabled]);

  return {
    isEnabled,
    isLoading,
    hasPermission,
    enableNotifications,
    disableNotifications,
    toggleNotifications,
    sendTestNotification,
  };
}
