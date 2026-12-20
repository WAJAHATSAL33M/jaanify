import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Capacitor configuration for wrapping Jaanify into a native Android (.apk / .aab)
 * and iOS (.ipa) shell with zero browser URL bar.
 *
 * Build steps in Android Studio:
 *   1. Set VITE_API_BASE_URL="https://<YOUR_LIVE_DEPLOYED_URL>" in your local .env
 *   2. npm run cap:sync
 *   3. Optional: place Firebase google-services.json in android/app/google-services.json
 *   4. npm run cap:android  -> Build -> Generate Signed App Bundle / APK
 */
const config: CapacitorConfig = {
  appId: "com.jaanify.app",
  appName: "Jaanify",
  webDir: "dist",
  backgroundColor: "#FFF5FA",
  server: {
    androidScheme: "https",
    iosScheme: "capacitor",
  },
  ios: {
    contentInset: "automatic",
  },
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
    StatusBar: {
      overlaysWebView: false,
      backgroundColor: "#FFF5FA",
      style: "LIGHT",
    },
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ["phone", "google.com"],
    },
  },
};

export default config;
