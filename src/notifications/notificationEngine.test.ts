import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_PRIVACY_SETTINGS } from "../couple/model";
import {
  createInitialAlertSnapshotState,
  diffIncomingAlerts,
} from "./notificationEngine";

test("detects incoming ringing calls immediately while suppressing historical baseline chats", () => {
  const initial = createInitialAlertSnapshotState();
  const baseNow = 1_750_000_000_000;

  const first = diffIncomingAlerts(initial, {
    currentUid: "uid_me",
    privacySettings: DEFAULT_PRIVACY_SETTINGS,
    calls: [
      {
        id: "call_1",
        callerUid: "uid_partner",
        callerName: "Aisha",
        callerPhoto: "",
        calleeUid: "uid_me",
        calleeName: "Me",
        calleePhoto: "",
        participants: ["uid_partner", "uid_me"],
        callType: "video",
        status: "ringing",
        offer: "agora_rtc",
        answer: "",
        durationSec: 0,
        createdAtMs: baseNow - 3000,
        startedAtMs: null,
        endedAtMs: null,
      },
    ],
    directChats: [
      {
        id: "dm_1",
        participants: ["uid_me", "uid_friend"],
        participantNames: { uid_me: "Me", uid_friend: "Ali" },
        participantPhotos: {},
        lastMessageText: "Old unread message",
        lastMessageAtMs: baseNow - 50000,
        lastMessageAuthor: "uid_friend",
        unreadBy: { uid_me: 3, uid_friend: 0 },
        archivedBy: [],
        lockedBy: [],
        hiddenBy: [],
        mutedBy: [],
        pinnedBy: [],
      },
    ],
    groupChats: [],
    partnerMessages: [
      {
        id: "p_1",
        author: "uid_partner",
        text: "Old partner note",
        createdAtMs: baseNow - 50000,
        reactions: {},
        starredBy: [],
        hiddenBy: [],
        editedAtMs: null,
        deletedForEveryone: false,
      },
    ],
    partnerDisplayName: "Aisha",
    incomingInvites: [],
    separationRequest: null,
    reminders: [],
    activeOverlayView: "none",
    activeDirectChatId: null,
    activeGroupId: null,
    nowMs: baseNow,
  });

  // Incoming call pops immediately; historical unread chats do not flood on boot
  assert.equal(first.alerts.length, 1);
  assert.equal(first.alerts[0].kind, "incoming_call");
  assert.equal(first.alerts[0].title, "Aisha");
  assert.equal(first.alerts[0].requireInteraction, true);

  // Subsequent snapshot with same ringing call does NOT duplicate
  // New unread DM + new partner message DO trigger popups
  const second = diffIncomingAlerts(first.next, {
    currentUid: "uid_me",
    privacySettings: DEFAULT_PRIVACY_SETTINGS,
    calls: [
      {
        id: "call_1",
        callerUid: "uid_partner",
        callerName: "Aisha",
        callerPhoto: "",
        calleeUid: "uid_me",
        calleeName: "Me",
        calleePhoto: "",
        participants: ["uid_partner", "uid_me"],
        callType: "video",
        status: "ringing",
        offer: "agora_rtc",
        answer: "",
        durationSec: 0,
        createdAtMs: baseNow - 3000,
        startedAtMs: null,
        endedAtMs: null,
      },
    ],
    directChats: [
      {
        id: "dm_1",
        participants: ["uid_me", "uid_friend"],
        participantNames: { uid_me: "Me", uid_friend: "Ali" },
        participantPhotos: {},
        lastMessageText: "Are you free now?",
        lastMessageAtMs: baseNow + 1000,
        lastMessageAuthor: "uid_friend",
        unreadBy: { uid_me: 4, uid_friend: 0 },
        archivedBy: [],
        lockedBy: [],
        hiddenBy: [],
        mutedBy: [],
        pinnedBy: [],
      },
    ],
    groupChats: [],
    partnerMessages: [
      {
        id: "p_1",
        author: "uid_partner",
        text: "Old partner note",
        createdAtMs: baseNow - 50000,
        reactions: {},
        starredBy: [],
        hiddenBy: [],
        editedAtMs: null,
        deletedForEveryone: false,
      },
      {
        id: "p_2",
        author: "uid_partner",
        text: "Pick up please ❤️",
        createdAtMs: baseNow + 1500,
        reactions: {},
        starredBy: [],
        hiddenBy: [],
        editedAtMs: null,
        deletedForEveryone: false,
      },
    ],
    partnerDisplayName: "Aisha",
    incomingInvites: [],
    separationRequest: null,
    reminders: [],
    activeOverlayView: "none",
    activeDirectChatId: null,
    activeGroupId: null,
    nowMs: baseNow + 2000,
  });

  assert.equal(second.alerts.length, 2);
  assert.equal(second.alerts[0].kind, "direct_message");
  assert.equal(second.alerts[0].title, "Ali");
  assert.equal(second.alerts[1].kind, "partner_message");
  assert.equal(second.alerts[1].body, "Pick up please ❤️");
});

test("respects muted chats, active open thread, and privacySettings toggles", () => {
  const baseNow = 1_750_000_000_000;
  const init = diffIncomingAlerts(createInitialAlertSnapshotState(), {
    currentUid: "uid_me",
    privacySettings: DEFAULT_PRIVACY_SETTINGS,
    calls: [],
    directChats: [
      {
        id: "dm_muted",
        participants: ["uid_me", "uid_friend"],
        participantNames: { uid_me: "Me", uid_friend: "Ali" },
        participantPhotos: {},
        lastMessageText: "Hi",
        lastMessageAtMs: baseNow,
        lastMessageAuthor: "uid_friend",
        unreadBy: { uid_me: 0, uid_friend: 0 },
        archivedBy: [],
        lockedBy: [],
        hiddenBy: [],
        mutedBy: ["uid_me"],
        pinnedBy: [],
      },
      {
        id: "dm_open",
        participants: ["uid_me", "uid_sara"],
        participantNames: { uid_me: "Me", uid_sara: "Sara" },
        participantPhotos: {},
        lastMessageText: "Hi",
        lastMessageAtMs: baseNow,
        lastMessageAuthor: "uid_sara",
        unreadBy: { uid_me: 0, uid_sara: 0 },
        archivedBy: [],
        lockedBy: [],
        hiddenBy: [],
        mutedBy: [],
        pinnedBy: [],
      },
    ],
    groupChats: [],
    partnerMessages: [],
    partnerDisplayName: "Partner",
    incomingInvites: [],
    separationRequest: null,
    reminders: [],
    activeOverlayView: "direct_chat",
    activeDirectChatId: "dm_open",
    activeGroupId: null,
    nowMs: baseNow,
  });

  // Update both muted chat and currently open chat -> zero popups
  const res = diffIncomingAlerts(init.next, {
    currentUid: "uid_me",
    privacySettings: { ...DEFAULT_PRIVACY_SETTINGS, chatAlerts: true },
    calls: [],
    directChats: [
      {
        id: "dm_muted",
        participants: ["uid_me", "uid_friend"],
        participantNames: { uid_me: "Me", uid_friend: "Ali" },
        participantPhotos: {},
        lastMessageText: "Muted msg",
        lastMessageAtMs: baseNow + 1000,
        lastMessageAuthor: "uid_friend",
        unreadBy: { uid_me: 1, uid_friend: 0 },
        archivedBy: [],
        lockedBy: [],
        hiddenBy: [],
        mutedBy: ["uid_me"],
        pinnedBy: [],
      },
      {
        id: "dm_open",
        participants: ["uid_me", "uid_sara"],
        participantNames: { uid_me: "Me", uid_sara: "Sara" },
        participantPhotos: {},
        lastMessageText: "Open thread msg",
        lastMessageAtMs: baseNow + 1000,
        lastMessageAuthor: "uid_sara",
        unreadBy: { uid_me: 1, uid_sara: 0 },
        archivedBy: [],
        lockedBy: [],
        hiddenBy: [],
        mutedBy: [],
        pinnedBy: [],
      },
    ],
    groupChats: [],
    partnerMessages: [],
    partnerDisplayName: "Partner",
    incomingInvites: [{ senderUid: "uid_new", createdAtMs: baseNow + 500 }],
    separationRequest: null,
    reminders: [
      {
        id: "rem_1",
        title: "Anniversary flowers",
        description: "",
        author: "uid_me",
        whenMs: baseNow,
        snoozeUntilMs: null,
        repeat: "None",
        priority: "High",
        notify: true,
        completed: false,
        createdAtMs: baseNow - 1000,
        updatedAtMs: baseNow - 1000,
      },
    ],
    activeOverlayView: "direct_chat",
    activeDirectChatId: "dm_open",
    activeGroupId: null,
    nowMs: baseNow + 2000,
  });

  // Only partner_invite + due reminder fire (not muted chat or already-open chat)
  assert.deepEqual(
    res.alerts.map((a) => a.kind),
    ["partner_invite", "reminder"]
  );
});
