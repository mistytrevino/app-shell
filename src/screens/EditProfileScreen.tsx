import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useNavigation } from "@react-navigation/native";
import { useAuth, useToast } from "../hooks";
import { supabase } from "../services/supabase";
import { Input, Button } from "../components";
import { COLORS } from "../config";

export default function EditProfileScreen() {
  const navigation = useNavigation();
  const { user, refreshProfile } = useAuth();
  const { showError, showSuccess } = useToast();

  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [localAvatarUri, setLocalAvatarUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Load current profile data
  useEffect(() => {
    if (user?.profile) {
      setFullName(user.profile.full_name || "");
      setAvatarUrl(user.profile.avatar_url || null);
    }
  }, [user?.profile]);

  const pickImage = async () => {
    try {
      // Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== "granted") {
        showError("Permission to access photos is required");
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setLocalAvatarUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error("[EditProfile] Image picker error:", error);
      showError("Failed to pick image");
    }
  };

  const uploadAvatar = async (uri: string): Promise<string | null> => {
    try {
      setUploadingImage(true);

      // Get file extension
      const ext = uri.split(".").pop()?.toLowerCase() || "jpg";
      const fileName = `${user?.id}-${Date.now()}.${ext}`;
      const filePath = `avatars/${fileName}`;

      // Read file as blob
      const response = await fetch(uri);
      const blob = await response.blob();

      // Convert blob to array buffer
      const arrayBuffer = await new Response(blob).arrayBuffer();

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, arrayBuffer, {
          contentType: `image/${ext}`,
          upsert: true,
        });

      if (uploadError) {
        console.error("[EditProfile] Upload error:", uploadError);
        throw uploadError;
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      return urlData.publicUrl;
    } catch (error) {
      console.error("[EditProfile] Avatar upload failed:", error);
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    if (!user?.id) return;
    if (saving) return;

    setSaving(true);
    try {
      let newAvatarUrl = avatarUrl;

      // Upload new avatar if selected
      if (localAvatarUri) {
        const uploadedUrl = await uploadAvatar(localAvatarUri);
        if (uploadedUrl) {
          newAvatarUrl = uploadedUrl;
        } else {
          showError("Failed to upload profile photo");
          setSaving(false);
          return;
        }
      }

      // Update profile in Supabase
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim() || null,
          avatar_url: newAvatarUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (error) {
        console.error("[EditProfile] Update error:", error);
        showError("Failed to save profile");
        return;
      }

      // Refresh the auth context with new profile data
      await refreshProfile();

      showSuccess("Profile updated successfully!");
      navigation.goBack();
    } catch (error) {
      console.error("[EditProfile] Save error:", error);
      showError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // Determine which avatar image to show
  const displayAvatar = localAvatarUri || avatarUrl;
  const userInitial =
    fullName?.charAt(0).toUpperCase() ||
    user?.email?.charAt(0).toUpperCase() ||
    "?";

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="flex-1 px-6 pt-8 pb-8">
          {/* Avatar Section */}
          <View className="items-center mb-8">
            <TouchableOpacity
              onPress={pickImage}
              disabled={saving}
              activeOpacity={0.7}
            >
              <View className="relative">
                {displayAvatar ? (
                  <Image
                    source={{ uri: displayAvatar }}
                    className="w-28 h-28 rounded-full"
                    style={{ backgroundColor: "#e5e7eb" }}
                  />
                ) : (
                  <View
                    className="w-28 h-28 rounded-full items-center justify-center"
                    style={{ backgroundColor: COLORS.primary }}
                  >
                    <Text className="text-4xl font-bold text-white">
                      {userInitial}
                    </Text>
                  </View>
                )}

                {/* Camera overlay */}
                <View className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-blue-500 items-center justify-center border-2 border-white">
                  {uploadingImage ? (
                    <ActivityIndicator size="small" color="#ffffff" />
                  ) : (
                    <Text className="text-white text-lg">📷</Text>
                  )}
                </View>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={pickImage}
              disabled={saving}
              className="mt-3"
            >
              <Text className="text-blue-500 text-base font-medium">
                Change Photo
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form Fields */}
          <View className="mb-6">
            <Input
              label="Display Name"
              placeholder="Enter your name"
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
              autoComplete="name"
              editable={!saving}
            />
          </View>

          {/* Email (read-only) */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-700 mb-1">Email</Text>
            <View className="bg-gray-100 rounded-lg px-4 py-3">
              <Text className="text-gray-500">{user?.email}</Text>
            </View>
            <Text className="text-xs text-gray-400 mt-1">
              Email cannot be changed
            </Text>
          </View>

          {/* Save Button */}
          <Button
            title={saving ? "Saving..." : "Save Changes"}
            onPress={handleSave}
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
