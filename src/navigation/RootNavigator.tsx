import { useState, useEffect } from "react";
import { useAuth, useSubscription } from "../hooks";
import { LoadingSpinner } from "../components";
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
    return <LoadingSpinner fullScreen />;
  }

  // Show auth screens if not authenticated
  if (authStatus !== "authenticated") {
    return <AuthNavigator />;
  }

  // Show loading while checking onboarding and subscription
  if (onboardingLoading || subscriptionLoading) {
    return <LoadingSpinner fullScreen />;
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
