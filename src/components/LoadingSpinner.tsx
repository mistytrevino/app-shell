import { View, ActivityIndicator, Text } from "react-native";

interface LoadingSpinnerProps {
  /** Optional message to display below spinner */
  message?: string;
  /** Size of the spinner */
  size?: "small" | "large";
  /** Whether to show full screen overlay */
  fullScreen?: boolean;
  /** Color of the spinner */
  color?: string;
}

/**
 * Reusable loading spinner component
 */
export default function LoadingSpinner({
  message,
  size = "large",
  fullScreen = false,
  color = "#3b82f6",
}: LoadingSpinnerProps) {
  if (fullScreen) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size={size} color={color} />
        {message && (
          <Text className="text-gray-600 text-base mt-4">{message}</Text>
        )}
      </View>
    );
  }

  return (
    <View className="items-center justify-center py-8">
      <ActivityIndicator size={size} color={color} />
      {message && (
        <Text className="text-gray-600 text-sm mt-2">{message}</Text>
      )}
    </View>
  );
}
