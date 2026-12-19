import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  FIREBASE_SECURE_TOKEN_CERTS_URL,
  verifyFirebaseIdToken,
  verifyFirebaseJwtClaimsAndSignature,
} from "./firebaseTokenVerify";

const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", {
  modulusLength: 2048,
});
const publicPem = publicKey.export({ type: "spki", format: "pem" }).toString();

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function signTestJwt(
  payloadOverrides: Record<string, unknown> = {},
  headerOverrides: Record<string, unknown> = {},
  nowSec = 1_750_000_000
): string {
  const header = {
    alg: "RS256",
    kid: "kid-jaanify-1",
    typ: "JWT",
    ...headerOverrides,
  };
  const payload = {
    aud: "jaanify-prod",
    iss: "https://securetoken.google.com/jaanify-prod",
    sub: "user_abc_123",
    email: "Partner@Example.com",
    email_verified: true,
    phone_number: "+15550199",
    iat: nowSec - 10,
    auth_time: nowSec - 10,
    exp: nowSec + 3600,
    ...payloadOverrides,
  };
  const encodedHeader = toBase64Url(JSON.stringify(header));
  const encodedPayload = toBase64Url(JSON.stringify(payload));
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(`${encodedHeader}.${encodedPayload}`);
  signer.end();
  const signature = signer.sign(privateKey);
  return `${encodedHeader}.${encodedPayload}.${toBase64Url(signature)}`;
}

test("verifies a valid Firebase ID token without requiring FIREBASE_WEB_API_KEY", async () => {
  const nowSec = 1_750_000_000;
  const jwt = signTestJwt({}, {}, nowSec);
  const certCache = new Map();
  let certFetchCount = 0;

  const mockFetch = (async (url: string | URL) => {
    assert.equal(String(url), FIREBASE_SECURE_TOKEN_CERTS_URL);
    certFetchCount += 1;
    return new Response(JSON.stringify({ "kid-jaanify-1": publicPem }), {
      status: 200,
      headers: { "cache-control": "public, max-age=3600" },
    });
  }) as typeof fetch;

  const user = await verifyFirebaseIdToken(`Bearer ${jwt}`, {
    projectId: "jaanify-prod",
    apiKey: undefined,
    nowMs: nowSec * 1000,
    fetchImpl: mockFetch,
    certCache,
  });

  assert.deepEqual(user, {
    uid: "user_abc_123",
    email: "partner@example.com",
    emailVerified: true,
    phoneNumber: "+15550199",
  });
  assert.equal(certFetchCount, 1);

  // Subsequent verification hits cache without fetching certs again
  const cachedUser = await verifyFirebaseIdToken(`Bearer ${jwt}`, {
    projectId: "jaanify-prod",
    nowMs: (nowSec + 60) * 1000,
    fetchImpl: mockFetch,
    certCache,
  });
  assert.equal(cachedUser?.uid, "user_abc_123");
  assert.equal(certFetchCount, 1);
});

test("rejects expired, wrong-project, wrong-alg, and tampered Firebase tokens", () => {
  const nowSec = 1_750_000_000;
  const certs = { "kid-jaanify-1": publicPem };

  const expired = signTestJwt({ exp: nowSec - 120 }, {}, nowSec);
  assert.equal(
    verifyFirebaseJwtClaimsAndSignature(expired, "jaanify-prod", certs, nowSec * 1000),
    null
  );

  const wrongAud = signTestJwt({ aud: "other-app" }, {}, nowSec);
  assert.equal(
    verifyFirebaseJwtClaimsAndSignature(wrongAud, "jaanify-prod", certs, nowSec * 1000),
    null
  );

  const wrongIss = signTestJwt({ iss: "https://securetoken.google.com/other-app" }, {}, nowSec);
  assert.equal(
    verifyFirebaseJwtClaimsAndSignature(wrongIss, "jaanify-prod", certs, nowSec * 1000),
    null
  );

  const noneAlg = signTestJwt({}, { alg: "none" }, nowSec);
  assert.equal(
    verifyFirebaseJwtClaimsAndSignature(noneAlg, "jaanify-prod", certs, nowSec * 1000),
    null
  );

  const valid = signTestJwt({}, {}, nowSec);
  const [h, p, s] = valid.split(".");
  const tamperedPayload = toBase64Url(
    JSON.stringify({
      aud: "jaanify-prod",
      iss: "https://securetoken.google.com/jaanify-prod",
      sub: "hijacked_admin",
      iat: nowSec - 10,
      exp: nowSec + 3600,
    })
  );
  assert.equal(
    verifyFirebaseJwtClaimsAndSignature(`${h}.${tamperedPayload}.${s}`, "jaanify-prod", certs, nowSec * 1000),
    null
  );
});

test("refreshes certs on unseen kid and falls back to Identity Toolkit when certs fail", async () => {
  const nowSec = 1_750_000_000;
  const jwtNewKid = signTestJwt({}, { kid: "kid-jaanify-2" }, nowSec);
  const certCache = new Map();
  let callIndex = 0;

  const rotatingFetch = (async () => {
    callIndex += 1;
    if (callIndex === 1) {
      return new Response(JSON.stringify({ "kid-jaanify-1": publicPem }), { status: 200 });
    }
    return new Response(JSON.stringify({ "kid-jaanify-2": publicPem }), { status: 200 });
  }) as typeof fetch;

  const verifiedRotated = await verifyFirebaseIdToken(`Bearer ${jwtNewKid}`, {
    projectId: "jaanify-prod",
    nowMs: (nowSec + 20) * 1000,
    fetchImpl: rotatingFetch,
    certCache,
  });
  assert.equal(verifiedRotated?.uid, "user_abc_123");
  assert.equal(callIndex, 2);

  // If cert endpoint fails, falls back to Identity Toolkit when apiKey is set
  const fallbackFetch = (async (url: string | URL) => {
    if (String(url).startsWith(FIREBASE_SECURE_TOKEN_CERTS_URL)) {
      return new Response("down", { status: 503 });
    }
    return new Response(
      JSON.stringify({
        users: [{ localId: "uid_fallback", email: "Admin@Jaanify.App", emailVerified: true }],
      }),
      { status: 200 }
    );
  }) as typeof fetch;

  const fallbackUser = await verifyFirebaseIdToken(`Bearer ${jwtNewKid}`, {
    projectId: "jaanify-prod",
    apiKey: "test-web-api-key",
    nowMs: nowSec * 1000,
    fetchImpl: fallbackFetch,
    certCache: new Map(),
  });
  assert.deepEqual(fallbackUser, {
    uid: "uid_fallback",
    email: "admin@jaanify.app",
    emailVerified: true,
    phoneNumber: null,
  });
});
