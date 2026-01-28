import "./global.css";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { AuthProvider } from "./src/context";
import { RootNavigator } from "./src/navigation";
import { configureGoogleSignIn } from "./src/services/auth";

// Configure Google Sign-In on app startup
configureGoogleSignIn();

export default function App() {
  useEffect(() => {
    console.log("[App] CartoVida started");
  }, []);

  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
