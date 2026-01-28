import { useState, useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { useAuth, useSubscription } from "../hooks";
import AuthNavigator from "./AuthNavigator";
import BottomTabNavigator from "./BottomTabNavigator";
import { PaywallScreen, OnboardingScreen, isOnboardingComplete } from "../screens";

export default function RootNavigator() {
  const { status: authStatus } = useAuth();
  const { isLoading: subscriptionLoading, isSubscribed } = useSubscription();

  const [onboardingLoading, setOnboardingLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(false);

  // Check onboarding status when authenticated
  useEffect(() => {
    if (authStatus === "authenticated") {
      isOnboardingComplete().then((complete) => {
        setOnboardingComplete(complete);
        setOnboardingLoading(false);
      });
    } else {
      setOnboardingLoading(false);
    }
  }, [authStatus]);

  // Show loading while checking auth
  if (authStatus === "loading") {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  // Show auth screens if not authenticated
  if (authStatus !== "authenticated") {
    return <AuthNavigator />;
  }

  // Show loading while checking onboarding and subscription
  if (onboardingLoading || subscriptionLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  // Show onboarding if not complete (and not subscribed)
  if (!onboardingComplete && !isSubscribed) {
    return (
      <OnboardingScreen
        onComplete={() => setOnboardingComplete(true)}
      />
    );
  }

  // Show paywall if not subscribed
  if (!isSubscribed) {
    return <PaywallScreen />;
  }

  // Show main app
  return <BottomTabNavigator />;
}
