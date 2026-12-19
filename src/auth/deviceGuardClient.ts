import { resolveApiUrl } from "../config/apiBase";

const STORAGE_KEY = "jaanify_device_install_id_v1";
const COOKIE_NAME = "jaanify_dev_id";
const IDB_NAME = "jaanify_device_guard";
const IDB_STORE = "meta";
const IDB_KEY = "install_id";

const INSTALL_ID_REGEX = /^[a-f0-9]{64}$/;

let memoryInstallId: string | null = null;
let cachedHashPromise: Promise<string> | null = null;

function generateInstallId(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function readLocalStorageId(): string | null {
  try {
    const val = window.localStorage.getItem(STORAGE_KEY)?.trim().toLowerCase() ?? "";
    return INSTALL_ID_REGEX.test(val) ? val : null;
  } catch {
    return null;
  }
}

function writeLocalStorageId(id: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

function readCookieId(): string | null {
  try {
    const match = document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${COOKIE_NAME}=`));
    if (!match) return null;
    const val = decodeURIComponent(match.slice(COOKIE_NAME.length + 1))
      .trim()
      .toLowerCase();
    return INSTALL_ID_REGEX.test(val) ? val : null;
  } catch {
    return null;
  }
}

function writeCookieId(id: string): void {
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    const maxAge = 60 * 60 * 24 * 365 * 2; // 2 years
    document.cookie = `${COOKIE_NAME}=${encodeURIComponent(id)}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secure}`;
  } catch {
    // Ignore cookie write errors
  }
}

function openGuardDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === "undefined") return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readIndexedDbId(): Promise<string | null> {
  const db = await openGuardDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readonly");
      const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
      req.onsuccess = () => {
        const raw = typeof req.result === "string" ? req.result.trim().toLowerCase() : "";
        resolve(INSTALL_ID_REGEX.test(raw) ? raw : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    } finally {
      db.close();
    }
  });
}

async function writeIndexedDbId(id: string): Promise<void> {
  const db = await openGuardDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(id, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    } finally {
      db.close();
    }
  });
}

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Computes a privacy-safe SHA-256 hash of a persistent, random device install ID
 * mirrored across localStorage, IndexedDB, and a first-party cookie.
 *
 * (Browsers, Android 10+, iOS, and Google Play apps block reading hardware MAC
 * addresses for privacy; this gives strong, Play-Store-compliant 1-account-per-device
 * enforcement without storing raw hardware identifiers.)
 */
export async function getDeviceBindingHash(): Promise<string> {
  if (cachedHashPromise) return cachedHashPromise;
  cachedHashPromise = (async () => {
    let installId =
      memoryInstallId || readLocalStorageId() || readCookieId() || (await readIndexedDbId());

    if (!installId) {
      installId = generateInstallId();
    }

    // Mirror back to all three stores so clearing a single store keeps the binding intact
    memoryInstallId = installId;
    writeLocalStorageId(installId);
    writeCookieId(installId);
    await writeIndexedDbId(installId);

    return sha256Hex(`jaanify-device-v1:${installId}`);
  })();
  return cachedHashPromise;
}

export async function checkDeviceHasAccount(): Promise<{ bound: boolean }> {
  try {
    const deviceHash = await getDeviceBindingHash();
    const resp = await fetch(
      resolveApiUrl(`/api/auth/device-binding/status?deviceHash=${encodeURIComponent(deviceHash)}`)
    );
    if (!resp.ok) return { bound: false };
    const data = (await resp.json()) as { bound?: boolean };
    return { bound: Boolean(data.bound) };
  } catch {
    return { bound: false };
  }
}

export async function claimDeviceForAccount(idToken: string): Promise<{
  ok: boolean;
  blocked: boolean;
  error?: string;
}> {
  try {
    const deviceHash = await getDeviceBindingHash();
    const resp = await fetch(resolveApiUrl("/api/auth/device-binding/claim"), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${idToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ deviceHash }),
    });
    if (resp.ok) {
      return { ok: true, blocked: false };
    }
    const data = (await resp.json().catch(() => ({}))) as { error?: string };
    if (resp.status === 409) {
      return {
        ok: false,
        blocked: true,
        error:
          data.error ||
          "Only 1 Jaanify account is allowed per device. Please sign in with your existing account.",
      };
    }
    return { ok: true, blocked: false };
  } catch {
    // Do not lock out existing users if a temporary network blip occurs
    return { ok: true, blocked: false };
  }
}

export async function releaseDeviceForAccount(idToken: string): Promise<void> {
  try {
    const deviceHash = await getDeviceBindingHash();
    await fetch(resolveApiUrl("/api/auth/device-binding"), {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${idToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ deviceHash }),
    });
  } catch {
    // Best-effort cleanup during account deletion
  }
}
