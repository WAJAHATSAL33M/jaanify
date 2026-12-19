import assert from "node:assert/strict";
import test from "node:test";
import {
  ONLINE_STALE_MS,
  formatWhatsAppLastSeen,
  isUserEffectivelyOnline,
  resolvePeerPresence,
} from "./presence";

const NOW = Date.UTC(2026, 11, 19, 16, 0, 0);

test("isUserEffectivelyOnline rejects stale online flags so users never appear online 24/7", () => {
  assert.equal(isUserEffectivelyOnline({ online: true, lastSeenMs: NOW - 30_000 }, NOW), true);
  assert.equal(
    isUserEffectivelyOnline({ online: true, lastSeenMs: NOW - ONLINE_STALE_MS - 1 }, NOW),
    false
  );
  assert.equal(isUserEffectivelyOnline({ online: false, lastSeenMs: NOW - 10_000 }, NOW), false);
  assert.equal(isUserEffectivelyOnline({ online: true, lastSeenMs: null }, NOW), false);
  assert.equal(isUserEffectivelyOnline(null, NOW), false);
});

test("formatWhatsAppLastSeen outputs Online, just now, min, hours, days, and date labels", () => {
  assert.equal(formatWhatsAppLastSeen({ online: true, lastSeenMs: NOW - 15_000 }, NOW), "Online");
  assert.equal(
    formatWhatsAppLastSeen({ online: false, lastSeenMs: NOW - 25_000 }, NOW),
    "last seen just now"
  );
  assert.equal(
    formatWhatsAppLastSeen({ online: false, lastSeenMs: NOW - 5 * 60_000 }, NOW),
    "last seen 5 min ago"
  );
  assert.equal(
    formatWhatsAppLastSeen({ online: false, lastSeenMs: NOW - 60 * 60_000 }, NOW),
    "last seen 1 hour ago"
  );
  assert.equal(
    formatWhatsAppLastSeen({ online: false, lastSeenMs: NOW - 3 * 3600_000 }, NOW),
    "last seen 3 hours ago"
  );
  assert.equal(
    formatWhatsAppLastSeen({ online: false, lastSeenMs: NOW - 24 * 3600_000 }, NOW),
    "last seen 1 day ago"
  );
  assert.equal(
    formatWhatsAppLastSeen({ online: false, lastSeenMs: NOW - 4 * 24 * 3600_000 }, NOW),
    "last seen 4 days ago"
  );
  assert.match(
    formatWhatsAppLastSeen({ online: false, lastSeenMs: NOW - 10 * 24 * 3600_000 }, NOW),
    /^last seen /
  );
  assert.equal(formatWhatsAppLastSeen({ online: false, lastSeenMs: null }, NOW), "Offline");
});

test("resolvePeerPresence respects onlineStatus and lastSeen privacy settings", () => {
  assert.deepEqual(
    resolvePeerPresence({
      user: { online: true, lastSeenMs: NOW - 10_000 },
      nowMs: NOW,
      showOnlineStatus: true,
      showLastSeen: true,
    }),
    { text: "Online", isOnline: true }
  );
  assert.deepEqual(
    resolvePeerPresence({
      user: { online: true, lastSeenMs: NOW - 10_000 },
      nowMs: NOW,
      showOnlineStatus: false,
      showLastSeen: true,
    }),
    { text: "last seen just now", isOnline: false }
  );
  assert.deepEqual(
    resolvePeerPresence({
      user: { online: false, lastSeenMs: NOW - 12 * 60_000 },
      nowMs: NOW,
      showOnlineStatus: true,
      showLastSeen: false,
    }),
    { text: "", isOnline: false }
  );
  assert.deepEqual(
    resolvePeerPresence({
      user: { online: true, lastSeenMs: NOW - 3 * 3600_000 },
      nowMs: NOW,
      showOnlineStatus: true,
      showLastSeen: true,
    }),
    { text: "last seen 3 hours ago", isOnline: false }
  );
});
