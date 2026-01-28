import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  ActivityIndicator,
} from "react-native";
import { useSubscription } from "../hooks";
import { PRICING, type SubscriptionPlan } from "../services/subscription";

const PRIVACY_POLICY_URL = "https://example.com/privacy";
const TERMS_OF_SERVICE_URL = "https://example.com/terms";

export default function PaywallScreen() {
  const { startTrial, restore } = useSubscription();
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan>("annual");
  const [loading, setLoading] = useState(false);
  const [restoring, setRestoring] = useState(false);

  const handleStartTrial = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const result = await startTrial(selectedPlan);
      if (!result.success) {
        Alert.alert("Error", result.error || "Failed to start trial");
      }
    } catch (error) {
      console.error("[PaywallScreen] Start trial error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRestorePurchases = async () => {
    if (restoring) return;
    setRestoring(true);

    try {
      const result = await restore();
      if (result.success) {
        if (result.restored) {
          Alert.alert("Success", "Your purchases have been restored!");
        } else {
          Alert.alert("No Purchases Found", "We couldn't find any previous purchases to restore.");
        }
      } else {
        Alert.alert("Error", result.error || "Failed to restore purchases");
      }
    } catch (error) {
      console.error("[PaywallScreen] Restore error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setRestoring(false);
    }
  };

  const handleOpenURL = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert("Error", "Unable to open link");
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="px-6 pt-16 pb-8">
        {/* Header / Value Proposition */}
        <View className="items-center mb-8">
          <View className="w-20 h-20 rounded-full bg-blue-500 items-center justify-center mb-4">
            <Text className="text-4xl">🗺️</Text>
          </View>
          <Text className="text-3xl font-bold text-gray-900 text-center mb-2">
            Unlock CartoVida
          </Text>
          <Text className="text-base text-gray-600 text-center leading-6">
            Get unlimited access to all features and start mapping your life's journey today.
          </Text>
        </View>

        {/* Features List */}
        <View className="mb-8">
          <FeatureItem text="Unlimited maps and locations" />
          <FeatureItem text="Cloud sync across all devices" />
          <FeatureItem text="Advanced customization options" />
          <FeatureItem text="Priority customer support" />
          <FeatureItem text="No ads, ever" />
        </View>

        {/* Subscription Options */}
        <View className="mb-6">
          <PlanOption
            plan="annual"
            title="Annual"
            price={PRICING.annual.displayPrice}
            savings={`Save $${PRICING.annual.savings.toFixed(2)}`}
            selected={selectedPlan === "annual"}
            recommended
            onSelect={() => setSelectedPlan("annual")}
          />
          <PlanOption
            plan="monthly"
            title="Monthly"
            price={PRICING.monthly.displayPrice}
            selected={selectedPlan === "monthly"}
            onSelect={() => setSelectedPlan("monthly")}
          />
        </View>

        {/* Free Trial Info */}
        <View className="bg-blue-50 rounded-lg p-4 mb-6">
          <Text className="text-center text-blue-800 font-medium">
            Start with a {PRICING.trialDays}-day free trial
          </Text>
          <Text className="text-center text-blue-600 text-sm mt-1">
            Cancel anytime. No charge until trial ends.
          </Text>
        </View>

        {/* Start Trial Button */}
        <TouchableOpacity
          className={`bg-blue-500 rounded-xl py-4 items-center mb-4 ${loading ? "opacity-70" : ""}`}
          onPress={handleStartTrial}
          disabled={loading}
          activeOpacity={0.8}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text className="text-white text-lg font-semibold">
              Start Free Trial
            </Text>
          )}
        </TouchableOpacity>

        {/* Restore Purchases */}
        <TouchableOpacity
          className="py-3 items-center mb-6"
          onPress={handleRestorePurchases}
          disabled={restoring}
          activeOpacity={0.7}
        >
          {restoring ? (
            <ActivityIndicator color="#6b7280" size="small" />
          ) : (
            <Text className="text-gray-500 text-base">
              Restore Purchases
            </Text>
          )}
        </TouchableOpacity>

        {/* Legal Links */}
        <View className="flex-row justify-center items-center mb-4">
          <TouchableOpacity onPress={() => handleOpenURL(TERMS_OF_SERVICE_URL)}>
            <Text className="text-gray-400 text-sm">Terms of Service</Text>
          </TouchableOpacity>
          <Text className="text-gray-300 mx-2">|</Text>
          <TouchableOpacity onPress={() => handleOpenURL(PRIVACY_POLICY_URL)}>
            <Text className="text-gray-400 text-sm">Privacy Policy</Text>
          </TouchableOpacity>
        </View>

        {/* Subscription Terms */}
        <Text className="text-xs text-gray-400 text-center leading-5">
          Payment will be charged to your Apple ID account at confirmation of purchase.
          Subscription automatically renews unless canceled at least 24 hours before
          the end of the current period. Your account will be charged for renewal within
          24 hours prior to the end of the current period. You can manage and cancel your
          subscriptions by going to your App Store account settings after purchase.
        </Text>
      </View>
    </ScrollView>
  );
}

interface FeatureItemProps {
  text: string;
}

function FeatureItem({ text }: FeatureItemProps) {
  return (
    <View className="flex-row items-center mb-3">
      <View className="w-6 h-6 rounded-full bg-green-100 items-center justify-center mr-3">
        <Text className="text-green-600 text-sm">✓</Text>
      </View>
      <Text className="text-gray-700 text-base flex-1">{text}</Text>
    </View>
  );
}

interface PlanOptionProps {
  plan: SubscriptionPlan;
  title: string;
  price: string;
  savings?: string;
  selected: boolean;
  recommended?: boolean;
  onSelect: () => void;
}

function PlanOption({
  title,
  price,
  savings,
  selected,
  recommended,
  onSelect,
}: PlanOptionProps) {
  return (
    <TouchableOpacity
      className={`border-2 rounded-xl p-4 mb-3 ${
        selected ? "border-blue-500 bg-blue-50" : "border-gray-200 bg-white"
      }`}
      onPress={onSelect}
      activeOpacity={0.7}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <View className="flex-row items-center">
            <Text className={`text-lg font-semibold ${selected ? "text-blue-900" : "text-gray-900"}`}>
              {title}
            </Text>
            {recommended && (
              <View className="bg-blue-500 rounded-full px-2 py-0.5 ml-2">
                <Text className="text-white text-xs font-medium">BEST VALUE</Text>
              </View>
            )}
          </View>
          <Text className={`text-base mt-1 ${selected ? "text-blue-700" : "text-gray-600"}`}>
            {price}
          </Text>
          {savings && (
            <Text className="text-green-600 text-sm font-medium mt-0.5">
              {savings}
            </Text>
          )}
        </View>
        <View
          className={`w-6 h-6 rounded-full border-2 items-center justify-center ${
            selected ? "border-blue-500 bg-blue-500" : "border-gray-300"
          }`}
        >
          {selected && <View className="w-2.5 h-2.5 rounded-full bg-white" />}
        </View>
      </View>
    </TouchableOpacity>
  );
}
