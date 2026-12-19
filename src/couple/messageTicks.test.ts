import assert from "node:assert/strict";
import test from "node:test";
import { getUnreadPeerMessageIds, resolveMessageTickStatus } from "./messageTicks";

test("returns none for self chat and peer messages", () => {
  assert.equal(
    resolveMessageTickStatus({
      message: { author: "me", createdAtMs: 1000, readBy: ["me"] },
      currentUid: "me",
      mode: "self",
    }),
    "none"
  );
  assert.equal(
    resolveMessageTickStatus({
      message: { author: "peer", createdAtMs: 1000, readBy: ["peer", "me"] },
      currentUid: "me",
      mode: "direct",
    }),
    "none"
  );
});

test("returns sent (single gray tick) while message is pending server save", () => {
  assert.equal(
    resolveMessageTickStatus({
      message: { author: "me", createdAtMs: null, readBy: ["me"] },
      currentUid: "me",
      mode: "partner",
    }),
    "sent"
  );
});

test("returns delivered (double gray ticks) when saved on server but unread by peer", () => {
  assert.equal(
    resolveMessageTickStatus({
      message: { author: "me", createdAtMs: 123456, readBy: ["me"] },
      currentUid: "me",
      mode: "direct",
    }),
    "delivered"
  );
  assert.equal(
    resolveMessageTickStatus({
      message: { author: "me", createdAtMs: 123456 },
      currentUid: "me",
      mode: "partner",
    }),
    "delivered"
  );
});

test("returns read (double blue ticks) when another user is in readBy and receipts enabled", () => {
  assert.equal(
    resolveMessageTickStatus({
      message: { author: "me", createdAtMs: 123456, readBy: ["me", "partner"] },
      currentUid: "me",
      mode: "partner",
      readReceiptsEnabled: true,
    }),
    "read"
  );
  assert.equal(
    resolveMessageTickStatus({
      message: { author: "me", createdAtMs: 123456, readBy: ["me", "member_2"] },
      currentUid: "me",
      mode: "group",
      readReceiptsEnabled: false,
    }),
    "delivered"
  );
});

test("getUnreadPeerMessageIds returns only persisted unread messages from others", () => {
  const ids = getUnreadPeerMessageIds(
    [
      { id: "m1", author: "me", createdAtMs: 100, readBy: ["me"] },
      { id: "m2", author: "peer", createdAtMs: null, readBy: ["peer"] },
      { id: "m3", author: "peer", createdAtMs: 200, readBy: ["peer", "me"] },
      { id: "m4", author: "peer", createdAtMs: 300, readBy: ["peer"] },
      { id: "m5", author: "peer2", createdAtMs: 400 },
    ],
    "me"
  );
  assert.deepEqual(ids, ["m4", "m5"]);
});
