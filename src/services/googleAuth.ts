import { Platform } from "react-native";

// Google Sign-In types
interface GoogleUser {
  idToken: string | null;
  user: {
    id: string;
    name: string | null;
    email: string;
    photo: string | null;
  };
}

interface SignInResponse {
  data: GoogleUser | null;
}

interface StatusCodes {
  SIGN_IN_CANCELLED: string;
  IN_PROGRESS: string;
  PLAY_SERVICES_NOT_AVAILABLE: string;
}

interface ConfigureParams {
  webClientId?: string;
  offlineAccess?: boolean;
}

// Web stub implementation
const webStub = {
  configure: (_options?: ConfigureParams) => {},
  hasPlayServices: async () => true,
  signIn: async (): Promise<SignInResponse> => {
    throw new Error("Google Sign-In is not available on web");
  },
  signOut: async () => {},
  getCurrentUser: async () => null,
  statusCodes: {
    SIGN_IN_CANCELLED: "SIGN_IN_CANCELLED",
    IN_PROGRESS: "IN_PROGRESS",
    PLAY_SERVICES_NOT_AVAILABLE: "PLAY_SERVICES_NOT_AVAILABLE",
  } as StatusCodes,
};

// Export either native module or web stub
let GoogleSignin: typeof webStub;
let statusCodes: StatusCodes;

if (Platform.OS === "web") {
  GoogleSignin = webStub;
  statusCodes = webStub.statusCodes;
} else {
  // Dynamic require for native platforms
  const nativeModule = require("@react-native-google-signin/google-signin");
  GoogleSignin = nativeModule.GoogleSignin;
  statusCodes = nativeModule.statusCodes;
}

export { GoogleSignin, statusCodes };
