# Android builds

Run the **Build Android APK** workflow from the repository's **Actions** tab using **Run workflow**, or push a commit to `main`. When it completes, open the run and download the `Jaanify-debug-apk` artifact.

For an optional signed release `.aab` and `.apk`, add these four GitHub Actions repository secrets:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

To use a custom API domain, set the GitHub repository variable `VITE_API_BASE_URL` to its base URL. Without it, the workflow uses the configured default API URL.

Keep `localhost` in Firebase Console → Authentication → Settings → Authorized domains.

## Native Android phone sign-in

The Android app uses Firebase's native phone verification. In the `jaanify-prod` Firebase project, enable the Phone provider, register the Android app ID `com.jaanify.app`, and add both SHA-1 and SHA-256 fingerprints for the Android signing certificate. For the local debug certificate, run `.\gradlew.bat signingReport` from the `android` directory and copy the debug fingerprints from the output.

Download that app's `google-services.json` from Firebase Console and place it at `android/app/google-services.json`, then run `npm run cap:sync` and rebuild. Native phone sign-in will not work until this Firebase Android configuration is present.

## Android status bar, permissions, and push alerts

The Android status bar stays visible with light-background icons, so the phone's clock, signal, and battery remain at the top. On the first app launch, Android asks for camera, microphone, and notification access. Internet and audio-settings permissions are granted automatically by Android. If a permission is denied, enable it from Android Settings → Apps → Jaanify → Permissions.

Push alerts for messages, calls, partner invitations, separation requests, and reminders use Firebase Cloud Messaging. Keep `android/app/google-services.json` configured, enable Firebase Cloud Messaging for `jaanify-prod`, and deploy the sender and token security rules:

```powershell
npx firebase-tools deploy --only functions,firestore:rules --project jaanify-prod
```

Cloud Functions deployment requires the Firebase project to use the Blaze billing plan. The app stores each signed-in device's FCM token in the owner's private `pushTokens` collection; do not add a service-account key to the app or repository.

For GitHub Actions APKs to register for FCM, add the base64-encoded contents of `google-services.json` as the repository variable `ANDROID_GOOGLE_SERVICES_JSON_BASE64`. The Firebase Android config is client configuration, not a service-account credential.

## Android App Links

The Android manifest verifies HTTPS links on `untitled-2856.ai.studio`, and Capacitor opens those links in the app. The matching statement is in `public/.well-known/assetlinks.json`; deploy that file so `https://untitled-2856.ai.studio/.well-known/assetlinks.json` returns it directly with HTTP 200. Its SHA-256 must match the Play App Signing certificate in Play Console.
