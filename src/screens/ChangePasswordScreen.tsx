import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useToast } from "../hooks";
import { supabase } from "../services/supabase";
import { Input, Button } from "../components";

export default function ChangePasswordScreen() {
  const navigation = useNavigation();
  const { showError, showSuccess } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [currentPasswordError, setCurrentPasswordError] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  const [saving, setSaving] = useState(false);

  const validateForm = (): boolean => {
    let isValid = true;

    // Reset errors
    setCurrentPasswordError("");
    setNewPasswordError("");
    setConfirmPasswordError("");

    // Validate current password
    if (!currentPassword) {
      setCurrentPasswordError("Current password is required");
      isValid = false;
    }

    // Validate new password
    if (!newPassword) {
      setNewPasswordError("New password is required");
      isValid = false;
    } else if (newPassword.length < 8) {
      setNewPasswordError("Password must be at least 8 characters");
      isValid = false;
    } else if (newPassword === currentPassword) {
      setNewPasswordError("New password must be different from current password");
      isValid = false;
    }

    // Validate confirm password
    if (!confirmPassword) {
      setConfirmPasswordError("Please confirm your new password");
      isValid = false;
    } else if (newPassword !== confirmPassword) {
      setConfirmPasswordError("Passwords do not match");
      isValid = false;
    }

    return isValid;
  };

  const handleChangePassword = async () => {
    if (!validateForm()) return;
    if (saving) return;

    setSaving(true);
    try {
      // First, verify the current password by re-authenticating
      const { data: { user } } = await supabase.auth.getUser();

      if (!user?.email) {
        showError("Unable to verify user. Please sign in again.");
        return;
      }

      // Try to sign in with current password to verify it
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      });

      if (signInError) {
        setCurrentPasswordError("Current password is incorrect");
        setSaving(false);
        return;
      }

      // Update to the new password
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        console.error("[ChangePassword] Update error:", updateError);
        showError(updateError.message || "Failed to change password");
        return;
      }

      showSuccess("Password changed successfully!");
      navigation.goBack();
    } catch (error) {
      console.error("[ChangePassword] Error:", error);
      showError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 px-6 pt-6 pb-8">
          {/* Instructions */}
          <Text className="text-gray-600 text-base mb-6">
            Enter your current password and choose a new password. Your new
            password must be at least 8 characters long.
          </Text>

          {/* Current Password */}
          <View className="mb-4">
            <Input
              label="Current Password"
              placeholder="Enter current password"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              error={currentPasswordError}
              secureTextEntry
              autoComplete="current-password"
              editable={!saving}
            />
          </View>

          {/* New Password */}
          <View className="mb-4">
            <Input
              label="New Password"
              placeholder="Enter new password"
              value={newPassword}
              onChangeText={setNewPassword}
              error={newPasswordError}
              secureTextEntry
              autoComplete="new-password"
              editable={!saving}
            />
          </View>

          {/* Confirm New Password */}
          <View className="mb-6">
            <Input
              label="Confirm New Password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              error={confirmPasswordError}
              secureTextEntry
              autoComplete="new-password"
              editable={!saving}
            />
          </View>

          {/* Password Requirements */}
          <View className="bg-gray-50 rounded-lg p-4 mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-2">
              Password requirements:
            </Text>
            <View className="flex-row items-center mb-1">
              <Text
                className={`text-sm ${
                  newPassword.length >= 8 ? "text-green-600" : "text-gray-500"
                }`}
              >
                {newPassword.length >= 8 ? "✓" : "○"} At least 8 characters
              </Text>
            </View>
            <View className="flex-row items-center mb-1">
              <Text
                className={`text-sm ${
                  newPassword && newPassword !== currentPassword
                    ? "text-green-600"
                    : "text-gray-500"
                }`}
              >
                {newPassword && newPassword !== currentPassword ? "✓" : "○"}{" "}
                Different from current password
              </Text>
            </View>
            <View className="flex-row items-center">
              <Text
                className={`text-sm ${
                  confirmPassword && newPassword === confirmPassword
                    ? "text-green-600"
                    : "text-gray-500"
                }`}
              >
                {confirmPassword && newPassword === confirmPassword ? "✓" : "○"}{" "}
                Passwords match
              </Text>
            </View>
          </View>

          {/* Change Password Button */}
          <Button
            title={saving ? "Changing Password..." : "Change Password"}
            onPress={handleChangePassword}
            loading={saving}
            disabled={saving}
          />

          {/* Cancel Button */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            disabled={saving}
            className="py-4 items-center mt-2"
          >
            <Text className="text-gray-500 text-base">Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
