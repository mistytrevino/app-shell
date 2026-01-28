import { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ONBOARDING_COMPLETE_KEY = "@onboarding_complete";

/**
 * Onboarding slide data structure
 * Customize these for your app
 */
interface OnboardingSlide {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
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
];

interface OnboardingScreenProps {
  onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentSlide = SLIDES[currentIndex];
  const isLastSlide = currentIndex === SLIDES.length - 1;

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

        {/* Button */}
        <TouchableOpacity
          onPress={handleNext}
          className="bg-blue-500 rounded-xl py-4 items-center"
          activeOpacity={0.8}
        >
          <Text className="text-white text-lg font-semibold">
            {isLastSlide ? "Get Started" : "Next"}
          </Text>
        </TouchableOpacity>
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
