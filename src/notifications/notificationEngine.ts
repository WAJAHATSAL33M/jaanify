import type {
  CallRecord,
  DirectChat,
  GroupChat,
  IncomingInvite,
  PartnerMessage,
  PersonalReminder,
  SeparationRequest,
  UserPrivacySettings,
} from "../couple/model";

export type NotificationKind =
  | "incoming_call"
  | "direct_message"
  | "group_message"
  | "partner_message"
  | "partner_invite"
  | "separation_request"
  | "reminder";

export type NotificationRouteTarget =
  | { kind: "incoming_call"; callId: string }
  | { kind: "direct_chat"; chatId: string }
  | { kind: "group_chat"; groupId: string }
  | { kind: "partner_chat" }
  | { kind: "notifications" }
  | { kind: "separation" }
  | { kind: "reminders" };

export interface JaanifyAlertItem {
  id: string;
  tag: string;
  kind: NotificationKind;
  title: string;
  body: string;
  requireInteraction?: boolean;
  vibrate?: number[];
  target: NotificationRouteTarget;
  createdAtMs: number;
}

export interface AlertSnapshotState {
  initialized: boolean;
  seenCallIds: Set<string>;
  directUnreadByChat: Record<string, number>;
  directLastTextByChat: Record<string, string>;
  groupUnreadByGroup: Record<string, number>;
  groupLastTextByGroup: Record<string, string>;
  lastPartnerMessageId: string | null;
  seenInviteSenderUids: Set<string>;
  seenSeparationId: string | null;
  notifiedReminderIds: Set<string>;
}

export function createInitialAlertSnapshotState(): AlertSnapshotState {
  return {
    initialized: false,
    seenCallIds: new Set<string>(),
    directUnreadByChat: {},
    directLastTextByChat: {},
    groupUnreadByGroup: {},
    groupLastTextByGroup: {},
    lastPartnerMessageId: null,
    seenInviteSenderUids: new Set<string>(),
    seenSeparationId: null,
    notifiedReminderIds: new Set<string>(),
  };
}

export interface DiffIncomingAlertsInput {
  currentUid: string;
  privacySettings: UserPrivacySettings;
  calls: CallRecord[];
  directChats: DirectChat[];
  groupChats: GroupChat[];
  partnerMessages: PartnerMessage[] | undefined;
  partnerDisplayName: string;
  incomingInvites: IncomingInvite[];
  separationRequest: SeparationRequest | null;
  reminders: PersonalReminder[];
  activeOverlayView: string;
  activeDirectChatId: string | null;
  activeGroupId: string | null;
  nowMs?: number;
}

function summarizeMessagePreview(text: string): string {
  const clean = text.trim();
  if (!clean) return "Sent a new message";
  return clean.length > 90 ? `${clean.slice(0, 87)}...` : clean;
}

/**
 * Pure state-diff engine converting Firestore realtime snapshots into discrete,
 * deduplicated popup alerts without ever flooding historical items on initial sign-in.
 */
export function diffIncomingAlerts(
  prev: AlertSnapshotState,
  input: DiffIncomingAlertsInput
): { next: AlertSnapshotState; alerts: JaanifyAlertItem[] } {
  const nowMs = input.nowMs ?? Date.now();
  const alerts: JaanifyAlertItem[] = [];
  const next: AlertSnapshotState = {
    initialized: true,
    seenCallIds: new Set(prev.seenCallIds),
    directUnreadByChat: { ...prev.directUnreadByChat },
    directLastTextByChat: { ...prev.directLastTextByChat },
    groupUnreadByGroup: { ...prev.groupUnreadByGroup },
    groupLastTextByGroup: { ...prev.groupLastTextByGroup },
    lastPartnerMessageId: prev.lastPartnerMessageId,
    seenInviteSenderUids: new Set(prev.seenInviteSenderUids),
    seenSeparationId: prev.seenSeparationId,
    notifiedReminderIds: new Set(prev.notifiedReminderIds),
  };

  // 1. Incoming Calls (fires even on initial snapshot if ringing recently within 2 minutes)
  for (const call of input.calls) {
    const isIncomingRinging =
      call.status === "ringing" &&
      call.callerUid !== input.currentUid &&
      (call.calleeUid === input.currentUid || call.participants.includes(input.currentUid)) &&
      (call.createdAtMs === null || nowMs - call.createdAtMs < 120_000);

    if (isIncomingRinging && !next.seenCallIds.has(call.id)) {
      next.seenCallIds.add(call.id);
      if (input.privacySettings.callAlerts) {
        const callerTitle = call.isGroupCall
          ? call.groupName || call.callerName || "Group Call"
          : call.callerName || "Incoming Call";
        alerts.push({
          id: `call-${call.id}`,
          tag: `jaanify-call-${call.id}`,
          kind: "incoming_call",
          title: callerTitle,
          body: `Incoming ${call.isGroupCall ? "group " : ""}${call.callType} call`,
          requireInteraction: true,
          vibrate: [300, 160, 300, 160, 420],
          target: { kind: "incoming_call", callId: call.id },
          createdAtMs: nowMs,
        });
      }
    }
  }

  // 2. Direct Chat unread increases (skip historical baseline on first hydration)
  for (const chat of input.directChats) {
    const unread = chat.unreadBy[input.currentUid] ?? 0;
    const prevUnread = prev.directUnreadByChat[chat.id] ?? 0;
    const prevText = prev.directLastTextByChat[chat.id] ?? "";
    const isMuted = (chat.mutedBy ?? []).includes(input.currentUid);
    const isViewing =
      input.activeOverlayView === "direct_chat" && input.activeDirectChatId === chat.id;

    if (
      prev.initialized &&
      input.privacySettings.chatAlerts &&
      !isMuted &&
      !isViewing &&
      unread > 0 &&
      (unread > prevUnread || (chat.lastMessageText && chat.lastMessageText !== prevText)) &&
      chat.lastMessageAuthor !== input.currentUid
    ) {
      const otherUid = chat.participants.find((id) => id !== input.currentUid) ?? "";
      const senderName = (otherUid && chat.participantNames[otherUid]) || "New message";
      alerts.push({
        id: `dm-${chat.id}-${unread}-${nowMs}`,
        tag: `jaanify-dm-${chat.id}`,
        kind: "direct_message",
        title: senderName,
        body: summarizeMessagePreview(chat.lastMessageText),
        vibrate: [140, 80, 140],
        target: { kind: "direct_chat", chatId: chat.id },
        createdAtMs: nowMs,
      });
    }

    next.directUnreadByChat[chat.id] = unread;
    next.directLastTextByChat[chat.id] = chat.lastMessageText;
  }

  // 3. Group Chat unread increases
  for (const group of input.groupChats) {
    const unread = group.unreadBy[input.currentUid] ?? 0;
    const prevUnread = prev.groupUnreadByGroup[group.id] ?? 0;
    const prevText = prev.groupLastTextByGroup[group.id] ?? "";
    const isMuted = (group.mutedBy ?? []).includes(input.currentUid);
    const isViewing =
      input.activeOverlayView === "group_chat" && input.activeGroupId === group.id;

    if (
      prev.initialized &&
      input.privacySettings.chatAlerts &&
      !isMuted &&
      !isViewing &&
      unread > 0 &&
      (unread > prevUnread || (group.lastMessageText && group.lastMessageText !== prevText)) &&
      group.lastMessageAuthor !== input.currentUid
    ) {
      const senderLabel = group.lastMessageAuthorName
        ? `${group.lastMessageAuthorName} in ${group.name}`
        : group.name;
      alerts.push({
        id: `grp-${group.id}-${unread}-${nowMs}`,
        tag: `jaanify-grp-${group.id}`,
        kind: "group_message",
        title: senderLabel,
        body: summarizeMessagePreview(group.lastMessageText),
        vibrate: [140, 80, 140],
        target: { kind: "group_chat", groupId: group.id },
        createdAtMs: nowMs,
      });
    }

    next.groupUnreadByGroup[group.id] = unread;
    next.groupLastTextByGroup[group.id] = group.lastMessageText;
  }

  // 4. Partner Chat messages
  if (input.partnerMessages && input.partnerMessages.length > 0) {
    const newest = input.partnerMessages[input.partnerMessages.length - 1];
    const isViewingPartner = input.activeOverlayView === "partner_chat";
    if (
      prev.initialized &&
      prev.lastPartnerMessageId !== null &&
      newest.id !== prev.lastPartnerMessageId &&
      newest.author !== input.currentUid &&
      !newest.deletedForEveryone &&
      input.privacySettings.chatAlerts &&
      !isViewingPartner
    ) {
      const bodyText = newest.text
        ? summarizeMessagePreview(newest.text)
        : newest.audioUrl
          ? "Sent a voice note"
          : "Sent a photo";
      alerts.push({
        id: `partner-msg-${newest.id}`,
        tag: "jaanify-partner-chat",
        kind: "partner_message",
        title: input.partnerDisplayName || "Partner",
        body: bodyText,
        vibrate: [160, 80, 160],
        target: { kind: "partner_chat" },
        createdAtMs: nowMs,
      });
    }
    next.lastPartnerMessageId = newest.id;
  } else if (
    input.partnerMessages &&
    input.partnerMessages.length === 0 &&
    prev.lastPartnerMessageId === null
  ) {
    next.lastPartnerMessageId = "__empty__";
  }

  // 5. Partner invitations
  for (const invite of input.incomingInvites) {
    if (!next.seenInviteSenderUids.has(invite.senderUid)) {
      next.seenInviteSenderUids.add(invite.senderUid);
      if (prev.initialized && input.privacySettings.partnerAlerts) {
        alerts.push({
          id: `invite-${invite.senderUid}`,
          tag: `jaanify-invite-${invite.senderUid}`,
          kind: "partner_invite",
          title: "New Partner Invitation",
          body: "Someone invited you to connect in Jaanify Couple Space.",
          vibrate: [180, 90, 180],
          target: { kind: "notifications" },
          createdAtMs: nowMs,
        });
      }
    }
  }

  // 6. Separation requests from partner
  if (
    input.separationRequest &&
    input.separationRequest.status === "pending" &&
    input.separationRequest.requestedBy !== input.currentUid
  ) {
    const sepKey = `${input.separationRequest.coupleId}:${input.separationRequest.createdAtMs ?? 0}`;
    if (next.seenSeparationId !== sepKey) {
      next.seenSeparationId = sepKey;
      if (prev.initialized && input.privacySettings.partnerAlerts) {
        alerts.push({
          id: `sep-${sepKey}`,
          tag: "jaanify-separation",
          kind: "separation_request",
          title: "Partner Separation Request",
          body: "Your partner requested mutual separation review.",
          requireInteraction: true,
          vibrate: [220, 100, 220],
          target: { kind: "separation" },
          createdAtMs: nowMs,
        });
      }
    }
  }

  // 7. Due Personal Reminders
  for (const rem of input.reminders) {
    const triggerMs = rem.snoozeUntilMs ?? rem.whenMs;
    if (
      !rem.completed &&
      rem.notify &&
      triggerMs <= nowMs &&
      nowMs - triggerMs < 60 * 60 * 1000 &&
      !next.notifiedReminderIds.has(rem.id)
    ) {
      next.notifiedReminderIds.add(rem.id);
      if (prev.initialized) {
        alerts.push({
          id: `rem-${rem.id}`,
          tag: `jaanify-rem-${rem.id}`,
          kind: "reminder",
          title: "Reminder Due",
          body: summarizeMessagePreview(rem.title),
          vibrate: [180, 90, 180],
          target: { kind: "reminders" },
          createdAtMs: nowMs,
        });
      }
    }
  }

  return { next, alerts };
}
