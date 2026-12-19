import test from "node:test";
import assert from "node:assert/strict";
import {
  daysTogether,
  daysUntil,
  deriveGoalState,
  derivePairingState,
  isAcceptedHttpsUrl,
  isValidAccountId,
  normalizePhoneNumber,
  parsePreferences,
  PROFILE_DEFAULTS,
  serializePreferences,
  validateMessageText,
  validateOtpCode,
  validatePhoneNumber,
  validateProfile,
  validateSupportTicket,
  type CoupleRecord,
  type PartnerMessage,
  type PersonalReminder,
} from "./model";
import { createTestBackend } from "./testBackend";

test("derivePairingState transitions cleanly across checking, unconnected, pending, connected, and disconnected", () => {
  const uid = "user_a";
  const partner = "user_b";

  assert.equal(derivePairingState(uid, undefined, undefined, [], []).status, "checking");
  assert.equal(derivePairingState(uid, { coupleId: "c1" }, undefined, [], []).status, "checking");
  assert.equal(derivePairingState(uid, null, null, [], []).status, "unconnected");

  const pendingOutgoing = derivePairingState(
    uid,
    null,
    null,
    [{ recipientUid: partner, createdAtMs: 1000 }],
    []
  );
  assert.equal(pendingOutgoing.status, "invitation_pending");

  const pendingIncoming = derivePairingState(
    uid,
    null,
    null,
    [],
    [{ senderUid: partner, createdAtMs: 1000 }]
  );
  assert.equal(pendingIncoming.status, "invitation_pending");

  const activeCouple: CoupleRecord = {
    id: "c1",
    first: partner,
    second: uid,
    active: true,
    startDate: "2026-06-14",
    createdAtMs: 1000,
  };
  const connected = derivePairingState(uid, { coupleId: "c1" }, activeCouple, [], []);
  assert.equal(connected.status, "connected");
  if (connected.status === "connected") {
    assert.equal(connected.partnerUid, partner);
  }

  // After disconnection (active: false), state drops back to unconnected
  const disconnected = derivePairingState(
    uid,
    { coupleId: "c1" },
    { ...activeCouple, active: false, endedAtMs: 2000 },
    [],
    []
  );
  assert.equal(disconnected.status, "unconnected");
});

test("date countdown and days together math handles normal dates and leap years", () => {
  assert.equal(daysTogether("2026-06-01", "2026-06-11"), 10);
  assert.equal(daysTogether("2026-06-20", "2026-06-11"), 0);
  assert.equal(daysUntil("2026-12-25", false, "2026-12-20"), 5);
  assert.equal(daysUntil("2026-01-01", false, "2026-12-20"), null);
  assert.equal(daysUntil("2024-02-29", true, "2026-03-01"), 364);
});

test("validators enforce strict bounds on account IDs, messages, profiles, goals, and support tickets", () => {
  assert.equal(isValidAccountId("uid_account_a_7x92"), true);
  assert.equal(isValidAccountId("bad id with spaces"), false);
  assert.equal(isValidAccountId(""), false);

  assert.equal(validateMessageText("   "), "Write a message before sending.");
  assert.equal(validateMessageText("a".repeat(2001)), "Messages must be 2,000 characters or fewer.");
  assert.equal(validateMessageText("Hello!"), null);

  assert.equal(isAcceptedHttpsUrl(""), true);
  assert.equal(isAcceptedHttpsUrl("https://example.com/photo.jpg"), true);
  assert.equal(isAcceptedHttpsUrl("http://insecure.example.com/photo.jpg"), false);
  assert.equal(isAcceptedHttpsUrl("javascript:alert(1)"), false);

  assert.equal(validateProfile(PROFILE_DEFAULTS), null);
  assert.equal(validateProfile({ ...PROFILE_DEFAULTS, birthday: "12/31/1999" }), "Enter birthday as YYYY-MM-DD.");

  assert.deepEqual(deriveGoalState(0), { progress: 0, status: "Pending", completedDate: "" });
  assert.deepEqual(deriveGoalState(45), { progress: 45, status: "In progress", completedDate: "" });
  assert.deepEqual(deriveGoalState(100, "", "2026-12-13"), {
    progress: 100,
    status: "Completed",
    completedDate: "2026-12-13",
  });
  assert.equal(deriveGoalState(101), null);

  assert.equal(validateSupportTicket("", "Help", "Account"), "Enter a subject for your request.");
  assert.equal(validateSupportTicket("Help", "Need assist", "InvalidCat"), "Select a valid support category.");
  assert.equal(validateSupportTicket("Pairing help", "Partner ID issue", "Pairing"), null);
});

test("preferences round-trip cleanly and fall back on plain text", () => {
  const list = [
    { kind: "Like" as const, category: "Food", text: "Cardamom chai" },
    { kind: "Dislike" as const, category: "Movies", text: "Jump scares" },
  ];
  assert.deepEqual(parsePreferences(serializePreferences(list)), list);
  assert.deepEqual(parsePreferences("Coffee\nRainy walks"), [
    { kind: "Like", category: "Other", text: "Coffee" },
    { kind: "Like", category: "Other", text: "Rainy walks" },
  ]);
});

test("two-account flow: invite, accept, message delivery, reminders, and disconnection", async () => {
  const backend = createTestBackend("unconnected");
  const uidA = "uid_account_a_7x92";
  const uidB = "uid_account_b_4k18";

  // Account A creates a private reminder while unconnected
  let remindersA: PersonalReminder[] = [];
  const unsubRem = backend.subscribeReminders(uidA, (list) => {
    remindersA = list;
  }, () => {});
  const initialRemCount = remindersA.length;
  await backend.createReminder(uidA, {
    title: "Buy flowers",
    description: "Pink roses",
    whenMs: Date.now() + 7200_000,
    snoozeUntilMs: null,
    repeat: "None",
    priority: "High",
    notify: true,
    completed: false,
  });
  assert.equal(remindersA.length, initialRemCount + 1);
  unsubRem();

  // Account A sends invitation to Account B, Account B accepts
  await backend.sendInvitation(uidA, uidB);
  await backend.acceptInvitation(uidB, uidA);

  let coupleId = "";
  const unsubMem = backend.subscribeMembership(uidA, (m) => {
    coupleId = m?.coupleId ?? "";
  });
  assert.ok(coupleId.length > 0);
  unsubMem();

  // Account A and Account B exchange text messages
  let feed: PartnerMessage[] = [];
  const unsubMsg = backend.subscribeMessages(coupleId, (m) => {
    feed = m ?? [];
  }, () => {});
  await backend.sendMessage(coupleId, uidA, "Hi from Account A");
  await backend.sendMessage(coupleId, uidB, "Received on Account B");
  assert.equal(feed.length, 2);
  assert.equal(feed[0].text, "Hi from Account A");
  assert.equal(feed[1].text, "Received on Account B");
  unsubMsg();

  // Disconnect immediately marks couple inactive
  const coupleState: { current: CoupleRecord | null } = { current: null };
  const unsubCouple = backend.subscribeCouple(coupleId, (c) => {
    coupleState.current = c;
  });
  await backend.disconnectCouple(coupleId);
  assert.equal(coupleState.current?.active, false);
  unsubCouple();
});

test("WhatsApp-style phone normalization, OTP validation, and optional email/password onboarding", async () => {
  assert.equal(normalizePhoneNumber("+92", "0300 123-4567"), "+923001234567");
  assert.equal(normalizePhoneNumber("+1", "+44 7700 900123"), "+447700900123");
  assert.equal(validatePhoneNumber("+923001234567"), null);
  assert.notEqual(validatePhoneNumber("12345"), null);
  assert.equal(validateOtpCode("123456"), null);
  assert.notEqual(validateOtpCode("1234"), null);

  const backend = createTestBackend("phone_auth");
  const verId = await backend.startPhoneSignIn("+923001234567", "recaptcha");
  const verifyResult = await backend.verifyPhoneCode(verId, "654321");
  assert.equal(verifyResult.isNewProfile, true);

  // Client can skip optional email & password completely
  await backend.completePhoneOnboarding("Amina");
  const authSnapshot: { email: string; providers: string[]; needsSetup?: boolean } = {
    email: "",
    providers: [],
  };
  const unsub = backend.subscribeAuth((u) => {
    if (u) {
      authSnapshot.email = u.email;
      authSnapshot.providers = u.providers;
      authSnapshot.needsSetup = u.needsProfileSetup;
    }
  });
  assert.equal(authSnapshot.email, "");
  assert.deepEqual(authSnapshot.providers, ["phone"]);
  assert.equal(authSnapshot.needsSetup, false);

  // Client can optionally link email & password later if they decide
  await backend.linkOptionalEmailPassword("amina@jaanify.test", "secret123");
  assert.equal(authSnapshot.email, "amina@jaanify.test");
  assert.equal(authSnapshot.providers.includes("password"), true);
  unsub();
});

test("multi-user direct chats, mutual consent separation, call records, and KYC verification work end-to-end", async () => {
  const {
    buildDirectChatId,
    canApproveSeparation,
    formatCallDuration,
    isAcceptedImageSource,
    validateUsername,
  } = await import("./model");

  assert.equal(buildDirectChatId("uid_b", "uid_a"), "uid_a__uid_b");
  assert.equal(formatCallDuration(754), "12 min 34 sec");
  assert.equal(formatCallDuration(42), "42 sec");
  assert.equal(validateUsername("ali_khan786"), null);
  assert.notEqual(validateUsername("ab"), null);
  assert.equal(isAcceptedImageSource("data:image/jpeg;base64,AAAA"), true);
  assert.equal(isAcceptedImageSource("javascript:alert(1)"), false);

  const backend = createTestBackend("connected");
  const uidA = "uid_account_a_7x92";
  const uidB = "uid_account_b_4k18";

  // Mutual consent separation: A requests, A cannot approve own request, B can approve
  await backend.sendSeparationRequest("couple_live_001", uidA);
  let sepState: import("./model").SeparationRequest | null = null;
  const unsubSep = backend.subscribeSeparationRequest("couple_live_001", (req) => {
    sepState = req;
  });
  assert.equal(canApproveSeparation(sepState, uidA), false);
  assert.equal(canApproveSeparation(sepState, uidB), true);
  await backend.approveSeparationRequest("couple_live_001", uidB);
  assert.equal((sepState as import("./model").SeparationRequest | null)?.status, "approved");
  unsubSep();

  // Direct chat discovery requires exact @username (privacy-first)
  const blockedPartial = await backend.searchUsers("sara", uidA);
  assert.equal(blockedPartial.length, 0);
  const users = await backend.searchUsers("@sara_malik", uidA);
  assert.ok(users.length >= 1);
  const chat = await backend.openOrCreateDirectChat(uidA, "Zara", "", users[0]);
  await backend.sendDirectMessage(chat.id, uidA, users[0].uid, "Hello Sara!");
  await backend.toggleDirectChatArchive(chat.id, uidA, true);
  await backend.toggleDirectChatLock(chat.id, uidA, true);

  let chatsList: import("./model").DirectChat[] = [];
  const unsubChats = backend.subscribeDirectChats(uidA, (list) => {
    chatsList = list;
  });
  const savedChat = chatsList.find((c) => c.id === chat.id);
  assert.ok(savedChat);
  assert.equal(savedChat?.lastMessageText, "Hello Sara!");
  assert.equal(savedChat?.archivedBy.includes(uidA), true);
  assert.equal(savedChat?.lockedBy.includes(uidA), true);
  unsubChats();

  // KYC submission enters pending review until Admin approves or rejects
  await backend.submitVerification(
    uidA,
    "CNIC / National ID",
    "data:image/jpeg;base64,AAAA",
    "data:image/jpeg;base64,BBBB",
    {
      name: "Zara",
      email: "account.a@jaanify.test",
      phone: "+923001234567",
      emailVerified: true,
      phoneVerified: true,
    }
  );
  let kycStatus = "";
  let kycNote = "";
  const unsubKyc = backend.subscribeVerification(uidA, (v) => {
    kycStatus = v?.status ?? "";
    kycNote = v?.reviewNote ?? "";
  });
  assert.equal(kycStatus, "pending");

  // Admin approves KYC and records decision
  await backend.reviewVerification(uidA, "verified", "Document and selfie match.", "wajahaturrehman2395@gmail.com");
  assert.equal(kycStatus, "verified");

  // Admin can also reject with a mandatory review reason
  await backend.reviewVerification(uidA, "rejected", "Selfie is blurry, please retake.", "wajahaturrehman2395@gmail.com");
  assert.equal(kycStatus, "rejected");
  assert.equal(kycNote, "Selfie is blurry, please retake.");
  unsubKyc();
});

test("admin allowlist, review validation, and email verification checks enforce strict security", async () => {
  const { isTrustedAdminEmail, validateAdminReviewInput, validateEmailAddress } = await import("./model");
  const admins = ["wajahaturrehman2395@gmail.com"];

  assert.equal(isTrustedAdminEmail("wajahaturrehman2395@gmail.com", true, admins), true);
  assert.equal(isTrustedAdminEmail("WAJAHATURREHMAN2395@gmail.com", true, admins), true);
  assert.equal(isTrustedAdminEmail("wajahaturrehman2395@gmail.com", false, admins), false);
  assert.equal(isTrustedAdminEmail("intruder@example.com", true, admins), false);

  assert.equal(validateEmailAddress("user@example.com"), null);
  assert.notEqual(validateEmailAddress("not-an-email"), null);

  assert.equal(validateAdminReviewInput("bad uid", "verified", "").ok, false);
  assert.equal(validateAdminReviewInput("uid_1", "rejected", "").ok, false);
  assert.equal(validateAdminReviewInput("uid_1", "rejected", "ID photo cropped").ok, true);
  assert.equal(validateAdminReviewInput("uid_1", "verified", "").ok, true);
});

test("premium partner facility lock, group chats, message actions, and group calls work end-to-end", async () => {
  const {
    isPartnerFacilityLocked,
    validateGroupName,
    isAcceptedAudioSource,
  } = await import("./model");

  const facilities = [
    "dates",
    "about",
    "likes",
    "memories",
    "wishlist",
    "goals",
    "reminders",
    "notes",
  ] as const;

  for (const facility of facilities) {
    assert.equal(isPartnerFacilityLocked(facility, false), true);
    assert.equal(isPartnerFacilityLocked(facility, true), false);
  }

  assert.equal(validateGroupName("A"), "Enter a group name (at least 2 characters).");
  assert.equal(validateGroupName("Weekend Squad"), null);
  assert.equal(isAcceptedAudioSource("data:audio/webm;base64,AAAA"), true);
  assert.equal(isAcceptedAudioSource("javascript:alert(1)"), false);

  const backend = createTestBackend("connected");
  const uidA = "uid_account_a_7x92";

  const peers = await backend.searchUsers("", uidA);
  assert.ok(peers.length >= 2);

  // Create a group chat and send a message
  const created = await backend.createGroupChat({
    creatorUid: uidA,
    creatorName: "Zara",
    creatorPhoto: "",
    name: "Dinner Plans",
    description: "Friday night food spot",
    members: peers.slice(0, 2),
  });
  assert.equal(created.name, "Dinner Plans");
  assert.equal(created.memberUids.includes(uidA), true);

  let groupMsgs: import("./model").ChatMessage[] = [];
  const unsubMsgs = backend.subscribeGroupMessages(
    created.id,
    (list) => {
      groupMsgs = list ?? [];
    },
    () => {}
  );
  await backend.sendGroupMessage(created.id, uidA, "Zara", "See everyone at 8pm!");
  assert.equal(groupMsgs.length, 1);
  const msgId = groupMsgs[0].id;

  // React, star, hide, reveal, and delete message
  await backend.reactToMessage("group", created.id, msgId, uidA, "❤️");
  assert.equal(groupMsgs[0].reactions?.[uidA], "❤️");

  await backend.toggleStarMessage("group", created.id, msgId, uidA, true);
  assert.equal(groupMsgs[0].starredBy?.includes(uidA), true);

  await backend.toggleHideMessage("group", created.id, msgId, uidA, true);
  assert.equal(groupMsgs[0].hiddenBy?.includes(uidA), true);

  await backend.toggleHideMessage("group", created.id, msgId, uidA, false);
  assert.equal(groupMsgs[0].hiddenBy?.includes(uidA), false);

  await backend.deleteMessage("group", created.id, msgId, uidA, true);
  assert.equal(groupMsgs[0].deletedForEveryone, true);
  unsubMsgs();

  // Archive and hide the group
  let groupsList: import("./model").GroupChat[] = [];
  const unsubGroups = backend.subscribeGroupChats(uidA, (list) => {
    groupsList = list;
  });
  await backend.toggleGroupFlag(created.id, uidA, "archivedBy", true);
  await backend.toggleGroupFlag(created.id, uidA, "hiddenBy", true);
  const updatedGroup = groupsList.find((g) => g.id === created.id);
  assert.equal(updatedGroup?.archivedBy.includes(uidA), true);
  assert.equal(updatedGroup?.hiddenBy.includes(uidA), true);
  unsubGroups();

  // Start a group call
  const groupCall = await backend.startCall({
    callerUid: uidA,
    callerName: "Zara",
    callerPhoto: "",
    calleeUid: created.id,
    calleeName: created.name,
    calleePhoto: "",
    callType: "video",
    offer: "test-offer",
    isGroupCall: true,
    groupId: created.id,
    groupName: created.name,
    extraParticipantUids: created.memberUids,
  });
  assert.equal(groupCall.isGroupCall, true);
  assert.equal(groupCall.groupName, "Dinner Plans");
  assert.ok(groupCall.participants.length >= 2);
});

test("real-time directory subscription, message editing, and call participant validation", async () => {
  const backend = createTestBackend("connected");
  const uidA = "uid_account_a_7x92";

  // Live directory subscription updates immediately when a new user syncs
  let liveUsers: import("./model").DirectoryUser[] = [];
  const unsubDir = backend.subscribeDirectoryUsers(uidA, (list) => {
    liveUsers = list;
  });
  const beforeCount = liveUsers.length;
  await backend.syncDirectoryProfile("uid_realtime_new_1", {
    name: "Nadia",
    username: "nadia_live",
    online: true,
    verified: true,
  });
  assert.equal(liveUsers.length, beforeCount + 1);
  assert.equal(liveUsers.some((u) => u.uid === "uid_realtime_new_1" && u.name === "Nadia"), true);
  unsubDir();

  // Message editing updates text and stamps editedAtMs in real time
  let partnerMsgs: PartnerMessage[] = [];
  const unsubPartner = backend.subscribeMessages(
    "couple_live_001",
    (list) => {
      partnerMsgs = list ?? [];
    },
    () => {}
  );
  await backend.sendMessage("couple_live_001", uidA, "Original text");
  const lastMsg = partnerMsgs[partnerMsgs.length - 1];
  assert.ok(lastMsg);
  await backend.editMessage("partner", "couple_live_001", lastMsg.id, uidA, "Edited cleanly");
  const updatedMsg = partnerMsgs.find((m) => m.id === lastMsg.id);
  assert.equal(updatedMsg?.text, "Edited cleanly");
  assert.ok(typeof updatedMsg?.editedAtMs === "number" && updatedMsg.editedAtMs > 0);
  unsubPartner();

  // Self-only call (fewer than 2 participants) is rejected cleanly
  await assert.rejects(
    backend.startCall({
      callerUid: uidA,
      callerName: "Zara",
      callerPhoto: "",
      calleeUid: uidA,
      calleeName: "Zara",
      calleePhoto: "",
      callType: "audio",
      offer: "",
    }),
    /at least one other participant/i
  );
});

test("formatFirestoreErrorMessage turns permission-denied call errors into actionable human guidance", async () => {
  const { formatFirestoreErrorMessage, OperationType } = await import("./firebase");
  const callMsg = formatFirestoreErrorMessage(
    Object.assign(new Error("Missing or insufficient permissions."), { code: "permission-denied" }),
    OperationType.CREATE,
    "calls/abc123"
  );
  assert.match(callMsg, /calls/i);
  assert.match(callMsg, /jaanify-prod/i);
  assert.doesNotMatch(callMsg, /"authInfo"/);
});

test("buildRtcConfiguration supplies resilient STUN iceServers and candidate pool", async () => {
  const { buildRtcConfiguration } = await import("./webrtc");
  const cfg = buildRtcConfiguration();
  assert.ok(Array.isArray(cfg.iceServers) && cfg.iceServers.length >= 1);
  assert.ok((cfg.iceCandidatePoolSize ?? 0) >= 4);
});





