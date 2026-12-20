# Android builds

Run the **Build Android APK** workflow from the repository's **Actions** tab using **Run workflow**, or push a commit to `main`. When it completes, open the run and download the `Jaanify-debug-apk` artifact.

For an optional signed release `.aab` and `.apk`, add these four GitHub Actions repository secrets:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

To use a custom API domain, set the GitHub repository variable `VITE_API_BASE_URL` to its base URL. Without it, the workflow uses the configured default API URL.

Keep `localhost` in Firebase Console → Authentication → Settings → Authorized domains.
