# App Assets Guide

This document describes all the image assets needed for the app.

## Required Images

### 1. App Icon (`icon.png`)
- **Size**: 1024 x 1024 px
- **Format**: PNG (no transparency for iOS)
- **Used for**: App Store, home screen icon
- **Notes**:
  - No rounded corners (iOS adds them automatically)
  - Should work well at small sizes (60x60)
  - Avoid fine details that won't be visible at small sizes

### 2. Adaptive Icon - Android (`adaptive-icon.png`)
- **Size**: 1024 x 1024 px
- **Format**: PNG with transparency
- **Used for**: Android adaptive icon foreground
- **Notes**:
  - Only the center 66% is guaranteed to be visible (safe zone)
  - Background color is set in app.json (#3b82f6)
  - Design icon centered with padding for different mask shapes

### 3. Splash Screen (`splash.png`)
- **Size**: 1284 x 2778 px (or use a centered logo ~400x400)
- **Format**: PNG
- **Used for**: App loading screen
- **Notes**:
  - Background color is set in app.json (#3b82f6)
  - If using "contain" mode, just provide a centered logo
  - Logo should be white or light colored for the blue background

### 4. Notification Icon - Android (`notification-icon.png`)
- **Size**: 96 x 96 px
- **Format**: PNG with transparency
- **Used for**: Android notification bar icon
- **Notes**:
  - Should be a simple, single-color silhouette
  - White icon on transparent background
  - Will be tinted by Android

### 5. Favicon (`favicon.png`)
- **Size**: 48 x 48 px (or 32 x 32 px)
- **Format**: PNG
- **Used for**: Web browser tab icon
- **Notes**: Simple, recognizable at tiny sizes

---

## Quick Start: Creating Assets

### Option A: Use an Online Generator
1. Create a single 1024x1024 icon
2. Use a tool like:
   - [Icon Kitchen](https://icon.kitchen/) - Free, generates all sizes
   - [App Icon Generator](https://appicon.co/) - Simple drag & drop
   - [MakeAppIcon](https://makeappicon.com/) - Multiple platform support

### Option B: Use Figma/Sketch
1. Create a 1024x1024 artboard
2. Design your icon
3. Export at required sizes

### Option C: Use Expo's Icon Builder
```bash
# Install icon builder
npx create-expo-app --template with-icon
```

---

## Splash Screen Design Tips

For the blue (#3b82f6) background:
- Use white or light-colored logo
- Keep the logo simple and centered
- Recommended logo size: 200-400px width
- Add the app name below if desired

Example splash screen layout:
```
┌─────────────────────────┐
│                         │
│                         │
│         [LOGO]          │
│                         │
│        CartoVida        │
│                         │
│                         │
└─────────────────────────┘
```

---

## Color Reference

Primary Blue: #3b82f6 (used for splash background, icons)
White: #FFFFFF (used for splash logo/text)

---

## Replacing Assets for New Apps

1. Update these files:
   - `icon.png` - Main app icon
   - `adaptive-icon.png` - Android adaptive icon
   - `splash.png` - Splash screen
   - `notification-icon.png` - Android notification icon
   - `favicon.png` - Web favicon

2. Update `app.json`:
   - Change `name` and `slug`
   - Update `bundleIdentifier` and `package`
   - Update `scheme` for deep linking
   - Change `splash.backgroundColor` if using different color

3. Update `src/config/branding.ts`:
   - Update all app-specific values
   - Change colors to match new branding
   - Update URLs for legal pages and support
