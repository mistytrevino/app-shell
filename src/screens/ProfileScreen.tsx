import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Linking,
  Share,
} from "react-native";
import { useAuth } from "../hooks";
import { supabase } from "../services/supabase";
import { resetOnboarding } from "./OnboardingScreen";
import Constants from "expo-constants";

// Placeholder URLs - to be replaced with actual URLs
const PRIVACY_POLICY_URL = "https://example.com/privacy";
const TERMS_OF_SERVICE_URL = "https://example.com/terms";
const HELP_FAQ_URL = "https://example.com/help";
const SUPPORT_EMAIL = "support@cartovida.com";
const APP_STORE_URL = "https://apps.apple.com/app/idXXXXXXXXXX";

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
}

function ToggleRow({ label, value, onValueChange }: ToggleRowProps) {
  return (
    <View className="flex-row items-center justify-between py-3 px-4 border-b border-gray-100">
      <Text className="text-base text-gray-900">{label}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: "#d1d5db", true: "#3b82f6" }}
        thumbColor="#ffffff"
      />
    </View>
  );
}

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  // Placeholder states for toggles
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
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

  // Get user initial for avatar
  const userInitial =
    user?.profile?.full_name?.charAt(0).toUpperCase() ||
    user?.email?.charAt(0).toUpperCase() ||
    "?";

  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error("[ProfileScreen] Sign out error:", error);
      Alert.alert(
        "Sign Out Failed",
        "There was an error signing out. Please try again."
      );
      setSigningOut(false);
    }
  };

  const handleManageSubscription = () => {
    // Placeholder - will open subscription management
    Alert.alert(
      "Manage Subscription",
      "Subscription management coming soon."
    );
  };

  const handleRestorePurchases = () => {
    // Placeholder - will call restore purchases API
    Alert.alert(
      "Restore Purchases",
      "Checking for previous purchases...",
      [{ text: "OK" }]
    );
  };

  const handleOpenURL = async (url: string, errorMessage: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert("Error", errorMessage);
      }
    } catch {
      Alert.alert("Error", errorMessage);
    }
  };

  const handleContactSupport = () => {
    handleOpenURL(
      `mailto:${SUPPORT_EMAIL}`,
      "Unable to open email client"
    );
  };

  const handleRateApp = () => {
    handleOpenURL(APP_STORE_URL, "Unable to open App Store");
  };

  const handleShareApp = async () => {
    try {
      await Share.share({
        message: "Check out CartoVida! Download it here: " + APP_STORE_URL,
      });
    } catch {
      // User cancelled or error occurred
    }
  };

  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDeleteAccount = async () => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true);
      Alert.alert(
        "Delete Account",
        "Tap Delete Account again to confirm permanent deletion.",
        [{ text: "OK" }]
      );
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
      Alert.alert(
        "Delete Failed",
        "There was an error deleting your account. Please try again."
      );
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Profile Header */}
      <View className="bg-white px-6 pt-12 pb-6 mb-4">
        <View className="flex-row items-center">
          <View className="w-16 h-16 rounded-full bg-blue-500 items-center justify-center mr-4">
            <Text className="text-2xl font-bold text-white">{userInitial}</Text>
          </View>
          <View className="flex-1">
            <Text className="text-base text-gray-900">{user?.email}</Text>
            {memberSince && (
              <Text className="text-sm text-gray-500 mt-1">
                Member since {memberSince}
              </Text>
            )}
          </View>
        </View>
      </View>

      <View className="px-4">
        {/* Subscription & Payments */}
        <SectionCard title="Subscription & Payments">
          <SettingsRow
            label="Current Plan"
            value="Free Trial"
            onPress={handleManageSubscription}
          />
          <SettingsRow
            label="Manage Subscription"
            onPress={handleManageSubscription}
          />
          <SettingsRow
            label="Restore Purchases"
            onPress={handleRestorePurchases}
          />
        </SectionCard>

        {/* Settings */}
        <SectionCard title="Settings">
          <ToggleRow
            label="Notifications"
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
          />
          <ToggleRow
            label="Dark Mode"
            value={darkModeEnabled}
            onValueChange={setDarkModeEnabled}
          />
        </SectionCard>

        {/* Support */}
        <SectionCard title="Support">
          <SettingsRow
            label="Help / FAQ"
            onPress={() =>
              handleOpenURL(HELP_FAQ_URL, "Unable to open help page")
            }
          />
          <SettingsRow label="Contact Support" onPress={handleContactSupport} />
        </SectionCard>

        {/* Legal */}
        <SectionCard title="Legal">
          <SettingsRow
            label="Privacy Policy"
            onPress={() =>
              handleOpenURL(PRIVACY_POLICY_URL, "Unable to open privacy policy")
            }
          />
          <SettingsRow
            label="Terms of Service"
            onPress={() =>
              handleOpenURL(
                TERMS_OF_SERVICE_URL,
                "Unable to open terms of service"
              )
            }
          />
          <SettingsRow
            label={showDeleteConfirm ? "Tap to Confirm Delete" : "Delete Account"}
            onPress={handleDeleteAccount}
            isDestructive
            showChevron={false}
          />
        </SectionCard>

        {/* App Info */}
        <SectionCard title="App">
          <SettingsRow label="Rate the App" onPress={handleRateApp} />
          <SettingsRow label="Share with Friends" onPress={handleShareApp} />
          <SettingsRow
            label="Version"
            value={appVersion}
            showChevron={false}
          />
        </SectionCard>

        {/* Debug Section - Remove in production */}
        <SectionCard title="Debug">
          <SettingsRow
            label="Reset Onboarding"
            onPress={async () => {
              await resetOnboarding();
              Alert.alert("Done", "Onboarding reset. Sign out and back in to see it.");
            }}
          />
        </SectionCard>

        {/* Sign Out Button */}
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
