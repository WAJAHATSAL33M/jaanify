const { initializeApp } = require("firebase-admin/app");
const { FieldValue, Timestamp, getFirestore } = require("firebase-admin/firestore");
const { getMessaging } = require("firebase-admin/messaging");
const { setGlobalOptions } = require("firebase-functions/v2");
const { onDocumentCreated, onDocumentWritten } = require("firebase-functions/v2/firestore");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const functionsV1 = require("firebase-functions/v1");

const REGION = "asia-northeast1";
const NOTIFICATION_CHANNEL = "jaanify_alerts";
const INVALID_TOKEN_CODES = new Set([
  "messaging/invalid-registration-token",
  "messaging/registration-token-not-registered",
]);

setGlobalOptions({ region: REGION, maxInstances: 10 });
initializeApp();

const db = getFirestore();

function text(value, fallback = "") {
  return typeof value === "string" ? value.trim() : fallback;
}

function truncate(value, limit = 100) {
  const clean = text(value);
  return clean.length > limit ? `${clean.slice(0, limit - 3)}...` : clean;
}

function messageBody(message) {
  if (text(message.text)) return truncate(message.text);
  if (message.audioUrl) return "Sent a voice message";
  if (message.imageUrl) return "Sent a photo";
  return "Sent you a message";
}

function unique(values) {
  return [...new Set(values.filter((value) => typeof value === "string" && value))];
}

async function settingEnabled(uid, key) {
  const settings = await db.doc(`userSettings/${uid}`).get();
  return settings.data()?.[key] !== false;
}

async function sendToUsers(userIds, { title, body, target, setting, highPriority = false }) {
  const recipients = unique(userIds);
  const enabled = await Promise.all(
    recipients.map(async (uid) => ({
      uid,
      enabled: !setting || (await settingEnabled(uid, setting)),
    }))
  );
  const tokenSnapshots = await Promise.all(
    enabled
      .filter((recipient) => recipient.enabled)
      .map(({ uid }) => db.collection(`pushTokens/${uid}/devices`).get())
  );
  const tokenDocuments = tokenSnapshots.flatMap((snapshot) =>
    snapshot.docs.map((document) => ({ document, token: document.get("token") }))
  ).filter(({ token }) => typeof token === "string" && token);

  for (let offset = 0; offset < tokenDocuments.length; offset += 500) {
    const batch = tokenDocuments.slice(offset, offset + 500);
    const response = await getMessaging().sendEachForMulticast({
      tokens: batch.map(({ token }) => token),
      notification: { title: truncate(title, 80), body: truncate(body, 180) },
      data: { target: JSON.stringify(target) },
      android: {
        priority: highPriority ? "high" : "normal",
        notification: {
          channelId: NOTIFICATION_CHANNEL,
          icon: "ic_stat_jaanify",
          color: "#E30076",
          sound: "default",
        },
      },
    });

    const cleanup = db.batch();
    let hasStaleTokens = false;
    response.responses.forEach((result, index) => {
      if (result.success || !INVALID_TOKEN_CODES.has(result.error?.code ?? "")) return;
      cleanup.delete(batch[index].document.ref);
      hasStaleTokens = true;
    });
    if (hasStaleTokens) await cleanup.commit();
  }
}

async function notifyDirectMessage(chatId, message) {
  const chatRef = db.doc(`directChats/${chatId}`);
  const chatSnapshot = await chatRef.get();
  if (!chatSnapshot.exists) return;
  const chat = chatSnapshot.data();
  const author = text(message.author);
  const muted = new Set(Array.isArray(chat.mutedBy) ? chat.mutedBy : []);
  const recipients = (Array.isArray(chat.participants) ? chat.participants : [])
    .filter((uid) => uid !== author && !muted.has(uid));
  await sendToUsers(recipients, {
    title: text(chat.participantNames?.[author], "New message"),
    body: messageBody(message),
    target: { kind: "direct_chat", chatId },
    setting: "chatAlerts",
  });
}

async function notifyGroupMessage(groupId, message) {
  const groupRef = db.doc(`groupChats/${groupId}`);
  const groupSnapshot = await groupRef.get();
  if (!groupSnapshot.exists) return;
  const group = groupSnapshot.data();
  const author = text(message.author);
  const muted = new Set(Array.isArray(group.mutedBy) ? group.mutedBy : []);
  const recipients = (Array.isArray(group.memberUids) ? group.memberUids : [])
    .filter((uid) => uid !== author && !muted.has(uid));
  const sender = text(message.authorName || group.memberNames?.[author], "New message");
  await sendToUsers(recipients, {
    title: `${sender} in ${text(group.name, "Group chat")}`,
    body: messageBody(message),
    target: { kind: "group_chat", groupId },
    setting: "chatAlerts",
  });
}

async function notifyPartnerMessage(coupleId, message) {
  const coupleSnapshot = await db.doc(`couples/${coupleId}`).get();
  if (!coupleSnapshot.exists || coupleSnapshot.data()?.active === false) return;
  const couple = coupleSnapshot.data();
  const author = text(message.author);
  const recipients = [couple.first, couple.second].filter((uid) => uid && uid !== author);
  await sendToUsers(recipients, {
    title: text(message.authorName, "Your partner"),
    body: messageBody(message),
    target: { kind: "partner_chat" },
    setting: "chatAlerts",
  });
}

exports.pushDirectMessages = onDocumentCreated(
  `directChats/{chatId}/messages/{messageId}`,
  async (event) => {
    const message = event.data?.data();
    if (message) await notifyDirectMessage(event.params.chatId, message);
  }
);

exports.pushGroupMessages = onDocumentCreated(
  `groupChats/{groupId}/messages/{messageId}`,
  async (event) => {
    const message = event.data?.data();
    if (message) await notifyGroupMessage(event.params.groupId, message);
  }
);

exports.pushPartnerMessages = onDocumentCreated(
  `couples/{coupleId}/messages/{messageId}`,
  async (event) => {
    const message = event.data?.data();
    if (message) await notifyPartnerMessage(event.params.coupleId, message);
  }
);

exports.pushIncomingCalls = onDocumentCreated("calls/{callId}", async (event) => {
  const call = event.data?.data();
  if (!call || call.status !== "ringing") return;
  const recipients = (Array.isArray(call.participants) ? call.participants : [])
    .filter((uid) => uid !== call.callerUid);
  const label = call.isGroupCall
    ? text(call.groupName, "Group")
    : text(call.callerName, "Jaanify contact");
  await sendToUsers(recipients, {
    title: `Incoming ${call.callType === "video" ? "video" : "voice"} call`,
    body: `${label} is calling`,
    target: { kind: "incoming_call", callId: event.params.callId },
    setting: "callAlerts",
    highPriority: true,
  });
});

exports.pushPartnerInvitations = onDocumentCreated(
  "coupleInvites/{recipientUid}/incoming/{senderUid}",
  async (event) => {
    await sendToUsers([event.params.recipientUid], {
      title: "New Partner Invitation",
      body: "Someone invited you to connect in Jaanify Couple Space.",
      target: { kind: "notifications" },
      setting: "partnerAlerts",
    });
  }
);

exports.pushSeparationRequests = onDocumentWritten(
  "couples/{coupleId}/separation/current",
  async (event) => {
    const request = event.data?.after.data();
    if (!request || request.status !== "pending") return;
    const previous = event.data?.before.data();
    if (
      previous?.status === "pending" &&
      previous?.createdAt?.toMillis?.() === request.createdAt?.toMillis?.()
    ) {
      return;
    }
    const coupleSnapshot = await db.doc(`couples/${event.params.coupleId}`).get();
    if (!coupleSnapshot.exists) return;
    const couple = coupleSnapshot.data();
    const recipients = [couple.first, couple.second].filter(
      (uid) => uid && uid !== request.requestedBy
    );
    await sendToUsers(recipients, {
      title: "Partner Separation Request",
      body: "Your partner requested a mutual separation review.",
      target: { kind: "separation" },
      setting: "partnerAlerts",
      highPriority: true,
    });
  }
);

exports.syncReminderPush = onDocumentWritten(
  "couplePersonal/{uid}/reminders/{reminderId}",
  async (event) => {
    const scheduleRef = db.doc(
      `pushSchedules/${event.params.uid}/reminders/${event.params.reminderId}`
    );
    const reminder = event.data?.after.data();
    if (!reminder || reminder.notify !== true || reminder.completed === true) {
      await scheduleRef.delete().catch((error) => {
        console.error("Could not remove a disabled Jaanify reminder schedule.", error);
      });
      return;
    }

    const due = reminder.snoozeUntil ?? reminder.when;
    const dueMs =
      typeof due?.toMillis === "function" ? due.toMillis() : Number(due);
    if (!Number.isFinite(dueMs)) {
      await scheduleRef.delete();
      return;
    }
    await scheduleRef.set({
      uid: event.params.uid,
      reminderId: event.params.reminderId,
      dueAt: Timestamp.fromMillis(dueMs),
    });
  }
);

exports.dispatchDueReminders = onSchedule(
  { schedule: "every 1 minutes", timeZone: "UTC", maxInstances: 1 },
  async () => {
    const now = Timestamp.now();
    const dueSchedules = await db
      .collectionGroup("reminders")
      .where("dueAt", "<=", now)
      .limit(200)
      .get();

    for (const dueSchedule of dueSchedules.docs) {
      const { uid, reminderId } = dueSchedule.data();
      if (typeof uid !== "string" || typeof reminderId !== "string") {
        await dueSchedule.ref.delete();
        continue;
      }

      try {
        const claimed = await db.runTransaction(async (transaction) => {
          const scheduleSnapshot = await transaction.get(dueSchedule.ref);
          const reminderRef = db.doc(`couplePersonal/${uid}/reminders/${reminderId}`);
          const reminderSnapshot = await transaction.get(reminderRef);
          if (!scheduleSnapshot.exists || !reminderSnapshot.exists) {
            transaction.delete(dueSchedule.ref);
            return null;
          }

          const schedule = scheduleSnapshot.data();
          const reminder = reminderSnapshot.data();
          const processingAt = schedule.processingAt?.toMillis?.() ?? 0;
          if (processingAt && now.toMillis() - processingAt < 5 * 60_000) return null;
          if (reminder.notify !== true || reminder.completed === true) {
            transaction.delete(dueSchedule.ref);
            return null;
          }

          const due = reminder.snoozeUntil ?? reminder.when;
          const dueMs = typeof due?.toMillis === "function" ? due.toMillis() : Number(due);
          if (!Number.isFinite(dueMs)) {
            transaction.delete(dueSchedule.ref);
            return null;
          }
          if (dueMs > now.toMillis()) {
            transaction.set(
              dueSchedule.ref,
              { dueAt: Timestamp.fromMillis(dueMs), processingAt: FieldValue.delete() },
              { merge: true }
            );
            return null;
          }

          transaction.update(dueSchedule.ref, { processingAt: now });
          return { body: truncate(reminder.title, 120) || "Your reminder is due" };
        });

        if (!claimed) continue;
        await sendToUsers([uid], {
          title: "Reminder Due",
          body: claimed.body,
          target: { kind: "reminders" },
        });
        await dueSchedule.ref.delete();
      } catch (error) {
        console.error("Could not dispatch a Jaanify reminder notification.", error);
        await dueSchedule.ref
          .update({ processingAt: FieldValue.delete() })
          .catch((cleanupError) => {
            console.error("Could not release the Jaanify reminder notification lock.", cleanupError);
          });
      }
    }
  }
);

exports.removeUserPushTokens = functionsV1.region(REGION).auth.user().onDelete(async (user) => {
  const uid = user.uid;
  const devices = await db.collection(`pushTokens/${uid}/devices`).get();
  if (devices.empty) return;
  const batch = db.batch();
  devices.docs.forEach((device) => batch.delete(device.ref));
  await batch.commit();
});
