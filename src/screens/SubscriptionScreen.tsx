import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useSubscription, useToast } from "../hooks";
import { PRICING } from "../services/subscription";
import { APP_CONFIG, URLS } from "../config";

export default function SubscriptionScreen() {
  const navigation = useNavigation();
  const { subscription, isSubscribed, restore } = useSubscription();
  const { showError, showSuccess, showToast } = useToast();
  const [restoring, setRestoring] = useState(false);

  // Calculate trial info
  const isOnTrial = subscription?.status === "trial";
  const trialEndDate = subscription?.trial_end
    ? new Date(subscription.trial_end)
    : null;
  const daysLeftInTrial = trialEndDate
    ? Math.max(0, Math.ceil((trialEndDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0;

  // Format dates
  const formatDate = (dateStr: string | null | undefined) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleRestorePurchases = async () => {
    if (restoring) return;
    setRestoring(true);
    try {
      const result = await restore();
      if (result.success) {
        if (result.restored) {
          showSuccess("Your purchases have been restored!");
        } else {
          showToast("No previous purchases found.", "info");
        }
      } else {
        showError(result.error || "Failed to restore purchases");
      }
    } catch (error) {
      console.error("[SubscriptionScreen] Restore error:", error);
      showError("Something went wrong. Please try again.");
    } finally {
      setRestoring(false);
    }
  };

  const handleManageInAppStore = async () => {
    // iOS: Open App Store subscription management
    // Android: Open Play Store subscription management
    const url = Platform.select({
      ios: "https://apps.apple.com/account/subscriptions",
      android: `https://play.google.com/store/account/subscriptions?package=${APP_CONFIG.android.packageName}`,
      default: URLS.appStoreUrl,
    });

    try {
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        showError("Unable to open subscription settings");
      }
    } catch {
      showError("Unable to open subscription settings");
    }
  };

  const getPlanName = () => {
    if (!subscription) return "No Plan";
    if (subscription.status === "trial") return "Free Trial";
    if (subscription.plan === "annual") return "Annual Plan";
    if (subscription.plan === "monthly") return "Monthly Plan";
    return "Premium";
  };

  const getPlanPrice = () => {
    if (!subscription || subscription.status === "trial") return "Free";
    if (subscription.plan === "annual") return PRICING.annual.displayPrice;
    if (subscription.plan === "monthly") return PRICING.monthly.displayPrice;
    return "";
  };

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {/* Current Plan Card */}
      <View className="bg-white mx-4 mt-6 rounded-2xl p-6 shadow-sm">
        <View className="items-center">
          {/* Plan Badge */}
          <View className={`px-4 py-1.5 rounded-full mb-4 ${isOnTrial ? "bg-blue-100" : "bg-green-100"}`}>
            <Text className={`text-sm font-semibold ${isOnTrial ? "text-blue-700" : "text-green-700"}`}>
              {isOnTrial ? "FREE TRIAL" : "ACTIVE"}
            </Text>
          </View>

          {/* Plan Name */}
          <Text className="text-2xl font-bold text-gray-900 mb-1">
            {getPlanName()}
          </Text>

          {/* Plan Price */}
          <Text className="text-lg text-gray-500 mb-4">
            {getPlanPrice()}
          </Text>

          {/* Trial Countdown */}
          {isOnTrial && trialEndDate && (
            <View className="bg-blue-50 rounded-xl px-6 py-4 w-full">
              <Text className="text-center text-blue-800 font-medium">
                {daysLeftInTrial} {daysLeftInTrial === 1 ? "day" : "days"} left in trial
              </Text>
              <Text className="text-center text-blue-600 text-sm mt-1">
                Trial ends {formatDate(subscription?.trial_end)}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Plan Details */}
      <View className="bg-white mx-4 mt-4 rounded-2xl p-6 shadow-sm">
        <Text className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
          Plan Details
        </Text>

        <DetailRow label="Status" value={subscription?.status === "trial" ? "Trial" : subscription?.status === "active" ? "Active" : "Inactive"} />
        <DetailRow label="Plan" value={subscription?.plan === "annual" ? "Annual" : subscription?.plan === "monthly" ? "Monthly" : "N/A"} />
        <DetailRow label="Started" value={formatDate(subscription?.current_period_start)} />
        {isOnTrial ? (
          <DetailRow label="Trial Ends" value={formatDate(subscription?.trial_end)} />
        ) : (
          <DetailRow label="Renews" value={formatDate(subscription?.current_period_end)} />
        )}
      </View>

      {/* Features Included */}
      <View className="bg-white mx-4 mt-4 rounded-2xl p-6 shadow-sm">
        <Text className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
          What's Included
        </Text>

        <FeatureRow text="Unlimited maps and locations" included />
        <FeatureRow text="Cloud sync across all devices" included />
        <FeatureRow text="Advanced customization options" included />
        <FeatureRow text="Priority customer support" included />
        <FeatureRow text="No ads, ever" included />
      </View>

      {/* Pricing Options */}
      {isOnTrial && (
        <View className="bg-white mx-4 mt-4 rounded-2xl p-6 shadow-sm">
          <Text className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
            After Trial
          </Text>

          <View className="border border-gray-200 rounded-xl p-4 mb-3">
            <View className="flex-row justify-between items-center">
              <View>
                <Text className="text-base font-semibold text-gray-900">Annual</Text>
                <Text className="text-sm text-green-600 font-medium">Save ${PRICING.annual.savings.toFixed(2)}</Text>
              </View>
              <Text className="text-lg font-bold text-gray-900">{PRICING.annual.displayPrice}</Text>
            </View>
          </View>

          <View className="border border-gray-200 rounded-xl p-4">
            <View className="flex-row justify-between items-center">
              <Text className="text-base font-semibold text-gray-900">Monthly</Text>
              <Text className="text-lg font-bold text-gray-900">{PRICING.monthly.displayPrice}</Text>
            </View>
          </View>

          <Text className="text-xs text-gray-400 text-center mt-4">
            Your subscription will begin when your trial ends.
            You won't be charged until then.
          </Text>
        </View>
      )}

      {/* Actions */}
      <View className="mx-4 mt-6 mb-8">
        {/* Manage in App Store */}
        <TouchableOpacity
          onPress={handleManageInAppStore}
          className="bg-white rounded-xl py-4 px-4 mb-3 flex-row items-center justify-between"
          activeOpacity={0.7}
        >
          <Text className="text-base text-gray-900">Manage in {Platform.OS === "ios" ? "App Store" : "Play Store"}</Text>
          <Text className="text-gray-400 text-lg">›</Text>
        </TouchableOpacity>

        {/* Restore Purchases */}
        <TouchableOpacity
          onPress={handleRestorePurchases}
          disabled={restoring}
          className={`bg-white rounded-xl py-4 px-4 mb-3 flex-row items-center justify-center ${restoring ? "opacity-50" : ""}`}
          activeOpacity={0.7}
        >
          {restoring ? (
            <ActivityIndicator size="small" color="#6b7280" />
          ) : (
            <Text className="text-base text-gray-900">Restore Purchases</Text>
          )}
        </TouchableOpacity>

        {/* Cancel Info */}
        <Text className="text-xs text-gray-400 text-center mt-4 px-4">
          To cancel your subscription, go to {Platform.OS === "ios" ? "Settings > Apple ID > Subscriptions" : "Play Store > Account > Subscriptions"} on your device.
          Subscriptions must be cancelled at least 24 hours before the renewal date.
        </Text>
      </View>
    </ScrollView>
  );
}

interface DetailRowProps {
  label: string;
  value: string;
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <View className="flex-row justify-between py-2 border-b border-gray-100">
      <Text className="text-base text-gray-500">{label}</Text>
      <Text className="text-base text-gray-900 font-medium">{value}</Text>
    </View>
  );
}

interface FeatureRowProps {
  text: string;
  included: boolean;
}

function FeatureRow({ text, included }: FeatureRowProps) {
  return (
    <View className="flex-row items-center py-2">
      <View className={`w-5 h-5 rounded-full items-center justify-center mr-3 ${included ? "bg-green-100" : "bg-gray-100"}`}>
        <Text className={`text-xs ${included ? "text-green-600" : "text-gray-400"}`}>
          {included ? "✓" : "×"}
        </Text>
      </View>
      <Text className={`text-base ${included ? "text-gray-900" : "text-gray-400"}`}>{text}</Text>
    </View>
  );
}
