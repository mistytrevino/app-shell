import { View, ActivityIndicator } from "react-native";
import { useAuth } from "../hooks";
import AuthNavigator from "./AuthNavigator";
import BottomTabNavigator from "./BottomTabNavigator";

export default function RootNavigator() {
  const { status } = useAuth();

  if (status === "loading") {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  if (status === "authenticated") {
    return <BottomTabNavigator />;
  }

  return <AuthNavigator />;
}
