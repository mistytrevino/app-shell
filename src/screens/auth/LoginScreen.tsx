import { useState, useEffect } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Button, Input, SocialAuthButton } from "../../components";
import { useAuth, useToast, useBiometrics } from "../../hooks";
import type { AuthStackParamList } from "../../navigation/AuthNavigator";

type LoginScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  "Login"
>;

export default function LoginScreen() {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const { signInWithEmail, signInWithApple, signInWithGoogle } = useAuth();
  const { showError } = useToast();
  const { status: biometricStatus, loginWithBiometrics } = useBiometrics();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [biometricLoading, setBiometricLoading] = useState(false);

  // Attempt biometric login on mount if enabled
  useEffect(() => {
    if (biometricStatus.isEnabled && !biometricLoading) {
      handleBiometricLogin();
    }
  }, [biometricStatus.isEnabled]);

  const handleBiometricLogin = async () => {
    if (biometricLoading) return;
    setBiometricLoading(true);
    try {
      const result = await loginWithBiometrics();
      if (!result.success && result.error && result.error !== "cancelled") {
        showError(result.error);
      }
    } catch (error) {
      console.error("[LoginScreen] Biometric login error:", error);
    } finally {
      setBiometricLoading(false);
    }
  };

  const validateForm = (): boolean => {
    let isValid = true;
    setEmailError("");
    setPasswordError("");

    if (!email.trim()) {
      setEmailError("Email is required");
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Please enter a valid email");
      isValid = false;
    }

    if (!password) {
      setPasswordError("Password is required");
      isValid = false;
    }

    return isValid;
  };

  const handleEmailSignIn = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const result = await signInWithEmail(email.trim(), password);
      if (!result.success && result.error) {
        showError(result.error);
      }
    } catch (error) {
      console.error("[LoginScreen] Sign in error:", error);
      showError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    setAppleLoading(true);
    try {
      const result = await signInWithApple();
      if (!result.success && result.error && result.error !== "Sign in cancelled") {
        showError(result.error);
      }
    } catch (error) {
      console.error("[LoginScreen] Apple sign in error:", error);
      showError("An unexpected error occurred. Please try again.");
    } finally {
      setAppleLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      const result = await signInWithGoogle();
      if (!result.success && result.error && result.error !== "Sign in cancelled") {
        showError(result.error);
      }
    } catch (error) {
      console.error("[LoginScreen] Google sign in error:", error);
      showError("An unexpected error occurred. Please try again.");
    } finally {
      setGoogleLoading(false);
    }
  };

  const isAnyLoading = loading || appleLoading || googleLoading || biometricLoading;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 px-6 pt-12 pb-8">
          <View className="mb-8">
            <Text className="text-3xl font-bold text-gray-900">Welcome back</Text>
            <Text className="text-base text-gray-600 mt-2">
              Sign in to continue to CartoVida
            </Text>
          </View>

          {Platform.OS !== "web" && (
            <>
              <View className="mb-6">
                {Platform.OS === "ios" && (
                  <SocialAuthButton
                    provider="apple"
                    onPress={handleAppleSignIn}
                    loading={appleLoading}
                    disabled={isAnyLoading}
                    className="mb-3"
                  />
                )}
                <SocialAuthButton
                  provider="google"
                  onPress={handleGoogleSignIn}
                  loading={googleLoading}
                  disabled={isAnyLoading}
                />
              </View>

              <View className="flex-row items-center mb-6">
                <View className="flex-1 h-px bg-gray-300" />
                <Text className="mx-4 text-gray-500">or</Text>
                <View className="flex-1 h-px bg-gray-300" />
              </View>
            </>
          )}

          <View className="mb-4">
            <Input
              label="Email"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              error={emailError}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              editable={!isAnyLoading}
            />
          </View>

          <View className="mb-2">
            <Input
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              error={passwordError}
              secureTextEntry
              autoComplete="password"
              editable={!isAnyLoading}
            />
          </View>

          <TouchableOpacity
            onPress={() => navigation.navigate("ForgotPassword")}
            disabled={isAnyLoading}
            className="mb-6"
          >
            <Text className="text-blue-500 text-sm text-right">
              Forgot Password?
            </Text>
          </TouchableOpacity>

          <Button
            title="Sign In"
            onPress={handleEmailSignIn}
            loading={loading}
            disabled={isAnyLoading}
            className="mb-4"
          />

          {/* Biometric Login Button */}
          {biometricStatus.isEnabled && (
            <TouchableOpacity
              onPress={handleBiometricLogin}
              disabled={isAnyLoading}
              className={`flex-row items-center justify-center py-3 mb-4 ${
                isAnyLoading ? "opacity-50" : ""
              }`}
              activeOpacity={0.7}
            >
              {biometricLoading ? (
                <ActivityIndicator size="small" color="#3b82f6" />
              ) : (
                <>
                  <Text className="text-2xl mr-2">
                    {biometricStatus.biometricType === "facial" ? "👤" : "👆"}
                  </Text>
                  <Text className="text-blue-500 font-medium">
                    Sign in with {biometricStatus.biometricName}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}

          <View className="flex-row justify-center mt-4">
            <Text className="text-gray-600">Don't have an account? </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate("SignUp")}
              disabled={isAnyLoading}
            >
              <Text className="text-blue-500 font-semibold">Create Account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
