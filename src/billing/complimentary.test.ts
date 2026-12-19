import test from "node:test";
import assert from "node:assert/strict";
import {
  COMPLIMENTARY_PLAN_ID,
  DEFAULT_COMPLIMENTARY_PREMIUM_EMAILS,
  evaluateComplimentaryPremium,
  parseComplimentaryEmailAllowlist,
} from "./complimentary";

test("DEFAULT_COMPLIMENTARY_PREMIUM_EMAILS includes all 16 normalized emails without duplicates", () => {
  assert.equal(DEFAULT_COMPLIMENTARY_PREMIUM_EMAILS.length, 16);
  const unique = new Set(DEFAULT_COMPLIMENTARY_PREMIUM_EMAILS);
  assert.equal(unique.size, 16);
  assert.equal(unique.has("wajahaturrehman2395@gmail.com"), true);
  assert.equal(unique.has("awanzada1410880@gmail.com"), true);
  assert.equal(unique.has("sabir034497@gmail.com"), true);
  assert.equal(unique.has("mh9482658@gmail.com"), true);
  assert.equal(unique.has("forex2542@gmail.com"), true);
  assert.equal(unique.has("aliamumtaz106@gmail.com"), true);
  assert.equal(unique.has("mgboss247@gmail.com"), true);
  assert.equal(unique.has("sm7128021@gmail.com"), true);
  assert.equal(unique.has("huzaifamutaz01@gmail.com"), true);
  assert.equal(unique.has("mkadnan89@gmail.com"), true);
  assert.equal(unique.has("jamliii0003@gmail.com"), true);
  assert.equal(unique.has("harisdesign123@gmail.com"), true);
  assert.equal(unique.has("youngseagull3@gmail.com"), true);
  assert.equal(unique.has("zahidamumtaz58@gmail.com"), true);
  assert.equal(unique.has("muhammadsaadullah093@gmail.com"), true);
  assert.equal(unique.has("ibrahimkhwn10@gmail.com"), true);
});

test("parseComplimentaryEmailAllowlist falls back to defaults and supports env override", () => {
  const fallback = parseComplimentaryEmailAllowlist("");
  assert.equal(fallback.length, 16);

  const custom = parseComplimentaryEmailAllowlist(
    "One@Example.com, two@example.com; ONE@example.com"
  );
  assert.deepEqual(custom, ["one@example.com", "two@example.com"]);
});

test("evaluateComplimentaryPremium requires both allowlist match and verified email", () => {
  const allowlist = parseComplimentaryEmailAllowlist(undefined);

  const granted = evaluateComplimentaryPremium("Huzaifamutaz01@gmail.com", true, allowlist);
  assert.equal(granted.complimentary, true);
  assert.equal(granted.emailListed, true);
  assert.equal(granted.needsEmailVerification, false);
  assert.equal(granted.planId, COMPLIMENTARY_PLAN_ID);

  const unverified = evaluateComplimentaryPremium("awanzada1410880@gmail.com", false, allowlist);
  assert.equal(unverified.complimentary, false);
  assert.equal(unverified.emailListed, true);
  assert.equal(unverified.needsEmailVerification, true);
  assert.equal(unverified.planId, null);

  const nonMember = evaluateComplimentaryPremium("stranger@gmail.com", true, allowlist);
  assert.equal(nonMember.complimentary, false);
  assert.equal(nonMember.emailListed, false);
  assert.equal(nonMember.needsEmailVerification, false);
  assert.equal(nonMember.planId, null);
});
