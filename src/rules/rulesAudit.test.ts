import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { RELEASE_FLAGS } from "../config/releaseFlags";

const ROOT = path.resolve(import.meta.dirname, "../..");
const rulesSource = fs.readFileSync(path.join(ROOT, "firestore.rules"), "utf8");
const blueprint = JSON.parse(fs.readFileSync(path.join(ROOT, "firebase-blueprint.json"), "utf8")) as {
  firestore: Record<string, unknown>;
};

test("release build flags enable phone auth, real WebRTC calls, voice notes, and premium partner plans", () => {
  assert.equal(RELEASE_FLAGS.enableCalls, true);
  assert.equal(RELEASE_FLAGS.enableVoiceNotes, true);
  assert.equal(RELEASE_FLAGS.enablePhoneAuth, true);
  assert.equal(RELEASE_FLAGS.enablePremium, true);
});

test("firestore.rules enforces member-only access on groupChats and their messages", () => {
  assert.match(
    rulesSource,
    /match\s+\/groupChats\/\{groupId\}[\s\S]*?request\.auth\.uid in resource\.data\.memberUids/
  );
  assert.match(
    rulesSource,
    /match\s+\/groupChats\/\{groupId\}[\s\S]*?match\s+\/messages\/\{messageId\}[\s\S]*?memberUids/
  );
});

test("firestore.rules starts with rules_version 2 and default-deny safety net", () => {
  assert.match(rulesSource, /rules_version\s*=\s*'2'/);
  assert.match(rulesSource, /match\s+\/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
});

test("firestore.rules enforces active couple membership for all shared subcollections and blocks outsiders", () => {
  assert.match(rulesSource, /function isActiveCoupleMember\(coupleId\)/);
  assert.match(rulesSource, /coupleDoc\(coupleId\)\.data\.active == true/);
  for (const sub of ["messages", "dates", "memories", "wishlist", "goals", "notes"]) {
    assert.match(
      rulesSource,
      new RegExp(`match\\s+/${sub}/\\{\\w+\\}[\\s\\S]*?isActiveCoupleMember\\(coupleId\\)`),
      `Expected ${sub} subcollection to enforce isActiveCoupleMember(coupleId)`
    );
  }
});

test("firestore.rules keeps private reminders owner-only and billing entitlements non-writable by clients", () => {
  assert.match(
    rulesSource,
    /match\s+\/couplePersonal\/\{uid\}\/reminders\/\{reminderId\}[\s\S]*?request\.auth\.uid == uid/
  );
  assert.match(
    rulesSource,
    /match\s+\/coupleEntitlements\/\{uid\}[\s\S]*?allow list, create, update, delete: if false;/
  );
  assert.match(
    rulesSource,
    /match\s+\/coupleProfiles\/\{uid\}[\s\S]*?existing\(\)\.shared == true && isActivePartnerOf\(uid\)/
  );
});

test("firestore.rules prevents client KYC self-approval and restricts KYC approvals to verified admin", () => {
  assert.match(rulesSource, /function isAdmin\(\)/);
  assert.match(
    rulesSource,
    /match\s+\/userVerifications\/\{uid\}[\s\S]*?allow list:\s*if isAdmin\(\);[\s\S]*?incoming\(\)\.status == 'pending'/
  );
  assert.match(
    rulesSource,
    /match\s+\/userDirectory\/\{uid\}[\s\S]*?allow update:\s*if isAdmin\(\)/
  );
});

test("every top-level collection family in firebase-blueprint.json is secured in firestore.rules", () => {
  const roots = new Set(
    Object.keys(blueprint.firestore).map((collectionPath) => collectionPath.split("/")[1])
  );
  for (const rootCollection of roots) {
    assert.match(
      rulesSource,
      new RegExp(`match\\s+/${rootCollection}/`),
      `Blueprint collection /${rootCollection} must have an explicit match block in firestore.rules`
    );
  }
});

