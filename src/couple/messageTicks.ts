import type { ChatMessage } from "./model";

export type MessageTickStatus = "none" | "sent" | "delivered" | "read";

/**
 * Computes WhatsApp-style delivery/read tick state for a message bubble.
 * Uses only fields permitted by Firestore rules (`createdAtMs` and `readBy`):
 * - "sent": single gray tick (pending server save)
 * - "delivered": double gray ticks (saved on server, not yet seen by recipient)
 * - "read": double blue ticks (seen by at least one recipient, when read receipts are enabled)
 */
export function resolveMessageTickStatus(params: {
  message: Pick<ChatMessage, "author" | "createdAtMs" | "readBy">;
  currentUid: string;
  mode: "partner" | "direct" | "group" | "self";
  readReceiptsEnabled?: boolean;
}): MessageTickStatus {
  const { message, currentUid, mode, readReceiptsEnabled = true } = params;
  if (mode === "self" || message.author !== currentUid) {
    return "none";
  }
  if (message.createdAtMs === null) {
    return "sent";
  }
  if (readReceiptsEnabled && Array.isArray(message.readBy)) {
    const readByPeer = message.readBy.some((uid) => Boolean(uid) && uid !== currentUid);
    if (readByPeer) {
      return "read";
    }
  }
  return "delivered";
}

/**
 * Returns IDs of peer messages that the current user has not yet marked as read.
 */
export function getUnreadPeerMessageIds(
  messages: ReadonlyArray<Pick<ChatMessage, "id" | "author" | "readBy" | "createdAtMs">>,
  currentUid: string
): string[] {
  if (!currentUid) return [];
  const ids: string[] = [];
  for (const msg of messages) {
    if (msg.createdAtMs === null) continue;
    if (msg.author === currentUid) continue;
    const alreadyRead = Array.isArray(msg.readBy) && msg.readBy.includes(currentUid);
    if (!alreadyRead) {
      ids.push(msg.id);
    }
  }
  return ids;
}
