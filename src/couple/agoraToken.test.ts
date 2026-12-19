import test from "node:test";
import assert from "node:assert/strict";
import {
  deriveAgoraChannelName,
  validateAgoraAppId,
  validateAgoraChannelName,
} from "./agoraChannel";
import { buildAgoraRtcToken } from "./agoraToken";

const SAMPLE_APP_ID = "0123456789abcdef0123456789abcdef";
const SAMPLE_CERT = "fedcba9876543210fedcba9876543210";

test("deriveAgoraChannelName sanitizes call IDs into valid Agora channels", () => {
  const ch = deriveAgoraChannelName("call/abc:123?xyz");
  assert.equal(ch, "jaanify_call_call_abc_123_xyz");
  const valid = validateAgoraChannelName(ch);
  assert.equal(valid.ok, true);
});

test("validateAgoraChannelName rejects empty, too short, or invalid characters", () => {
  assert.equal(validateAgoraChannelName("").ok, false);
  assert.equal(validateAgoraChannelName("abc").ok, false);
  assert.equal(validateAgoraChannelName("bad channel!").ok, false);
  assert.equal(validateAgoraChannelName("jaanify_call_9876").ok, true);
});

test("validateAgoraAppId enforces 32-char hexadecimal App ID", () => {
  assert.equal(validateAgoraAppId("").ok, false);
  assert.equal(validateAgoraAppId("short").ok, false);
  assert.equal(validateAgoraAppId(SAMPLE_APP_ID).ok, true);
});

test("buildAgoraRtcToken generates a signed RTC token when App Certificate is set", () => {
  const result = buildAgoraRtcToken({
    appId: SAMPLE_APP_ID,
    appCertificate: SAMPLE_CERT,
    channelName: "jaanify_call_room_1",
    uid: "firebase_uid_123",
    expireSec: 900,
  });

  assert.equal(result.appId, SAMPLE_APP_ID);
  assert.equal(result.channelName, "jaanify_call_room_1");
  assert.equal(result.uid, "firebase_uid_123");
  assert.equal(result.tokenAuthEnabled, true);
  assert.equal(typeof result.token, "string");
  assert.ok((result.token ?? "").length > 40);
  assert.ok(result.token?.startsWith("007"));
});

test("buildAgoraRtcToken returns null token in App-ID-only testing mode", () => {
  const result = buildAgoraRtcToken({
    appId: SAMPLE_APP_ID,
    appCertificate: "",
    channelName: "jaanify_call_room_2",
    uid: "firebase_uid_456",
  });

  assert.equal(result.tokenAuthEnabled, false);
  assert.equal(result.token, null);
});

test("buildAgoraRtcToken rejects missing uid or invalid channel", () => {
  assert.throws(() =>
    buildAgoraRtcToken({
      appId: SAMPLE_APP_ID,
      appCertificate: SAMPLE_CERT,
      channelName: "jaanify_call_room_3",
      uid: "",
    })
  );
  assert.throws(() =>
    buildAgoraRtcToken({
      appId: SAMPLE_APP_ID,
      appCertificate: SAMPLE_CERT,
      channelName: "bad channel",
      uid: "user_1",
    })
  );
});
