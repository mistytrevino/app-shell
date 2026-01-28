import { useState } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Button, Input } from "../../components";
import { supabase } from "../../services/supabase";
import type { AuthStackParamList } from "../../navigation/AuthNavigator";

type ResetPasswordNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  "ResetPassword"
>;

export default function ResetPasswordScreen() {
  const navigation = useNavigation<ResetPasswordNavigationProp>();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validateForm = (): boolean => {
    let isValid = true;
    setPasswordError("");
    setConfirmError("");

    if (!password) {
      setPasswordError("Password is required");
      isValid = false;
    } else if (password.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      isValid = false;
    }

    if (!confirmPassword) {
      setConfirmError("Please confirm your password");
      isValid = false;
    } else if (password !== confirmPassword) {
      setConfirmError("Passwords do not match");
      isValid = false;
    }

    return isValid;
  };

  const handleResetPassword = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) {
        setPasswordError(error.message);
      } else {
        setSuccess(true);
        // Sign out so user can sign in with new password
        await supabase.auth.signOut();
      }
    } catch (error) {
      console.error("[ResetPassword] Error:", error);
      setPasswordError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <View className="flex-1 bg-white px-6 pt-12">
        <View className="flex-1 justify-center items-center">
          <View className="w-20 h-20 rounded-full bg-green-100 items-center justify-center mb-6">
            <Text className="text-4xl">✓</Text>
          </View>
          <Text className="text-2xl font-bold text-gray-900 text-center mb-3">
            Password Reset!
          </Text>
          <Text className="text-base text-gray-600 text-center mb-8 px-4">
            Your password has been successfully reset. You can now sign in with your new password.
          </Text>
          <Button
            title="Sign In"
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
          <View className="mb-8">
            <Text className="text-3xl font-bold text-gray-900">
              Create New Password
            </Text>
            <Text className="text-base text-gray-600 mt-2">
              Enter your new password below.
            </Text>
          </View>

          <View className="mb-4">
            <Input
              label="New Password"
              placeholder="Enter new password"
              value={password}
              onChangeText={setPassword}
              error={passwordError}
              secureTextEntry
              autoComplete="new-password"
              editable={!loading}
            />
          </View>

          <View className="mb-6">
            <Input
              label="Confirm Password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              error={confirmError}
              secureTextEntry
              autoComplete="new-password"
              editable={!loading}
            />
          </View>

          <Button
            title="Reset Password"
            onPress={handleResetPassword}
            loading={loading}
            disabled={loading}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
