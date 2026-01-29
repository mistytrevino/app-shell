import { useEffect, useState, useRef } from "react";
import { View, Text, Animated, Platform } from "react-native";
import NetInfo from "@react-native-community/netinfo";

/**
 * Banner that appears when device has no internet connection
 * Automatically hides when connection returns
 */
export default function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const translateY = useRef(new Animated.Value(-50)).current;

  useEffect(() => {
    // Subscribe to network state changes
    const unsubscribe = NetInfo.addEventListener((state) => {
      const offline = !(state.isConnected && state.isInternetReachable);
      setIsOffline(offline);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (isOffline) {
      setShowBanner(true);
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else if (showBanner) {
      Animated.timing(translateY, {
        toValue: -50,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setShowBanner(false);
      });
    }
  }, [isOffline]);

  if (!showBanner) return null;

  return (
    <Animated.View
      style={{
        transform: [{ translateY }],
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 999,
      }}
    >
      <View
        className="bg-gray-800 px-4 py-2 items-center"
        style={{ paddingTop: Platform.OS === "ios" ? 50 : 30 }}
      >
        <View className="flex-row items-center">
          <Text className="text-white mr-2">📡</Text>
          <Text className="text-white text-sm font-medium">
            No internet connection
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}
