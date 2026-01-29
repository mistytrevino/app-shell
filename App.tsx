import "./global.css";
import { View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Linking } from "react-native";
import { AuthProvider, SubscriptionProvider, ToastProvider } from "./src/context";
import { RootNavigator } from "./src/navigation";
import { OfflineBanner } from "./src/components";
import { configureGoogleSignIn } from "./src/services/auth";
import { recordFirstLaunch } from "./src/services/rating";

// Configure Google Sign-In on app startup
configureGoogleSignIn();

// Record first launch date for rating prompt
recordFirstLaunch();

// Deep linking configuration
const linking = {
  prefixes: ["cartovida://", "https://cartovida.com"],
  config: {
    screens: {
      ResetPassword: "reset-password",
    },
  },
};

export default function App() {
  useEffect(() => {
    console.log("[App] CartoVida started");

    // Handle deep links for password reset
    const handleDeepLink = async (url: string) => {
      if (url.includes("reset-password") || url.includes("type=recovery")) {
        console.log("[App] Password reset deep link detected");
      }
    };

    // Check for initial URL
    Linking.getInitialURL().then((url) => {
      if (url) handleDeepLink(url);
    });

    // Listen for URL changes
    const subscription = Linking.addEventListener("url", ({ url }) => {
      handleDeepLink(url);
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <AuthProvider>
      <SubscriptionProvider>
        <ToastProvider>
          <View style={{ flex: 1 }}>
            <NavigationContainer linking={linking}>
              <StatusBar style="auto" />
              <RootNavigator />
            </NavigationContainer>
            <OfflineBanner />
          </View>
        </ToastProvider>
      </SubscriptionProvider>
    </AuthProvider>
  );
}
