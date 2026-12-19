/**
 * Capacitor configuration for wrapping Jaanify into native Android (.aab) and iOS (.ipa) builds.
 *
 * Build steps on your computer with Android Studio installed:
 *   1. Set VITE_API_BASE_URL="https://<YOUR_LIVE_DEPLOYED_URL>" in your local .env
 *   2. npm install @capacitor/core @capacitor/cli @capacitor/android
 *   3. Optional native plugins:
 *        npm install @capacitor-firebase/authentication @capacitor/push-notifications @capacitor/haptics
 *   4. npm run build && npx cap add android && npx cap sync android
 *   5. Place Firebase google-services.json in android/app/google-services.json
 *   6. npx cap open android  -> Build -> Generate Signed App Bundle / APK (.aab)
 */
const config = {
  appId: "com.jaanify.app",
  appName: "Jaanify",
  webDir: "dist",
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
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ["phone", "google.com"],
    },
  },
};

export default config;
