import type { DirectoryUser } from "./model";

export interface SavedMobileContact {
  id: string;
  name: string;
  phone: string;
  normalizedPhone: string;
}

interface NavigatorContactsApi {
  select: (
    properties: Array<"name" | "tel" | "email">,
    options?: { multiple?: boolean }
  ) => Promise<Array<{ name?: string[]; tel?: string[] }>>;
}

export function normalizePhoneDigits(raw: string | undefined | null): string {
  if (!raw) return "";
  return raw.replace(/\D/g, "");
}

/**
 * Matches two phone numbers loosely like WhatsApp:
 * - Requires at least 7 digits on both sides
 * - Exact digit match, OR trailing 10-digit match (handles +92 300 1234567 vs 03001234567)
 */
export function phonesMatch(
  a: string | undefined | null,
  b: string | undefined | null
): boolean {
  const digitsA = normalizePhoneDigits(a);
  const digitsB = normalizePhoneDigits(b);
  if (digitsA.length < 7 || digitsB.length < 7) return false;
  if (digitsA === digitsB) return true;
  if (digitsA.length >= 10 && digitsB.length >= 10) {
    return digitsA.slice(-10) === digitsB.slice(-10);
  }
  const shorter = digitsA.length < digitsB.length ? digitsA : digitsB;
  const longer = digitsA.length < digitsB.length ? digitsB : digitsA;
  return shorter.length >= 9 && longer.endsWith(shorter);
}

export function isContactPickerSupported(): boolean {
  if (typeof navigator === "undefined" || typeof window === "undefined") return false;
  const nav = navigator as Navigator & { contacts?: NavigatorContactsApi };
  return Boolean(nav.contacts && typeof nav.contacts.select === "function");
}

function contactsStorageKey(uid: string): string {
  return `jaanify_saved_contacts_${uid}`;
}

export function loadSavedContacts(uid: string): SavedMobileContact[] {
  if (typeof window === "undefined" || !uid) return [];
  try {
    const raw = window.localStorage.getItem(contactsStorageKey(uid));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is SavedMobileContact =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          typeof item.phone === "string" &&
          typeof item.normalizedPhone === "string"
      )
      .slice(0, 2000);
  } catch {
    return [];
  }
}

export function saveSavedContacts(uid: string, contacts: SavedMobileContact[]): void {
  if (typeof window === "undefined" || !uid) return;
  try {
    window.localStorage.setItem(contactsStorageKey(uid), JSON.stringify(contacts.slice(0, 2000)));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildManualSavedContact(name: string, rawPhone: string): SavedMobileContact | null {
  const digits = normalizePhoneDigits(rawPhone);
  if (digits.length < 7 || digits.length > 15) return null;
  const cleanPhone = rawPhone.trim();
  const cleanName = name.trim().slice(0, 80) || cleanPhone;
  return {
    id: `c_${digits.slice(-10)}_${digits.length}`,
    name: cleanName,
    phone: cleanPhone,
    normalizedPhone: digits,
  };
}

export function mergeSavedContacts(
  existing: readonly SavedMobileContact[],
  incoming: readonly SavedMobileContact[]
): SavedMobileContact[] {
  const next = [...existing];
  for (const item of incoming) {
    if (!item.normalizedPhone || item.normalizedPhone.length < 7) continue;
    const matchIdx = next.findIndex((c) => phonesMatch(c.phone, item.phone));
    if (matchIdx >= 0) {
      next[matchIdx] = {
        ...next[matchIdx],
        name: item.name && item.name !== item.phone ? item.name : next[matchIdx].name,
      };
    } else {
      next.push(item);
    }
  }
  return next.slice(0, 2000);
}

export async function pickMobileContacts(): Promise<SavedMobileContact[]> {
  if (!isContactPickerSupported()) {
    throw new Error(
      "Phone contact import is available in Android Chrome/App. You can also add a phone number manually below."
    );
  }
  const nav = navigator as Navigator & { contacts: NavigatorContactsApi };
  const picked = await nav.contacts.select(["name", "tel"], { multiple: true });
  const results: SavedMobileContact[] = [];
  for (const entry of picked ?? []) {
    const label = (entry.name?.[0] ?? "").trim();
    for (const tel of entry.tel ?? []) {
      const built = buildManualSavedContact(label, tel);
      if (built) results.push(built);
    }
  }
  return mergeSavedContacts([], results);
}

export function isDirectoryUserSavedContact(
  user: DirectoryUser,
  savedContacts: readonly SavedMobileContact[]
): boolean {
  if (!user.phone || savedContacts.length === 0) return false;
  return savedContacts.some((contact) => phonesMatch(user.phone, contact.phone));
}

/**
 * Strict privacy matching:
 * Users are discoverable ONLY by their exact username (with or without leading @).
 * Name, email, phone number, and raw UID are never searchable or exposed to strangers.
 */
export function normalizeUsernameQuery(queryText: string): string {
  return queryText.trim().toLowerCase().replace(/^@+/, "").trim();
}

export function matchDirectoryUserByQuery(user: DirectoryUser, queryText: string): boolean {
  const clean = normalizeUsernameQuery(queryText);
  if (clean.length < 2) return false;
  const username = (user.username ?? "").trim().toLowerCase().replace(/^@+/, "");
  if (!username) return false;
  return username === clean;
}

export interface DefaultContactsFilterParams {
  directoryUsers: readonly DirectoryUser[];
  savedContacts: readonly SavedMobileContact[];
  existingChatPeerUids: ReadonlySet<string>;
  partnerUid: string | null;
}

/**
 * Privacy-first default contact list:
 * Never displays any directory contacts until the user searches by exact @username.
 */
export function filterDefaultContacts(_params: DefaultContactsFilterParams): DirectoryUser[] {
  return [];
}

export function resolveDirectoryPickerList(
  params: DefaultContactsFilterParams & { queryText: string }
): DirectoryUser[] {
  const clean = normalizeUsernameQuery(params.queryText);
  if (clean.length < 2) {
    return [];
  }
  return params.directoryUsers.filter((u) => matchDirectoryUserByQuery(u, clean));
}

export interface SortableChatThread {
  pinned: boolean;
  lastAtMs: number;
}

/**
 * WhatsApp-style ordering for non-partner threads (always rendered BELOW the pinned Partner chat):
 * 1) User-pinned threads stay above unpinned threads
 * 2) Latest message timestamp descending (newest chat on top)
 */
export function sortChatThreadsWhatsAppStyle<T extends SortableChatThread>(
  threads: readonly T[]
): T[] {
  return [...threads].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.lastAtMs - a.lastAtMs;
  });
}

/**
 * Only the profile owner themselves OR an active Premium subscriber may view
 * someone else's partner status and partner details.
 */
export function canViewOtherUsersPartner(
  viewerUid: string,
  targetUid: string,
  hasPremium: boolean
): boolean {
  if (!viewerUid || !targetUid) return false;
  if (viewerUid === targetUid) return true;
  return Boolean(hasPremium);
}

/**
 * Resolves Premium access safely:
 * - Production Firebase mode trusts ONLY server-verified `coupleEntitlements/{uid}`.
 * - Localhost test mode (`backend.mode === "test"`) also honors sandbox toggle state.
 */
export function resolveHasPremium(
  mode: "firebase" | "test",
  entitlementActive: boolean,
  sandboxPlanActive: boolean
): boolean {
  if (mode === "test") {
    return Boolean(entitlementActive || sandboxPlanActive);
  }
  return Boolean(entitlementActive);
}

export function resolveActivePlanId(
  mode: "firebase" | "test",
  entitlementPlanId: string | null | undefined,
  sandboxPlanId: string | null | undefined
): string | null {
  if (mode === "test") {
    return entitlementPlanId ?? sandboxPlanId ?? null;
  }
  return entitlementPlanId ?? null;
}
