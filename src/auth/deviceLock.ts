import { createHash } from "node:crypto";
import { getGoogleAccessToken } from "../billing/playBilling.ts";

export interface DeviceBindingRecord {
  deviceHash: string;
  uid: string;
  createdAt: string;
  lastSeenAt: string;
}

export type ClaimDeviceResult =
  | {
      ok: true;
      status: 200;
      alreadyBoundToUser: boolean;
      exemptAdmin: boolean;
      record: DeviceBindingRecord | null;
    }
  | {
      ok: false;
      status: 400 | 409;
      error: string;
    };

export const DEVICE_HASH_REGEX = /^[a-f0-9]{64}$/;
export const ONE_ACCOUNT_PER_DEVICE_MESSAGE =
  "Only 1 Jaanify account is allowed per device. Please sign in with the account originally created on this phone.";

export function normalizeDeviceHash(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().toLowerCase();
  return DEVICE_HASH_REGEX.test(trimmed) ? trimmed : null;
}

export function deriveServerScopedDeviceKey(deviceHash: string, pepper = ""): string {
  const cleanHash = deviceHash.trim().toLowerCase();
  const cleanPepper = pepper.trim();
  if (!cleanPepper) return cleanHash;
  return createHash("sha256").update(`${cleanPepper}:${cleanHash}`).digest("hex");
}

function isValidUid(uid: unknown): uid is string {
  return typeof uid === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(uid.trim());
}

/**
 * Enforces a strict one-account-per-device binding using SHA-256 hashed
 * install/device identifiers (no raw MAC address or hardware serial stored).
 *
 * - Existing account signing back in on the same device: ALLOWED
 * - A different UID attempting to claim a bound device: BLOCKED (409)
 * - Verified admin allowlist accounts: EXEMPT from blocking (for owner testing)
 * - Account deletion: releases the UID's device bindings so the user is not locked out
 */
export class DeviceBindingStore {
  private readonly byDevice = new Map<string, DeviceBindingRecord>();
  private readonly byUid = new Map<string, Set<string>>();

  status(deviceHash: string): { bound: boolean } {
    const clean = normalizeDeviceHash(deviceHash);
    if (!clean) return { bound: false };
    return { bound: this.byDevice.has(clean) };
  }

  get(deviceHash: string): DeviceBindingRecord | null {
    const clean = normalizeDeviceHash(deviceHash);
    if (!clean) return null;
    return this.byDevice.get(clean) ?? null;
  }

  hydrate(record: DeviceBindingRecord): void {
    const clean = normalizeDeviceHash(record.deviceHash);
    if (!clean || !isValidUid(record.uid)) return;
    const normalized: DeviceBindingRecord = {
      deviceHash: clean,
      uid: record.uid.trim(),
      createdAt: record.createdAt || new Date().toISOString(),
      lastSeenAt: record.lastSeenAt || new Date().toISOString(),
    };
    this.byDevice.set(clean, normalized);
    let set = this.byUid.get(normalized.uid);
    if (!set) {
      set = new Set();
      this.byUid.set(normalized.uid, set);
    }
    set.add(clean);
  }

  claim(params: {
    deviceHash: unknown;
    uid: string;
    exemptAdmin?: boolean;
    now?: Date;
  }): ClaimDeviceResult {
    const cleanHash = normalizeDeviceHash(params.deviceHash);
    if (!cleanHash) {
      return {
        ok: false,
        status: 400,
        error: "Missing or invalid device verification token. Refresh the page and try again.",
      };
    }
    if (!isValidUid(params.uid)) {
      return { ok: false, status: 400, error: "Invalid account identifier." };
    }
    const uid = params.uid.trim();
    if (params.exemptAdmin) {
      return {
        ok: true,
        status: 200,
        alreadyBoundToUser: false,
        exemptAdmin: true,
        record: this.byDevice.get(cleanHash) ?? null,
      };
    }

    const isoNow = (params.now ?? new Date()).toISOString();
    const existing = this.byDevice.get(cleanHash);
    if (existing) {
      if (existing.uid !== uid) {
        return {
          ok: false,
          status: 409,
          error: ONE_ACCOUNT_PER_DEVICE_MESSAGE,
        };
      }
      const updated: DeviceBindingRecord = {
        ...existing,
        lastSeenAt: isoNow,
      };
      this.byDevice.set(cleanHash, updated);
      return {
        ok: true,
        status: 200,
        alreadyBoundToUser: true,
        exemptAdmin: false,
        record: updated,
      };
    }

    const created: DeviceBindingRecord = {
      deviceHash: cleanHash,
      uid,
      createdAt: isoNow,
      lastSeenAt: isoNow,
    };
    this.byDevice.set(cleanHash, created);
    let set = this.byUid.get(uid);
    if (!set) {
      set = new Set();
      this.byUid.set(uid, set);
    }
    set.add(cleanHash);
    return {
      ok: true,
      status: 200,
      alreadyBoundToUser: false,
      exemptAdmin: false,
      record: created,
    };
  }

  releaseForUser(uid: string): string[] {
    const cleanUid = uid.trim();
    const hashes = this.byUid.get(cleanUid);
    if (!hashes || hashes.size === 0) return [];
    const removed = Array.from(hashes);
    for (const hash of removed) {
      const current = this.byDevice.get(hash);
      if (current?.uid === cleanUid) {
        this.byDevice.delete(hash);
      }
    }
    this.byUid.delete(cleanUid);
    return removed;
  }

  resetDevice(deviceHash: unknown): boolean {
    const cleanHash = normalizeDeviceHash(deviceHash);
    if (!cleanHash) return false;
    const existing = this.byDevice.get(cleanHash);
    if (!existing) return false;
    this.byDevice.delete(cleanHash);
    const set = this.byUid.get(existing.uid);
    if (set) {
      set.delete(cleanHash);
      if (set.size === 0) {
        this.byUid.delete(existing.uid);
      }
    }
    return true;
  }
}

function buildDeviceBindingDocUrl(projectId: string, deviceHash: string): string {
  return (
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
    `/databases/(default)/documents/deviceBindings/${encodeURIComponent(deviceHash)}`
  );
}

export async function readDeviceBindingFromFirestore(
  projectId: string,
  deviceHash: string,
  serviceAccountJson: string
): Promise<DeviceBindingRecord | null> {
  const cleanHash = normalizeDeviceHash(deviceHash);
  if (!cleanHash || !/^[a-z0-9-]{4,64}$/.test(projectId)) return null;
  const accessToken = await getGoogleAccessToken(
    serviceAccountJson,
    "https://www.googleapis.com/auth/datastore"
  );
  const resp = await fetch(buildDeviceBindingDocUrl(projectId, cleanHash), {
    method: "GET",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (resp.status === 404) return null;
  if (!resp.ok) {
    throw new Error(`Firestore device read failed (${resp.status}).`);
  }
  const data = (await resp.json()) as {
    fields?: {
      uid?: { stringValue?: string };
      createdAt?: { stringValue?: string };
      lastSeenAt?: { stringValue?: string };
    };
  };
  const uid = data.fields?.uid?.stringValue?.trim() ?? "";
  if (!isValidUid(uid)) return null;
  return {
    deviceHash: cleanHash,
    uid,
    createdAt: data.fields?.createdAt?.stringValue || new Date().toISOString(),
    lastSeenAt: data.fields?.lastSeenAt?.stringValue || new Date().toISOString(),
  };
}

export async function writeDeviceBindingToFirestore(
  projectId: string,
  record: DeviceBindingRecord,
  serviceAccountJson: string
): Promise<void> {
  const cleanHash = normalizeDeviceHash(record.deviceHash);
  if (!cleanHash || !/^[a-z0-9-]{4,64}$/.test(projectId) || !isValidUid(record.uid)) {
    throw new Error("Invalid device binding parameters.");
  }
  const accessToken = await getGoogleAccessToken(
    serviceAccountJson,
    "https://www.googleapis.com/auth/datastore"
  );
  const resp = await fetch(buildDeviceBindingDocUrl(projectId, cleanHash), {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fields: {
        deviceHash: { stringValue: cleanHash },
        uid: { stringValue: record.uid.trim() },
        createdAt: { stringValue: record.createdAt },
        lastSeenAt: { stringValue: record.lastSeenAt },
      },
    }),
  });
  if (!resp.ok) {
    throw new Error(`Firestore device write failed (${resp.status}).`);
  }
}

export async function deleteDeviceBindingFromFirestore(
  projectId: string,
  deviceHash: string,
  serviceAccountJson: string
): Promise<void> {
  const cleanHash = normalizeDeviceHash(deviceHash);
  if (!cleanHash || !/^[a-z0-9-]{4,64}$/.test(projectId)) return;
  const accessToken = await getGoogleAccessToken(
    serviceAccountJson,
    "https://www.googleapis.com/auth/datastore"
  );
  const resp = await fetch(buildDeviceBindingDocUrl(projectId, cleanHash), {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!resp.ok && resp.status !== 404) {
    throw new Error(`Firestore device delete failed (${resp.status}).`);
  }
}
