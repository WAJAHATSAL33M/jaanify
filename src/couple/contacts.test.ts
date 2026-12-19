import test from "node:test";
import assert from "node:assert/strict";
import {
  buildManualSavedContact,
  canViewOtherUsersPartner,
  filterDefaultContacts,
  matchDirectoryUserByQuery,
  mergeSavedContacts,
  phonesMatch,
  resolveActivePlanId,
  resolveDirectoryPickerList,
  resolveHasPremium,
  sortChatThreadsWhatsAppStyle,
} from "./contacts";
import type { DirectoryUser } from "./model";

const sampleUsers: DirectoryUser[] = [
  {
    uid: "uid_partner",
    name: "Hamza Ali",
    username: "hamza_ali",
    email: "hamza@jaanify.app",
    phone: "+923219876543",
    photo: "",
    bio: "",
    verified: true,
    online: true,
    lastSeenMs: 1000,
    hasPartner: true,
    partnerName: "Zara",
  },
  {
    uid: "uid_saved",
    name: "Sara Malik",
    username: "sara_malik",
    email: "sara.malik@jaanify.test",
    phone: "+923335559900",
    photo: "",
    bio: "",
    verified: true,
    online: true,
    lastSeenMs: 1000,
    hasPartner: true,
    partnerName: "Usman Tariq",
  },
  {
    uid: "uid_existing_chat",
    name: "Ayesha Khan",
    username: "ayesha_k",
    email: "ayesha.khan@jaanify.test",
    phone: "+923015558899",
    photo: "",
    bio: "",
    verified: true,
    online: false,
    lastSeenMs: 1000,
  },
  {
    uid: "uid_stranger",
    name: "Omar Farooq",
    username: "omar_f",
    email: "omar.farooq@jaanify.test",
    phone: "+923455550011",
    photo: "",
    bio: "",
    verified: false,
    online: true,
    lastSeenMs: 1000,
    hasPartner: true,
    partnerName: "Hina Shah",
  },
];

test("phonesMatch normalizes spaces, dashes, local leading 0, and country codes", () => {
  assert.equal(phonesMatch("+92 333 555 9900", "0333-5559900"), true);
  assert.equal(phonesMatch("+923335559900", "3335559900"), true);
  assert.equal(phonesMatch("+923335559900", "+923335559901"), false);
  assert.equal(phonesMatch("12345", "12345"), false);
});

test("filterDefaultContacts hides all contacts until a username search is entered", () => {
  const saved = [buildManualSavedContact("Sara", "0333-5559900")!];
  const merged = mergeSavedContacts(saved, [buildManualSavedContact("Sara Malik", "+923335559900")!]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].name, "Sara Malik");

  const visible = filterDefaultContacts({
    directoryUsers: sampleUsers,
    savedContacts: merged,
    existingChatPeerUids: new Set(["uid_existing_chat"]),
    partnerUid: "uid_partner",
  });

  assert.deepEqual(visible, []);
});

test("matchDirectoryUserByQuery and resolveDirectoryPickerList allow exact username lookup only", () => {
  // Blocked for privacy: email, display name, phone number, partial username, empty string
  assert.equal(matchDirectoryUserByQuery(sampleUsers[3], "omar.farooq@jaanify.test"), false);
  assert.equal(matchDirectoryUserByQuery(sampleUsers[3], "Farooq"), false);
  assert.equal(matchDirectoryUserByQuery(sampleUsers[3], "0345-5550011"), false);
  assert.equal(matchDirectoryUserByQuery(sampleUsers[3], "omar"), false);
  assert.equal(matchDirectoryUserByQuery(sampleUsers[3], ""), false);

  // Allowed: exact username with or without leading @
  assert.equal(matchDirectoryUserByQuery(sampleUsers[3], "@omar_f"), true);
  assert.equal(matchDirectoryUserByQuery(sampleUsers[3], "OMAR_F"), true);

  const emptySearch = resolveDirectoryPickerList({
    directoryUsers: sampleUsers,
    savedContacts: [],
    existingChatPeerUids: new Set(),
    partnerUid: null,
    queryText: "",
  });
  assert.deepEqual(emptySearch, []);

  const byEmail = resolveDirectoryPickerList({
    directoryUsers: sampleUsers,
    savedContacts: [],
    existingChatPeerUids: new Set(),
    partnerUid: null,
    queryText: "omar.farooq@jaanify.test",
  });
  assert.deepEqual(byEmail, []);

  const byUsername = resolveDirectoryPickerList({
    directoryUsers: sampleUsers,
    savedContacts: [],
    existingChatPeerUids: new Set(),
    partnerUid: null,
    queryText: "@omar_f",
  });
  assert.deepEqual(
    byUsername.map((u) => u.uid),
    ["uid_stranger"]
  );
});

test("sortChatThreadsWhatsAppStyle puts pinned chats first and sorts remaining chats by latest message", () => {
  const sorted = sortChatThreadsWhatsAppStyle([
    { id: "old_chat", pinned: false, lastAtMs: 1000 },
    { id: "latest_chat", pinned: false, lastAtMs: 5000 },
    { id: "self_chat", pinned: false, lastAtMs: 3000 },
    { id: "pinned_chat", pinned: true, lastAtMs: 500 },
  ]);
  assert.deepEqual(
    sorted.map((t) => t.id),
    ["pinned_chat", "latest_chat", "self_chat", "old_chat"]
  );
});

test("canViewOtherUsersPartner restricts viewing another user's partner to Premium subscribers", () => {
  assert.equal(canViewOtherUsersPartner("uid_a", "uid_a", false), true);
  assert.equal(canViewOtherUsersPartner("uid_a", "uid_b", false), false);
  assert.equal(canViewOtherUsersPartner("uid_a", "uid_b", true), true);
});

test("resolveHasPremium ignores client-writable sandbox settings in production Firebase mode", () => {
  assert.equal(resolveHasPremium("firebase", false, true), false);
  assert.equal(resolveHasPremium("firebase", true, false), true);
  assert.equal(resolveHasPremium("test", false, true), true);
  assert.equal(resolveHasPremium("test", false, false), false);

  assert.equal(resolveActivePlanId("firebase", null, "couple_yearly"), null);
  assert.equal(resolveActivePlanId("firebase", "couple_monthly", "couple_yearly"), "couple_monthly");
  assert.equal(resolveActivePlanId("test", null, "couple_yearly"), "couple_yearly");
});
