/**
 * App Branding Configuration
 *
 * Centralized place to customize app branding.
 * Update these values to quickly rebrand the app for different projects.
 */

export const APP_CONFIG = {
  // App Identity
  name: "CartoVida",
  tagline: "Map your life's journey",
  description: "Your personal journey companion. Map your life's moments and memories.",

  // Bundle IDs (update for each new app)
  ios: {
    bundleId: "com.yourcompany.cartovida",
  },
  android: {
    packageName: "com.yourcompany.cartovida",
  },

  // Deep Linking
  scheme: "cartovida",
  webDomain: "cartovida.com",

  // Version
  version: "1.0.0",
  buildNumber: "1",
} as const;

export const COLORS = {
  // Primary brand color - used throughout the app
  primary: "#3b82f6",      // Blue 500
  primaryDark: "#2563eb",  // Blue 600
  primaryLight: "#60a5fa", // Blue 400

  // Secondary accent color
  secondary: "#10b981",    // Emerald 500

  // Background colors
  background: "#ffffff",
  backgroundSecondary: "#f9fafb", // Gray 50

  // Text colors
  textPrimary: "#111827",   // Gray 900
  textSecondary: "#6b7280", // Gray 500
  textMuted: "#9ca3af",     // Gray 400

  // Status colors
  success: "#10b981", // Emerald 500
  warning: "#f59e0b", // Amber 500
  error: "#ef4444",   // Red 500
  info: "#3b82f6",    // Blue 500

  // Splash screen
  splashBackground: "#3b82f6",
} as const;

export const URLS = {
  // Legal (required for App Store)
  privacyPolicy: "https://example.com/privacy",
  termsOfService: "https://example.com/terms",

  // Support
  helpFaq: "https://example.com/help",
  supportEmail: "support@cartovida.com",

  // App Store
  appStoreUrl: "https://apps.apple.com/app/idXXXXXXXXXX",
  playStoreUrl: "https://play.google.com/store/apps/details?id=com.yourcompany.cartovida",

  // Social
  website: "https://cartovida.com",
  twitter: "https://twitter.com/cartovida",
  instagram: "https://instagram.com/cartovida",
} as const;

export const SUBSCRIPTION = {
  // Pricing (display only - actual prices set in App Store Connect / Google Play)
  trialDays: 7,
  monthly: {
    price: 11.99,
    displayPrice: "$11.99/month",
  },
  annual: {
    price: 99.99,
    displayPrice: "$99.99/year",
    savings: 43.89, // 12 * 11.99 - 99.99
  },
} as const;

export const FEATURES = {
  // Feature flags - enable/disable features
  enableDarkMode: false,      // Coming soon
  enableOfflineMode: true,
  enableCloudSync: true,
  enableSocialAuth: true,
  enableAppleAuth: true,
  enableGoogleAuth: true,
  enablePushNotifications: true,
} as const;

/**
 * Onboarding Slides
 * Customize for each app
 */
export const ONBOARDING_SLIDES = [
  {
    id: "1",
    emoji: "👋",
    title: `Welcome to ${APP_CONFIG.name}`,
    subtitle: APP_CONFIG.description,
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

/**
 * Paywall Features List
 * Customize for each app
 */
export const PAYWALL_FEATURES = [
  "Unlimited maps and locations",
  "Cloud sync across all devices",
  "Advanced customization options",
  "Priority customer support",
  "No ads, ever",
];
