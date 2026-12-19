import type { DirectoryUser } from "./model";

/**
 * Users are only considered "Online" when `online === true` AND their last
 * heartbeat timestamp is within this window (2 minutes). This prevents stale
 * sessions (closed phone, lost network, crashed tab) from appearing Online 24/7.
 */
export const ONLINE_STALE_MS = 2 * 60 * 1000;

export function isUserEffectivelyOnline(
  user: Pick<DirectoryUser, "online" | "lastSeenMs"> | null | undefined,
  nowMs: number = Date.now()
): boolean {
  if (!user || !user.online || user.lastSeenMs === null) {
    return false;
  }
  const ageMs = nowMs - user.lastSeenMs;
  // Allow tiny clock skew between client and Firestore server timestamps (-60s)
  return ageMs >= -60_000 && ageMs < ONLINE_STALE_MS;
}

/**
 * Formats a WhatsApp-style last-seen status:
 * - "Online" when actively connected within ONLINE_STALE_MS
 * - "last seen just now" (< 1 min)
 * - "last seen X min ago" (1–59 min)
 * - "last seen X hour(s) ago" (1–23 hours)
 * - "last seen X day(s) ago" (1–6 days)
 * - "last seen Dec 12" (7+ days)
 * - "Offline" if no timestamp is available
 */
export function formatWhatsAppLastSeen(
  user: Pick<DirectoryUser, "online" | "lastSeenMs"> | null | undefined,
  nowMs: number = Date.now()
): string {
  if (!user) return "Offline";
  if (isUserEffectivelyOnline(user, nowMs)) {
    return "Online";
  }
  if (user.lastSeenMs === null) {
    return "Offline";
  }

  const diffMs = Math.max(0, nowMs - user.lastSeenMs);
  const diffMinutes = Math.floor(diffMs / 60_000);
  if (diffMinutes < 1) {
    return "last seen just now";
  }
  if (diffMinutes < 60) {
    return `last seen ${diffMinutes} min ago`;
  }
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return diffHours === 1 ? "last seen 1 hour ago" : `last seen ${diffHours} hours ago`;
  }
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return diffDays === 1 ? "last seen 1 day ago" : `last seen ${diffDays} days ago`;
  }

  const seenDate = new Date(user.lastSeenMs);
  const nowDate = new Date(nowMs);
  const sameYear = seenDate.getFullYear() === nowDate.getFullYear();
  const formatted = seenDate.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
  return `last seen ${formatted}`;
}

/**
 * Resolves chat header subtitle & online dot state while respecting privacy toggles.
 */
export function resolvePeerPresence(params: {
  user: Pick<DirectoryUser, "online" | "lastSeenMs"> | null | undefined;
  nowMs?: number;
  showOnlineStatus?: boolean;
  showLastSeen?: boolean;
}): { text: string; isOnline: boolean } {
  const { user, nowMs = Date.now(), showOnlineStatus = true, showLastSeen = true } = params;
  if (!user) {
    return { text: "Offline", isOnline: false };
  }
  const effectivelyOnline = isUserEffectivelyOnline(user, nowMs);
  if (effectivelyOnline) {
    if (showOnlineStatus) {
      return { text: "Online", isOnline: true };
    }
    return { text: showLastSeen ? "last seen just now" : "", isOnline: false };
  }
  if (!showLastSeen) {
    return { text: "", isOnline: false };
  }
  return { text: formatWhatsAppLastSeen(user, nowMs), isOnline: false };
}
