import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  requestNotificationPermissions,
  storePushToken,
} from "../services/notifications";
import { useAuth } from "../hooks";

const ONBOARDING_COMPLETE_KEY = "@onboarding_complete";
const NOTIFICATIONS_ENABLED_KEY = "@notifications_enabled";

/**
 * Onboarding slide data structure
 * Customize these for your app
 */
interface OnboardingSlide {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  isNotificationSlide?: boolean;
}

/**
 * Default slides - customize these for your app
 */
const SLIDES: OnboardingSlide[] = [
  {
    id: "1",
    emoji: "👋",
    title: "Welcome to CartoVida",
    subtitle: "Your personal journey companion. Map your life's moments and memories in one beautiful place.",
  },
  {
    id: "2",
    emoji: "📍",
    title: "How It Works",
    subtitle: "Drop pins on places that matter. Add photos, notes, and memories. Watch your personal map come to life.",
  },
  {
    id: "3",
    emoji: "✨",
    title: "What You'll Get",
    subtitle: "Unlimited locations, cloud sync across devices, beautiful customization, and your memories preserved forever.",
  },
  {
    id: "4",
    emoji: "🔔",
    title: "Stay Updated",
    subtitle: "Enable notifications to get reminders, location memories, and important updates about your journey.",
    isNotificationSlide: true,
  },
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const { user } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const currentSlide = SLIDES[currentIndex];
  const isLastSlide = currentIndex === SLIDES.length - 1;
  const isNotificationSlide = currentSlide.isNotificationSlide;

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      completeOnboarding();
    }
  };

  const completeOnboarding = () => {
    AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, "true").catch((error) => {
      console.error("[Onboarding] Error saving completion:", error);
    });
    onComplete();
  };

  const handleSkip = () => {
    completeOnboarding();
  };

  const handleEnableNotifications = async () => {
    setNotificationLoading(true);
    try {
      const result = await requestNotificationPermissions();

      if (result.granted && result.token) {
        // Store the token in Supabase if we have a user
        if (user?.id) {
          await storePushToken(user.id, result.token);
        }
        // Save that notifications are enabled
        await AsyncStorage.setItem(NOTIFICATIONS_ENABLED_KEY, "true");
        console.log("[Onboarding] Notifications enabled");
      } else {
        console.log("[Onboarding] Notifications not enabled:", result.error);
      }
    } catch (error) {
      console.error("[Onboarding] Notification error:", error);
    } finally {
      setNotificationLoading(false);
      completeOnboarding();
    }
  };

  return (
    <View className="flex-1 bg-white">
      {/* Skip Button */}
      {!isLastSlide && (
        <TouchableOpacity
          onPress={handleSkip}
          className="absolute top-14 right-6 z-10"
        >
          <Text className="text-gray-400 text-base">Skip</Text>
        </TouchableOpacity>
      )}

      {/* Current Slide */}
      <View className="flex-1 justify-center items-center px-8">
        <View className="w-24 h-24 rounded-full bg-blue-50 items-center justify-center mb-8">
          <Text className="text-5xl">{currentSlide.emoji}</Text>
        </View>
        <Text className="text-2xl font-bold text-gray-900 text-center mb-4">
          {currentSlide.title}
        </Text>
        <Text className="text-base text-gray-600 text-center leading-6">
          {currentSlide.subtitle}
        </Text>
      </View>

      {/* Bottom Section */}
      <View className="px-6 pb-12">
        {/* Dots */}
        <View className="flex-row justify-center mb-8">
          {SLIDES.map((_, index) => (
            <View
              key={index}
              className={`w-2 h-2 rounded-full mx-1 ${
                index === currentIndex ? "bg-blue-500" : "bg-gray-300"
              }`}
            />
          ))}
        </View>

        {/* Buttons */}
        {isNotificationSlide ? (
          <View>
            <TouchableOpacity
              onPress={handleEnableNotifications}
              className={`bg-blue-500 rounded-xl py-4 items-center mb-3 ${notificationLoading ? "opacity-70" : ""}`}
              activeOpacity={0.8}
              disabled={notificationLoading}
            >
              {notificationLoading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text className="text-white text-lg font-semibold">
                  Enable Notifications
                </Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={completeOnboarding}
              className="py-3 items-center"
              activeOpacity={0.7}
              disabled={notificationLoading}
            >
              <Text className="text-gray-500 text-base">Maybe Later</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            onPress={handleNext}
            className="bg-blue-500 rounded-xl py-4 items-center"
            activeOpacity={0.8}
          >
            <Text className="text-white text-lg font-semibold">
              {isLastSlide ? "Get Started" : "Next"}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

/**
 * Helper function to check if onboarding is complete
 * Use this in your navigation logic
 */
export async function isOnboardingComplete(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY);
    return value === "true";
  } catch (error) {
    console.error("[Onboarding] Error checking completion:", error);
    return false;
  }
}

/**
 * Helper function to reset onboarding (for testing)
 */
export async function resetOnboarding(): Promise<void> {
  try {
    await AsyncStorage.removeItem(ONBOARDING_COMPLETE_KEY);
  } catch (error) {
    console.error("[Onboarding] Error resetting:", error);
  }
}
