import test from "node:test";
import assert from "node:assert/strict";
import {
  buildAssetLinksStatements,
  DEFAULT_ANDROID_SHA256_FINGERPRINTS,
  normalizeAndroidPackageName,
  parseAndroidSha256Fingerprints,
  resolvePublicComplianceRoute,
} from "./playCompliance";

test("normalizeAndroidPackageName validates Java/Android package identifiers", () => {
  assert.equal(normalizeAndroidPackageName("com.jaanify.app"), "com.jaanify.app");
  assert.equal(normalizeAndroidPackageName(" com.jaanify.prod "), "com.jaanify.prod");
  assert.equal(normalizeAndroidPackageName("invalid-pkg"), "com.jaanify.app");
  assert.equal(normalizeAndroidPackageName(undefined), "com.jaanify.app");
});

test("parseAndroidSha256Fingerprints deduplicates valid 32-byte colon-separated SHA-256 hex strings", () => {
  const fp1 =
    "AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99";
  const fp2 =
    "11:22:33:44:55:66:77:88:99:00:aa:bb:cc:dd:ee:ff:11:22:33:44:55:66:77:88:99:00:aa:bb:cc:dd:ee:ff";

  const parsed = parseAndroidSha256Fingerprints(`${fp1}, bad_cert, ${fp2}, ${fp1}`);
  assert.deepEqual(parsed, [fp1, fp2.toUpperCase()]);
  assert.deepEqual(parseAndroidSha256Fingerprints("not-a-cert"), []);
});

test("buildAssetLinksStatements outputs standard Google TWA handle_all_urls relation", () => {
  const fp =
    "AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99";
  const statements = buildAssetLinksStatements("com.jaanify.app", fp);
  assert.equal(statements.length, 1);
  assert.deepEqual(statements[0], {
    relation: ["delegate_permission/common.handle_all_urls"],
    target: {
      namespace: "android_app",
      package_name: "com.jaanify.app",
      sha256_cert_fingerprints: [fp],
    },
  });
});

test("resolvePublicComplianceRoute matches login-free Google Play review URLs", () => {
  assert.equal(resolvePublicComplianceRoute("/privacy-policy"), "privacy_policy");
  assert.equal(resolvePublicComplianceRoute("/privacy/"), "privacy_policy");
  assert.equal(resolvePublicComplianceRoute("/terms-of-service"), "terms_of_service");
  assert.equal(resolvePublicComplianceRoute("/terms/"), "terms_of_service");
  assert.equal(resolvePublicComplianceRoute("/tos"), "terms_of_service");
  assert.equal(resolvePublicComplianceRoute("/payment-policy"), "payment_policy");
  assert.equal(resolvePublicComplianceRoute("/delete-account"), "delete_account");
  assert.equal(resolvePublicComplianceRoute("/account-deletion/"), "delete_account");
  assert.equal(resolvePublicComplianceRoute("/"), null);
  assert.equal(resolvePublicComplianceRoute("/chats"), null);
});

test("DEFAULT_ANDROID_SHA256_FINGERPRINTS produces valid Play Console assetlinks statement", () => {
  const statements = buildAssetLinksStatements(
    "com.jaanify.app",
    DEFAULT_ANDROID_SHA256_FINGERPRINTS
  );
  assert.equal(statements.length, 1);
  assert.equal(statements[0].target.package_name, "com.jaanify.app");
  assert.deepEqual(statements[0].target.sha256_cert_fingerprints, [
    "33:A2:85:F4:FB:63:EA:6B:FD:B6:C9:3D:8D:19:AC:99:69:0D:4A:58:9A:F1:54:B4:3C:0E:69:2D:B7:27:8C:16",
    "84:AD:E9:49:F7:93:A1:BE:B6:3B:65:A4:12:14:B5:B2:7F:74:A5:32:56:D0:A3:77:1A:36:5C:92:32:E2:A7:90",
  ]);
});
