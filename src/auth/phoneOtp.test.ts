import assert from "node:assert/strict";
import crypto from "node:crypto";
import test from "node:test";
import {
  PHONE_OTP_HOURLY_LIMIT_PER_NUMBER,
  PHONE_OTP_RESEND_COOLDOWN_MS,
  PHONE_OTP_TTL_MS,
  PhoneOtpStore,
  buildSmsOtpMessage,
  createFirebaseCustomToken,
  isValidE164Phone,
  normalizeE164Phone,
  validateSmsGatewayUrl,
} from "./phoneOtp";

test("normalizes and validates E.164 phone numbers cleanly", () => {
  assert.equal(normalizeE164Phone("+92 300-123 4567"), "+923001234567");
  assert.equal(normalizeE164Phone("0092 300 1234567"), "+923001234567");
  assert.equal(isValidE164Phone("+923001234567"), true);
  assert.equal(isValidE164Phone("03001234567"), false);
  assert.equal(isValidE164Phone("+01234567"), false);
  assert.equal(isValidE164Phone("abc"), false);
});

test("validateSmsGatewayUrl enforces HTTPS and blocks private/loopback addresses", () => {
  assert.equal(validateSmsGatewayUrl("https://api.example-sms.com/v1/send").ok, true);
  assert.equal(validateSmsGatewayUrl("http://api.example-sms.com/v1/send").ok, false);
  assert.equal(validateSmsGatewayUrl("https://localhost/send").ok, false);
  assert.equal(validateSmsGatewayUrl("https://127.0.0.1/send").ok, false);
  assert.equal(validateSmsGatewayUrl("https://169.254.169.254/latest/meta-data").ok, false);
  assert.equal(validateSmsGatewayUrl("https://192.168.1.10/send").ok, false);
  assert.equal(validateSmsGatewayUrl("https://10.0.0.5/send").ok, false);
  assert.equal(validateSmsGatewayUrl("not-a-url").ok, false);
});

test("PhoneOtpStore enforces cooldown, expiry, wrong-attempt lockout, and single-use success", () => {
  const store = new PhoneOtpStore("unit-test-secret");
  const t0 = 1_700_000_000_000;

  const first = store.issue("uid_1", "+92 300 1234567", t0, "482913");
  assert.equal(first.ok, true);
  if (!first.ok) return;
  assert.equal(first.phone, "+923001234567");

  // Cooldown blocks immediate resend
  const tooSoon = store.issue("uid_1", "+923001234567", t0 + 10_000);
  assert.equal(tooSoon.ok, false);
  if (!tooSoon.ok) assert.equal(tooSoon.status, 429);

  // Wrong code counts attempts
  const wrong = store.verify("uid_1", "+923001234567", "111111", t0 + 15_000);
  assert.equal(wrong.ok, false);
  if (!wrong.ok) assert.equal(wrong.status, 401);

  // Phone mismatch rejected
  const mismatch = store.verify("uid_1", "+923009999999", "482913", t0 + 16_000);
  assert.equal(mismatch.ok, false);
  if (!mismatch.ok) assert.equal(mismatch.status, 410);

  // Correct code succeeds and consumes OTP (cannot replay)
  const ok = store.verify("uid_1", "+923001234567", "482913", t0 + 20_000);
  assert.deepEqual(ok, { ok: true, phone: "+923001234567" });
  const replay = store.verify("uid_1", "+923001234567", "482913", t0 + 21_000);
  assert.equal(replay.ok, false);

  // Expiry check
  const second = store.issue("uid_2", "+923001234568", t0, "654321");
  assert.equal(second.ok, true);
  const expired = store.verify("uid_2", "+923001234568", "654321", t0 + PHONE_OTP_TTL_MS + 1);
  assert.equal(expired.ok, false);
  if (!expired.ok) assert.equal(expired.status, 410);

  // Lockout after 5 wrong tries
  const third = store.issue("uid_3", "+923001234569", t0, "123456");
  assert.equal(third.ok, true);
  for (let i = 0; i < 4; i++) {
    const res = store.verify("uid_3", "+923001234569", "000000", t0 + i * 1000);
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.status, 401);
  }
  const locked = store.verify("uid_3", "+923001234569", "000000", t0 + 5000);
  assert.equal(locked.ok, false);
  if (!locked.ok) assert.equal(locked.status, 429);

  // Hourly limit per phone number
  let now = t0;
  for (let i = 0; i < PHONE_OTP_HOURLY_LIMIT_PER_NUMBER; i++) {
    const r = store.issue(`u_${i}`, "+923005550000", now);
    assert.equal(r.ok, true);
    now += PHONE_OTP_RESEND_COOLDOWN_MS + 1000;
  }
  const capped = store.issue("u_cap", "+923005550000", now);
  assert.equal(capped.ok, false);
  if (!capped.ok) assert.equal(capped.status, 429);
});

test("buildSmsOtpMessage uses custom brand and optional branded domain", () => {
  const plain = buildSmsOtpMessage("482913", 600, "Jaanify");
  assert.match(plain, /Jaanify/);
  assert.match(plain, /482913/);
  assert.equal(plain.includes("firebaseapp.com"), false);

  const branded = buildSmsOtpMessage("482913", 600, "Jaanify", "https://auth.jaanify.com/login");
  assert.match(branded, /@auth\.jaanify\.com #482913/);
  assert.equal(branded.includes("https://"), false);
});

test("createFirebaseCustomToken mints a valid RS256 Firebase Custom Auth JWT", () => {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });
  const serviceAccountJson = JSON.stringify({
    client_email: "firebase-adminsdk@jaanify-prod.iam.gserviceaccount.com",
    private_key: privateKey,
  });

  const nowSec = 1_700_000_000;
  const token = createFirebaseCustomToken({
    uid: "user_phone_123",
    serviceAccountJson,
    claims: { phoneVerified: true },
    nowSec,
  });

  const parts = token.split(".");
  assert.equal(parts.length, 3);
  const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
  const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));

  assert.equal(header.alg, "RS256");
  assert.equal(header.typ, "JWT");
  assert.equal(payload.iss, "firebase-adminsdk@jaanify-prod.iam.gserviceaccount.com");
  assert.equal(payload.sub, "firebase-adminsdk@jaanify-prod.iam.gserviceaccount.com");
  assert.equal(
    payload.aud,
    "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit"
  );
  assert.equal(payload.uid, "user_phone_123");
  assert.equal(payload.iat, nowSec);
  assert.equal(payload.exp, nowSec + 3600);
  assert.deepEqual(payload.claims, { phoneVerified: true });

  const verifier = crypto.createVerify("RSA-SHA256");
  verifier.update(`${parts[0]}.${parts[1]}`);
  verifier.end();
  assert.equal(verifier.verify(publicKey, Buffer.from(parts[2], "base64url")), true);
});
