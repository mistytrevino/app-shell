import { useEffect, useRef } from "react";
import { View, Text, Animated, TouchableOpacity } from "react-native";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastProps {
  /** Whether the toast is visible */
  visible: boolean;
  /** Message to display */
  message: string;
  /** Type of toast (affects styling) */
  type?: ToastType;
  /** Duration in ms before auto-hide (0 = no auto-hide) */
  duration?: number;
  /** Callback when toast is dismissed */
  onDismiss: () => void;
}

const TOAST_STYLES: Record<ToastType, { bg: string; text: string; icon: string }> = {
  success: { bg: "bg-green-500", text: "text-white", icon: "✓" },
  error: { bg: "bg-red-500", text: "text-white", icon: "✕" },
  warning: { bg: "bg-yellow-500", text: "text-white", icon: "!" },
  info: { bg: "bg-blue-500", text: "text-white", icon: "i" },
};

/**
 * Reusable toast notification component
 */
export default function Toast({
  visible,
  message,
  type = "info",
  duration = 4000,
  onDismiss,
}: ToastProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-20)).current;

  useEffect(() => {
    if (visible) {
      // Animate in
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      // Auto-hide after duration
      if (duration > 0) {
        const timer = setTimeout(() => {
          handleDismiss();
        }, duration);
        return () => clearTimeout(timer);
      }
    }
  }, [visible, duration]);

  const handleDismiss = () => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: -20,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onDismiss();
    });
  };

  if (!visible) return null;

  const styles = TOAST_STYLES[type];

  return (
    <Animated.View
      style={{
        opacity,
        transform: [{ translateY }],
        position: "absolute",
        top: 60,
        left: 16,
        right: 16,
        zIndex: 1000,
      }}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={handleDismiss}
        className={`${styles.bg} rounded-xl px-4 py-3 flex-row items-center shadow-lg`}
      >
        <View className="w-6 h-6 rounded-full bg-white/20 items-center justify-center mr-3">
          <Text className={styles.text}>{styles.icon}</Text>
        </View>
        <Text className={`${styles.text} flex-1 text-base`}>{message}</Text>
        <Text className={`${styles.text} opacity-60 ml-2`}>✕</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
