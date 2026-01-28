import { useState } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Button, Input } from "../../components";
import { supabase } from "../../services/supabase";
import type { AuthStackParamList } from "../../navigation/AuthNavigator";

type ForgotPasswordNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  "ForgotPassword"
>;

export default function ForgotPasswordScreen() {
  const navigation = useNavigation<ForgotPasswordNavigationProp>();

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const validateEmail = (): boolean => {
    setEmailError("");

    if (!email.trim()) {
      setEmailError("Email is required");
      return false;
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      setEmailError("Please enter a valid email");
      return false;
    }

    return true;
  };

  const handleResetPassword = async () => {
    if (!validateEmail()) return;

    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: "cartovida://reset-password",
      });

      if (error) {
        setEmailError(error.message);
      } else {
        setSent(true);
      }
    } catch (error) {
      console.error("[ForgotPassword] Error:", error);
      setEmailError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <View className="flex-1 bg-white px-6 pt-12">
        <View className="flex-1 justify-center items-center">
          <View className="w-20 h-20 rounded-full bg-green-100 items-center justify-center mb-6">
            <Text className="text-4xl">✓</Text>
          </View>
          <Text className="text-2xl font-bold text-gray-900 text-center mb-3">
            Check Your Email
          </Text>
          <Text className="text-base text-gray-600 text-center mb-8 px-4">
            We've sent a password reset link to{"\n"}
            <Text className="font-semibold">{email}</Text>
          </Text>
          <Text className="text-sm text-gray-500 text-center mb-8 px-4">
            Click the link in the email to reset your password. If you don't see it, check your spam folder.
          </Text>
          <Button
            title="Back to Sign In"
            variant="outline"
            onPress={() => navigation.navigate("Login")}
            className="w-full"
          />
        </View>
      </View>
    );
  }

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
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="mb-6"
          >
            <Text className="text-blue-500 text-base">← Back</Text>
          </TouchableOpacity>

          <View className="mb-8">
            <Text className="text-3xl font-bold text-gray-900">
              Forgot Password?
            </Text>
            <Text className="text-base text-gray-600 mt-2">
              Enter your email and we'll send you a link to reset your password.
            </Text>
          </View>

          <View className="mb-6">
            <Input
              label="Email"
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              error={emailError}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              editable={!loading}
            />
          </View>

          <Button
            title="Send Reset Link"
            onPress={handleResetPassword}
            loading={loading}
            disabled={loading}
            className="mb-4"
          />

          <View className="flex-row justify-center mt-4">
            <Text className="text-gray-600">Remember your password? </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate("Login")}
              disabled={loading}
            >
              <Text className="text-blue-500 font-semibold">Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
