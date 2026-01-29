import { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Animated,
} from "react-native";
import {
  shouldShowRatingPrompt,
  markRatingPrompted,
  requestReview,
} from "../services/rating";
import { APP_CONFIG } from "../config";

interface RateAppDialogProps {
  /**
   * Delay in milliseconds before checking if dialog should show
   * Default: 3000ms (3 seconds after component mounts)
   */
  delay?: number;
}

export default function RateAppDialog({ delay = 3000 }: RateAppDialogProps) {
  const [visible, setVisible] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    const timer = setTimeout(async () => {
      const shouldShow = await shouldShowRatingPrompt();
      if (shouldShow) {
        setVisible(true);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  const handleYes = async () => {
    // Mark as prompted so we don't show again
    await markRatingPrompted();

    // Hide our dialog
    hideDialog();

    // Show the native App Store review dialog
    await requestReview();
  };

  const handleNo = async () => {
    // Mark as prompted so we don't show again
    await markRatingPrompted();
    hideDialog();
  };

  const handleMaybeLater = () => {
    // Don't mark as prompted - we'll ask again next time
    hideDialog();
  };

  const hideDialog = () => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setVisible(false);
    });
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleMaybeLater}
    >
      <View className="flex-1 justify-center items-center bg-black/50">
        <Animated.View
          style={{ opacity: fadeAnim }}
          className="bg-white rounded-2xl mx-6 p-6 w-full max-w-sm shadow-xl"
        >
          {/* Emoji */}
          <View className="items-center mb-4">
            <Text className="text-5xl">😊</Text>
          </View>

          {/* Title */}
          <Text className="text-xl font-bold text-gray-900 text-center mb-2">
            Enjoying {APP_CONFIG.name}?
          </Text>

          {/* Subtitle */}
          <Text className="text-base text-gray-600 text-center mb-6">
            Your feedback helps us improve and helps others discover the app!
          </Text>

          {/* Buttons */}
          <View>
            {/* Yes, Rate Now */}
            <TouchableOpacity
              onPress={handleYes}
              className="bg-blue-500 rounded-xl py-3.5 mb-3"
              activeOpacity={0.8}
            >
              <Text className="text-white text-base font-semibold text-center">
                Yes, Rate Now!
              </Text>
            </TouchableOpacity>

            {/* Maybe Later */}
            <TouchableOpacity
              onPress={handleMaybeLater}
              className="py-3"
              activeOpacity={0.7}
            >
              <Text className="text-gray-500 text-base text-center">
                Maybe Later
              </Text>
            </TouchableOpacity>

            {/* No Thanks */}
            <TouchableOpacity
              onPress={handleNo}
              className="py-2"
              activeOpacity={0.7}
            >
              <Text className="text-gray-400 text-sm text-center">
                No, Thanks
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
