import { Capacitor, registerPlugin } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";
import { Animation, StatusBar, Style } from "@capacitor/status-bar";
import { onAuthStateChanged } from "firebase/auth";
import {
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  type DocumentReference,
} from "firebase/firestore";
import { getJaanifyFirebase } from "../couple/firebase";

interface LaunchPermissionsPlugin {
  requestAll(): Promise<{
    camera: string;
    microphone: string;
    notifications: string;
  }>;
  checkAll(): Promise<{
    camera: string;
    microphone: string;
    notifications: string;
  }>;
}

const LaunchPermissions = registerPlugin<LaunchPermissionsPlugin>("LaunchPermissions");
const PERMISSIONS_REQUESTED_KEY = "jaanify.android.launch-permissions-requested";
const NOTIFICATION_PERMISSION_KEY = "jaanify.android.notification-permission";
let initialization: Promise<void> | null = null;
let activeTokenRef: DocumentReference | null = null;
let activeTokenUid: string | null = null;
let currentToken: string | null = null;

async function tokenDocumentId(token: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function syncPushToken(): Promise<void> {
  const { auth, db } = getJaanifyFirebase();
  const uid = auth.currentUser?.uid ?? null;
  const nextRef =
    uid && currentToken
      ? doc(db, "pushTokens", uid, "devices", await tokenDocumentId(currentToken))
      : null;

  if (activeTokenRef && activeTokenRef.path !== nextRef?.path) {
    await deleteDoc(activeTokenRef).catch((error: unknown) => {
      console.error("Could not remove the previous Jaanify push token.", error);
    });
    activeTokenRef = null;
    activeTokenUid = null;
  }

  if (!uid || !currentToken || !nextRef) return;
  await setDoc(
    nextRef,
    {
      token: currentToken,
      platform: "android",
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  activeTokenRef = nextRef;
  activeTokenUid = uid;
}

async function startNativeNotifications(): Promise<void> {
  if (Capacitor.getPlatform() !== "android") return;

  try {
    await StatusBar.show({ animation: Animation.None });
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setBackgroundColor({ color: "#FFF5FA" });
    await StatusBar.setStyle({ style: Style.Light });
  } catch (error) {
    console.error("Could not configure the Android status bar.", error);
  }

  const permissionsWereRequested = localStorage.getItem(PERMISSIONS_REQUESTED_KEY) === "true";
  if (!permissionsWereRequested) {
    localStorage.setItem(PERMISSIONS_REQUESTED_KEY, "true");
  }
  const permissions = permissionsWereRequested
    ? await LaunchPermissions.checkAll()
    : await LaunchPermissions.requestAll();
  localStorage.setItem(NOTIFICATION_PERMISSION_KEY, permissions.notifications);
  if (permissions.camera !== "granted" || permissions.microphone !== "granted") {
    console.info("Camera or microphone permission was not granted.");
  }
  if (permissions.notifications !== "granted") {
    console.info("Notification permission was not granted; push notifications are disabled.");
    return;
  }

  const { auth } = getJaanifyFirebase();
  await PushNotifications.createChannel({
    id: "jaanify_alerts",
    name: "Jaanify alerts",
    description: "Messages, calls, and partner alerts",
    importance: 5,
    sound: "default",
    vibration: true,
    lights: true,
    lightColor: "#E30076",
  });

  await PushNotifications.addListener("registration", ({ value }) => {
    currentToken = value;
    void syncPushToken().catch((error: unknown) => {
      console.error("Could not save this device's Jaanify push token.", error);
    });
  });
  await PushNotifications.addListener("registrationError", (error) => {
    console.error("Could not register this device for Jaanify push notifications.", error);
  });
  await PushNotifications.addListener("pushNotificationActionPerformed", ({ notification }) => {
    window.dispatchEvent(
      new CustomEvent("jaanify-push-action", {
        detail: notification.data ?? {},
      })
    );
  });

  onAuthStateChanged(auth, () => {
    void syncPushToken().catch((error: unknown) => {
      console.error("Could not sync this account's Jaanify push token.", error);
    });
  });
  await PushNotifications.register();
}

export function initializeNativeNotifications(): Promise<void> {
  if (!initialization) {
    initialization = startNativeNotifications();
  }
  return initialization;
}

export async function clearNativePushToken(uid: string): Promise<void> {
  if (!currentToken) return;
  const { db } = getJaanifyFirebase();
  const tokenRef = doc(db, "pushTokens", uid, "devices", await tokenDocumentId(currentToken));
  if (!activeTokenRef || activeTokenUid !== uid) {
    await deleteDoc(tokenRef);
    return;
  }
  await deleteDoc(activeTokenRef);
  activeTokenRef = null;
  activeTokenUid = null;
}
