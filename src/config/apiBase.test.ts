import assert from "node:assert/strict";
import test from "node:test";
import { isAllowedApiOrigin, normalizeApiBaseUrl, resolveApiUrl } from "./apiBase.ts";

test("normalizeApiBaseUrl strips trailing slashes and rejects unsafe protocols", () => {
  assert.equal(normalizeApiBaseUrl("https://api.jaanify.app/"), "https://api.jaanify.app");
  assert.equal(normalizeApiBaseUrl("https://api.jaanify.app/v1///"), "https://api.jaanify.app/v1");
  assert.equal(normalizeApiBaseUrl("javascript:alert(1)"), "");
  assert.equal(normalizeApiBaseUrl(""), "");
});

test("resolveApiUrl stays relative on web and prefixes VITE_API_BASE_URL for native builds", () => {
  assert.equal(resolveApiUrl("/api/agora/token", ""), "/api/agora/token");
  assert.equal(
    resolveApiUrl("/api/agora/token", "https://jaanify-prod.run.app/"),
    "https://jaanify-prod.run.app/api/agora/token"
  );
  assert.equal(
    resolveApiUrl("api/billing/plans", "https://jaanify-prod.run.app"),
    "https://jaanify-prod.run.app/api/billing/plans"
  );
});

test("isAllowedApiOrigin accepts Capacitor native origins and configured APP_URL only", () => {
  assert.equal(isAllowedApiOrigin("https://localhost"), true);
  assert.equal(isAllowedApiOrigin("capacitor://localhost"), true);
  assert.equal(
    isAllowedApiOrigin("https://jaanify-prod.run.app", {
      appUrl: "https://jaanify-prod.run.app/some/path",
    }),
    true
  );
  assert.equal(
    isAllowedApiOrigin("https://admin.jaanify.app", {
      extraOrigins: "https://partner.jaanify.app, https://admin.jaanify.app/",
    }),
    true
  );
  assert.equal(
    isAllowedApiOrigin("https://evil.example", {
      appUrl: "https://jaanify-prod.run.app",
    }),
    false
  );
});
