import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import {
  DeviceBindingStore,
  deriveServerScopedDeviceKey,
  normalizeDeviceHash,
  ONE_ACCOUNT_PER_DEVICE_MESSAGE,
} from "./deviceLock.ts";

function sha(label: string): string {
  return createHash("sha256").update(label).digest("hex");
}

test("normalizeDeviceHash accepts only 64-character lowercase hex SHA-256 values", () => {
  const valid = sha("phone-1");
  assert.equal(normalizeDeviceHash(valid.toUpperCase()), valid);
  assert.equal(normalizeDeviceHash(`  ${valid}  `), valid);
  assert.equal(normalizeDeviceHash("short"), null);
  assert.equal(normalizeDeviceHash("00:1A:2B:3C:4D:5E"), null);
  assert.equal(normalizeDeviceHash(null), null);
});

test("DeviceBindingStore allows first account on a device, re-login for same account, and blocks a second account", () => {
  const store = new DeviceBindingStore();
  const phone1 = sha("install-id-1");

  assert.deepEqual(store.status(phone1), { bound: false });

  const first = store.claim({ deviceHash: phone1, uid: "user_a" });
  assert.equal(first.ok, true);
  if (first.ok) {
    assert.equal(first.alreadyBoundToUser, false);
    assert.equal(first.exemptAdmin, false);
  }
  assert.deepEqual(store.status(phone1), { bound: true });

  // Same user re-logging in on the same device must pass
  const relogin = store.claim({ deviceHash: phone1, uid: "user_a" });
  assert.equal(relogin.ok, true);
  if (relogin.ok) {
    assert.equal(relogin.alreadyBoundToUser, true);
  }

  // Different user trying to register/sign-in on the same device must be blocked
  const second = store.claim({ deviceHash: phone1, uid: "user_b" });
  assert.equal(second.ok, false);
  if (!second.ok) {
    assert.equal(second.status, 409);
    assert.equal(second.error, ONE_ACCOUNT_PER_DEVICE_MESSAGE);
  }
});

test("DeviceBindingStore exempts verified admins and allows same user on a new device", () => {
  const store = new DeviceBindingStore();
  const phone1 = sha("install-id-1");
  const phone2 = sha("install-id-2");

  store.claim({ deviceHash: phone1, uid: "user_a" });

  // Admin can still sign in for testing without overwriting user_a's binding
  const adminCheck = store.claim({ deviceHash: phone1, uid: "admin_uid", exemptAdmin: true });
  assert.equal(adminCheck.ok, true);
  if (adminCheck.ok) {
    assert.equal(adminCheck.exemptAdmin, true);
  }
  assert.equal(store.get(phone1)?.uid, "user_a");

  // user_a upgrades phone and logs into their existing account on phone2
  const newPhone = store.claim({ deviceHash: phone2, uid: "user_a" });
  assert.equal(newPhone.ok, true);
  assert.equal(store.get(phone2)?.uid, "user_a");
});

test("DeviceBindingStore releases binding on account deletion and supports admin reset", () => {
  const store = new DeviceBindingStore();
  const phone1 = sha("install-id-1");
  const phone2 = sha("install-id-2");

  store.claim({ deviceHash: phone1, uid: "user_a" });
  const released = store.releaseForUser("user_a");
  assert.deepEqual(released, [phone1]);
  assert.deepEqual(store.status(phone1), { bound: false });

  // After account deletion, a new account can now register on phone1
  const nextClaim = store.claim({ deviceHash: phone1, uid: "user_b" });
  assert.equal(nextClaim.ok, true);

  // Admin reset frees a single device
  store.claim({ deviceHash: phone2, uid: "user_c" });
  assert.equal(store.resetDevice(phone2), true);
  assert.equal(store.resetDevice(phone2), false);
  assert.deepEqual(store.status(phone2), { bound: false });
});

test("deriveServerScopedDeviceKey deterministically scopes hashes when a pepper is set", () => {
  const raw = sha("install-id-9");
  assert.equal(deriveServerScopedDeviceKey(raw, ""), raw);
  const scopedA = deriveServerScopedDeviceKey(raw, "secret-pepper-1");
  const scopedB = deriveServerScopedDeviceKey(raw, "secret-pepper-1");
  const scopedC = deriveServerScopedDeviceKey(raw, "secret-pepper-2");
  assert.equal(scopedA, scopedB);
  assert.notEqual(scopedA, raw);
  assert.notEqual(scopedA, scopedC);
  assert.equal(scopedA.length, 64);
});
