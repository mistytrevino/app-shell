import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Linking,
  Share,
  Image,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useAuth, useToast, useNotifications, useBiometrics } from "../hooks";
import { supabase } from "../services/supabase";
import { resetOnboarding } from "./OnboardingScreen";
import { requestReview, resetRatingPrompt } from "../services/rating";
import { URLS, APP_CONFIG } from "../config";
import Constants from "expo-constants";
import type { ProfileStackParamList } from "../navigation/ProfileStackNavigator";

type ProfileScreenNavigationProp = NativeStackNavigationProp<
  ProfileStackParamList,
  "ProfileMain"
>;

interface SectionCardProps {
  title: string;
  children: React.ReactNode;
}

function SectionCard({ title, children }: SectionCardProps) {
  return (
    <View className="mb-6">
      <Text className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2 px-1">
        {title}
      </Text>
      <View className="bg-white rounded-lg overflow-hidden">{children}</View>
    </View>
  );
}

interface SettingsRowProps {
  label: string;
  value?: string;
  onPress?: () => void;
  isDestructive?: boolean;
  showChevron?: boolean;
}

function SettingsRow({
  label,
  value,
  onPress,
  isDestructive = false,
  showChevron = true,
}: SettingsRowProps) {
  return (
    <TouchableOpacity
      className="flex-row items-center justify-between py-3 px-4 border-b border-gray-100"
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <Text
        className={`text-base ${isDestructive ? "text-red-500" : "text-gray-900"}`}
      >
        {label}
      </Text>
      <View className="flex-row items-center">
        {value && <Text className="text-base text-gray-500 mr-2">{value}</Text>}
        {showChevron && onPress && (
          <Text className="text-gray-400 text-lg">›</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

interface ToggleRowProps {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

function ToggleRow({ label, value, onValueChange, disabled }: ToggleRowProps) {
  return (
    <View className={`flex-row items-center justify-between py-3 px-4 border-b border-gray-100 ${disabled ? "opacity-50" : ""}`}>
      <Text className="text-base text-gray-900">{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: "#d1d5db", true: "#3b82f6" }}
        thumbColor="#ffffff"
        disabled={disabled}
      />
    </View>
  );
}

export default function ProfileScreen() {
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const { user } = useAuth();
  const { showError, showToast, showSuccess } = useToast();
  const {
    isEnabled: notificationsEnabled,
    isLoading: notificationsLoading,
    toggleNotifications,
    sendTestNotification,
  } = useNotifications();

  const {
    status: biometricStatus,
    isLoading: biometricLoading,
    enableBiometrics,
    disableBiometrics,
  } = useBiometrics();

  // Placeholder state for dark mode toggle
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);

  // Get app version from expo-constants
  const appVersion = Constants.expoConfig?.version ?? "1.0.0";

  // Format member since date
  const memberSince = user?.profile?.created_at
    ? new Date(user.profile.created_at).toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
      })
    : null;

  // Get user display name and avatar
  const displayName = user?.profile?.full_name || user?.email || "";
  const avatarUrl = user?.profile?.avatar_url;
  const userInitial =
    user?.profile?.full_name?.charAt(0).toUpperCase() ||
    user?.email?.charAt(0).toUpperCase() ||
    "?";

  const [signingOut, setSigningOut] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // ============================================
  // Handlers
  // ============================================

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error("[ProfileScreen] Sign out error:", error);
      showError("There was an error signing out. Please try again.");
      setSigningOut(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      showToast("Tap again to confirm permanent deletion.", "warning");
      return;
    }

    if (deleting) return;
    setDeleting(true);
    try {
      if (user?.id) {
        await supabase.from("profiles").delete().eq("id", user.id);
      }
      await supabase.auth.signOut();
    } catch (error) {
      console.error("[ProfileScreen] Delete account error:", error);
      showError("There was an error deleting your account. Please try again.");
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleManageSubscription = () => {
    navigation.navigate("Subscription");
  };

  const handleOpenURL = async (url: string, errorMessage: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        showError(errorMessage);
      }
    } catch {
      showError(errorMessage);
    }
  };

  const handleContactSupport = () => {
    handleOpenURL(
      `mailto:${URLS.supportEmail}`,
      "Unable to open email client"
    );
  };

  const handleSendFeedback = () => {
    const subject = encodeURIComponent(`${APP_CONFIG.name} Feedback`);
    const body = encodeURIComponent(
      `\n\n---\nApp Version: ${appVersion}\nDevice: ${Constants.deviceName || "Unknown"}`
    );
    handleOpenURL(
      `mailto:${URLS.supportEmail}?subject=${subject}&body=${body}`,
      "Unable to open email client"
    );
  };

  const handleRateApp = async () => {
    // Try native review dialog first, fall back to App Store URL
    const success = await requestReview();
    if (!success) {
      handleOpenURL(URLS.appStoreUrl, "Unable to open App Store");
    }
  };

  const handleShareApp = async () => {
    try {
      await Share.share({
        message: `Check out ${APP_CONFIG.name}! Download it here: ${URLS.appStoreUrl}`,
      });
    } catch {
      // User cancelled or error occurred
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Profile Header */}
      <View className="bg-white px-6 pt-12 pb-6 mb-4">
        <View className="flex-row items-center">
          {/* Avatar */}
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              className="w-16 h-16 rounded-full mr-4"
              style={{ backgroundColor: "#e5e7eb" }}
            />
          ) : (
            <View className="w-16 h-16 rounded-full bg-blue-500 items-center justify-center mr-4">
              <Text className="text-2xl font-bold text-white">{userInitial}</Text>
            </View>
          )}

          {/* Name & Info */}
          <View className="flex-1">
            <Text className="text-lg font-semibold text-gray-900">
              {displayName}
            </Text>
            {user?.profile?.full_name && (
              <Text className="text-sm text-gray-500">{user.email}</Text>
            )}
            {memberSince && (
              <Text className="text-sm text-gray-400 mt-0.5">
                Member since {memberSince}
              </Text>
            )}
          </View>
        </View>
      </View>

      <View className="px-4">
        {/* 1. ACCOUNT */}
        <SectionCard title="Account">
          <SettingsRow
            label="Edit Profile"
            onPress={() => navigation.navigate("EditProfile")}
          />
          <SettingsRow
            label="Change Password"
            onPress={() => navigation.navigate("ChangePassword")}
          />
          <SettingsRow
            label={showDeleteConfirm ? "Tap to Confirm Delete" : "Delete Account"}
            onPress={handleDeleteAccount}
            isDestructive
            showChevron={false}
          />
        </SectionCard>

        {/* 2. SUBSCRIPTION */}
        <SectionCard title="Subscription">
          <SettingsRow
            label="Manage Subscription"
            value="Free Trial"
            onPress={handleManageSubscription}
          />
        </SectionCard>

        {/* 3. SECURITY - Only show if device supports biometrics */}
        {biometricStatus.isAvailable && (
          <SectionCard title="Security">
            <ToggleRow
              label={biometricStatus.biometricName}
              value={biometricStatus.isEnabled}
              onValueChange={async (enabled) => {
                if (enabled) {
                  const success = await enableBiometrics();
                  if (success) {
                    showSuccess(`${biometricStatus.biometricName} enabled!`);
                  } else {
                    showError(`Could not enable ${biometricStatus.biometricName}`);
                  }
                } else {
                  await disableBiometrics();
                  showToast(`${biometricStatus.biometricName} disabled`, "info");
                }
              }}
              disabled={biometricLoading}
            />
          </SectionCard>
        )}

        {/* 4. PREFERENCES */}
        <SectionCard title="Preferences">
          <ToggleRow
            label="Notifications"
            value={notificationsEnabled}
            onValueChange={async (enabled) => {
              const success = await toggleNotifications(enabled);
              if (enabled && !success) {
                showError("Could not enable notifications. Please check your device settings.");
              } else if (enabled && success) {
                showSuccess("Notifications enabled!");
              }
            }}
            disabled={notificationsLoading}
          />
          <ToggleRow
            label="Dark Mode"
            value={darkModeEnabled}
            onValueChange={setDarkModeEnabled}
          />
        </SectionCard>

        {/* 5. SUPPORT */}
        <SectionCard title="Support">
          <SettingsRow
            label="Help / FAQ"
            onPress={() => handleOpenURL(URLS.helpFaq, "Unable to open help page")}
          />
          <SettingsRow
            label="Contact Support"
            onPress={handleContactSupport}
          />
          <SettingsRow
            label="Send Feedback"
            onPress={handleSendFeedback}
          />
        </SectionCard>

        {/* 6. LEGAL */}
        <SectionCard title="Legal">
          <SettingsRow
            label="Privacy Policy"
            onPress={() => handleOpenURL(URLS.privacyPolicy, "Unable to open privacy policy")}
          />
          <SettingsRow
            label="Terms of Service"
            onPress={() => handleOpenURL(URLS.termsOfService, "Unable to open terms of service")}
          />
        </SectionCard>

        {/* 7. APP */}
        <SectionCard title="App">
          <SettingsRow
            label="Rate the App"
            onPress={handleRateApp}
          />
          <SettingsRow
            label="Share with Friends"
            onPress={handleShareApp}
          />
          <SettingsRow
            label="Version"
            value={appVersion}
            showChevron={false}
          />
        </SectionCard>

        {/* Debug Section - Remove in production */}
        {__DEV__ && (
          <SectionCard title="Debug">
            <SettingsRow
              label="Reset Onboarding"
              onPress={async () => {
                await resetOnboarding();
                showToast("Onboarding reset. Sign out and back in to see it.", "success");
              }}
            />
            <SettingsRow
              label="Send Test Notification"
              onPress={async () => {
                if (!notificationsEnabled) {
                  showError("Enable notifications first");
                  return;
                }
                await sendTestNotification();
                showToast("Test notification sent!", "success");
              }}
            />
            <SettingsRow
              label="Reset Rating Prompt"
              onPress={async () => {
                await resetRatingPrompt();
                showToast("Rating prompt reset. Restart app to test.", "success");
              }}
            />
          </SectionCard>
        )}

        {/* 8. SIGN OUT */}
        <TouchableOpacity
          className={`bg-white rounded-lg py-4 mb-8 ${signingOut ? "opacity-50" : ""}`}
          onPress={handleSignOut}
          activeOpacity={0.7}
          disabled={signingOut}
        >
          <Text className="text-red-500 text-base font-semibold text-center">
            {signingOut ? "Signing Out..." : "Sign Out"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
