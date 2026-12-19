import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import {
  connectFirestoreEmulator,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo: Array<{
      providerId?: string | null;
      email?: string | null;
    }>;
  };
}

export interface FirebaseClientBundle {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
  projectId: string;
  isEmulator: boolean;
}

// Public Firebase Web SDK client configuration for Jaanify (jaanify-prod).
// All fields can be overridden via VITE_FIREBASE_* environment variables.
const JAANIFY_DEFAULTS = {
  apiKey: "AIzaSyA5e5h4P3QXcgbmgx5-7rEHTysER6MZ6lY",
  authDomain: "jaanify-prod.firebaseapp.com",
  projectId: "jaanify-prod",
  storageBucket: "jaanify-prod.firebasestorage.app",
  messagingSenderId: "1026197813342",
  appId: "1:1026197813342:web:e08e66a73f6fc567a7dccf",
  measurementId: "G-44675KCE05",
};

let cachedClient: FirebaseClientBundle | null = null;

function createFastFirestore(app: FirebaseApp, usePersistence: boolean): Firestore {
  if (usePersistence && typeof window !== "undefined") {
    try {
      return initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } catch {
      // Fallback when Firestore is already initialized or IndexedDB is unavailable
    }
  }
  return getFirestore(app);
}

export function getJaanifyFirebase(): FirebaseClientBundle {
  if (cachedClient) return cachedClient;

  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const emulatorHost = env.VITE_FIREBASE_EMULATOR_HOST?.trim() || "";
  const projectId =
    env.VITE_FIREBASE_PROJECT_ID?.trim() ||
    (emulatorHost ? "demo-jaanify-couple" : JAANIFY_DEFAULTS.projectId);

  if (emulatorHost && !projectId.startsWith("demo-")) {
    throw new Error("A demo-* project ID is required when connecting to the Firebase Emulator.");
  }

  const appName = "jaanify-web";
  const existing = getApps().find((item) => item.name === appName);
  const app =
    existing ??
    initializeApp(
      {
        apiKey: env.VITE_FIREBASE_API_KEY?.trim() || (emulatorHost ? "demo-key" : JAANIFY_DEFAULTS.apiKey),
        authDomain: env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || JAANIFY_DEFAULTS.authDomain,
        projectId,
        storageBucket:
          env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ||
          (emulatorHost ? `${projectId}.appspot.com` : JAANIFY_DEFAULTS.storageBucket),
        messagingSenderId:
          env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || JAANIFY_DEFAULTS.messagingSenderId,
        appId: env.VITE_FIREBASE_APP_ID?.trim() || JAANIFY_DEFAULTS.appId,
        measurementId: env.VITE_FIREBASE_MEASUREMENT_ID?.trim() || JAANIFY_DEFAULTS.measurementId,
      },
      appName
    );

  const auth = getAuth(app);
  const db = createFastFirestore(app, !emulatorHost);

  if (emulatorHost && !existing) {
    connectAuthEmulator(auth, `http://${emulatorHost}:9099`, { disableWarnings: true });
    connectFirestoreEmulator(db, emulatorHost, 8080);
  }

  cachedClient = { app, auth, db, projectId, isEmulator: Boolean(emulatorHost) };
  return cachedClient;
}

export function formatFirestoreErrorMessage(
  error: unknown,
  operationType: OperationType,
  path: string | null
): string {
  const rawMessage = error instanceof Error ? error.message : String(error ?? "");
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code ?? "")
      : "";
  const isPermissionDenied =
    code === "permission-denied" ||
    /missing or insufficient permissions|permission[-_\s]?denied/i.test(rawMessage);

  if (isPermissionDenied) {
    const collectionName = (path ?? "").split("/").filter(Boolean)[0] || "Firestore";
    if (collectionName === "calls") {
      return "Calling is blocked by your Firebase Firestore rules for 'calls'. Open Firebase Console (jaanify-prod) → Firestore Database → Rules and publish the updated firestore.rules.";
    }
    return `Firestore permission denied for '${collectionName}' (${operationType}). Publish the latest firestore.rules in your Firebase Console (jaanify-prod) → Firestore Database → Rules.`;
  }

  return rawMessage || "Could not complete the request. Please check your connection and try again.";
}

export function handleFirestoreError(
  auth: Auth | null,
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const user = auth?.currentUser;
  const friendlyMessage = formatFirestoreErrorMessage(error, operationType, path);
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: user?.uid ?? null,
      email: user?.email ?? null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      tenantId: user?.tenantId ?? null,
      providerInfo:
        user?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
  };
  console.warn("Firestore operation blocked:", errInfo.operationType, errInfo.path, errInfo.error);
  throw new Error(friendlyMessage);
}

