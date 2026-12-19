import test from "node:test";
import assert from "node:assert/strict";
import {
  EMAIL_OTP_MAX_ATTEMPTS,
  EMAIL_OTP_RESEND_COOLDOWN_MS,
  EMAIL_OTP_TTL_MS,
  EmailOtpStore,
  generateSixDigitOtp,
  isValidSixDigitOtp,
} from "./emailOtp";

test("generateSixDigitOtp creates valid 6-digit zero-padded numeric codes", () => {
  for (let i = 0; i < 20; i++) {
    const code = generateSixDigitOtp();
    assert.equal(isValidSixDigitOtp(code), true);
    assert.equal(code.length, 6);
  }
  assert.equal(isValidSixDigitOtp("12345"), false);
  assert.equal(isValidSixDigitOtp("12345a"), false);
  assert.equal(isValidSixDigitOtp(""), false);
});

test("EmailOtpStore enforces single-use verification, resend cooldown, and TTL expiry", () => {
  const store = new EmailOtpStore("unit-test-secret");
  const t0 = 1_700_000_000_000;

  const first = store.issue("uid_1", "User@Example.com", t0, "042819");
  assert.equal(first.ok, true);
  if (!first.ok) return;
  assert.equal(first.code, "042819");

  // Cooldown blocks rapid resend
  const tooSoon = store.issue("uid_1", "user@example.com", t0 + 10_000);
  assert.equal(tooSoon.ok, false);
  if (!tooSoon.ok) assert.equal(tooSoon.status, 429);

  // Wrong code rejected with remaining attempts
  const wrong = store.verify("uid_1", "user@example.com", "999999", t0 + 5_000);
  assert.equal(wrong.ok, false);
  if (!wrong.ok) assert.equal(wrong.status, 401);

  // Correct code succeeds once
  const ok = store.verify("uid_1", "user@example.com", "042819", t0 + 6_000);
  assert.equal(ok.ok, true);

  // Replay fails because code is single-use
  const replay = store.verify("uid_1", "user@example.com", "042819", t0 + 7_000);
  assert.equal(replay.ok, false);

  // Expired code fails
  const second = store.issue("uid_2", "zara@example.com", t0, "654321");
  assert.equal(second.ok, true);
  const expired = store.verify("uid_2", "zara@example.com", "654321", t0 + EMAIL_OTP_TTL_MS + 1);
  assert.equal(expired.ok, false);
  if (!expired.ok) assert.equal(expired.status, 410);

  // Allowed resend after cooldown
  store.issue("uid_3", "hamza@example.com", t0, "111222");
  const afterCooldown = store.issue("uid_3", "hamza@example.com", t0 + EMAIL_OTP_RESEND_COOLDOWN_MS, "333444");
  assert.equal(afterCooldown.ok, true);
});

test("EmailOtpStore locks out after max incorrect attempts", () => {
  const store = new EmailOtpStore("unit-test-secret");
  const t0 = 1_700_000_000_000;
  store.issue("uid_lock", "lock@example.com", t0, "246810");

  for (let i = 0; i < EMAIL_OTP_MAX_ATTEMPTS - 1; i++) {
    const res = store.verify("uid_lock", "lock@example.com", "000000", t0 + 1_000);
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.status, 401);
  }
  const locked = store.verify("uid_lock", "lock@example.com", "000000", t0 + 2_000);
  assert.equal(locked.ok, false);
  if (!locked.ok) assert.equal(locked.status, 429);

  // Even the right code fails once locked out
  const afterLock = store.verify("uid_lock", "lock@example.com", "246810", t0 + 3_000);
  assert.equal(afterLock.ok, false);
});
