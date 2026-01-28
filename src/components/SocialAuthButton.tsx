import {
  TouchableOpacity,
  Text,
  View,
  ActivityIndicator,
  type TouchableOpacityProps,
} from "react-native";

type SocialProvider = "apple" | "google";

interface SocialAuthButtonProps extends TouchableOpacityProps {
  provider: SocialProvider;
  loading?: boolean;
}

const providerConfig: Record<
  SocialProvider,
  { label: string; icon: string; bgClass: string; textClass: string }
> = {
  apple: {
    label: "Continue with Apple",
    icon: "\uF179", // Apple logo Unicode
    bgClass: "bg-black",
    textClass: "text-white",
  },
  google: {
    label: "Continue with Google",
    icon: "G",
    bgClass: "bg-white border border-gray-300",
    textClass: "text-gray-800",
  },
};

export default function SocialAuthButton({
  provider,
  loading = false,
  disabled,
  className = "",
  ...props
}: SocialAuthButtonProps) {
  const config = providerConfig[provider];
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      className={`h-12 rounded-lg flex-row items-center justify-center ${config.bgClass} ${
        isDisabled ? "opacity-50" : ""
      } ${className}`}
      disabled={isDisabled}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator
          color={provider === "apple" ? "#ffffff" : "#1f2937"}
        />
      ) : (
        <View className="flex-row items-center">
          <Text
            className={`text-xl mr-3 ${config.textClass}`}
            style={provider === "apple" ? { fontFamily: "System" } : undefined}
          >
            {config.icon}
          </Text>
          <Text className={`text-base font-semibold ${config.textClass}`}>
            {config.label}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
