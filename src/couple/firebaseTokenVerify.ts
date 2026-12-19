import crypto from "node:crypto";

export const FIREBASE_SECURE_TOKEN_CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  phoneNumber: string | null;
}

interface JwtHeader {
  alg?: unknown;
  kid?: unknown;
}

interface FirebaseJwtPayload {
  aud?: unknown;
  iss?: unknown;
  sub?: unknown;
  exp?: unknown;
  iat?: unknown;
  auth_time?: unknown;
  email?: unknown;
  email_verified?: unknown;
  phone_number?: unknown;
}

interface FirebaseTokenLookupResponse {
  users?: Array<{
    localId?: string;
    email?: string;
    emailVerified?: boolean;
    phoneNumber?: string;
  }>;
}

interface CertCacheEntry {
  certs: Record<string, string>;
  fetchedAtMs: number;
  expiresAtMs: number;
  lastForceRefreshAtMs?: number;
}

export interface VerifyFirebaseTokenOptions {
  projectId: string;
  apiKey?: string | null;
  nowMs?: number;
  fetchImpl?: typeof fetch;
  certCache?: CertCacheMap;
  onFailure?: (reason: string) => void;
}

export type CertCacheMap = Map<string, CertCacheEntry>;

const defaultCertCache: CertCacheMap = new Map();

function decodeBase64UrlJson<T>(segment: string): T | null {
  try {
    const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + "=".repeat(padLength);
    const json = Buffer.from(padded, "base64").toString("utf8");
    const parsed = JSON.parse(json) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as T) : null;
  } catch {
    return null;
  }
}

function decodeBase64UrlBuffer(segment: string): Buffer | null {
  try {
    const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
    const padLength = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + "=".repeat(padLength);
    return Buffer.from(padded, "base64");
  } catch {
    return null;
  }
}

function parseMaxAgeSeconds(cacheControl: string | null): number {
  if (!cacheControl) return 300;
  const match = cacheControl.match(/max-age\s*=\s*(\d+)/i);
  if (!match) return 300;
  const seconds = Number(match[1]);
  if (!Number.isFinite(seconds)) return 300;
  return Math.max(60, Math.min(86400, Math.floor(seconds)));
}

async function loadGoogleSecureTokenCerts(
  fetchImpl: typeof fetch,
  certCache: CertCacheMap,
  nowMs: number,
  forceRefresh = false
): Promise<Record<string, string> | null> {
  const cached = certCache.get(FIREBASE_SECURE_TOKEN_CERTS_URL);
  if (!forceRefresh && cached && cached.expiresAtMs > nowMs) {
    return cached.certs;
  }
  if (
    forceRefresh &&
    cached?.lastForceRefreshAtMs !== undefined &&
    nowMs - cached.lastForceRefreshAtMs < 10_000
  ) {
    return cached.certs;
  }

  try {
    const resp = await fetchImpl(FIREBASE_SECURE_TOKEN_CERTS_URL, { method: "GET" });
    if (!resp.ok) {
      return cached?.certs ?? null;
    }
    const payload = (await resp.json()) as unknown;
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
      return cached?.certs ?? null;
    }
    const certs: Record<string, string> = {};
    for (const [kid, pem] of Object.entries(payload)) {
      if (typeof pem === "string" && pem.includes("BEGIN ")) {
        certs[kid] = pem;
      }
    }
    if (Object.keys(certs).length === 0) {
      return cached?.certs ?? null;
    }
    const maxAgeSec = parseMaxAgeSeconds(resp.headers.get("cache-control"));
    certCache.set(FIREBASE_SECURE_TOKEN_CERTS_URL, {
      certs,
      fetchedAtMs: nowMs,
      expiresAtMs: nowMs + maxAgeSec * 1000,
      lastForceRefreshAtMs: forceRefresh ? nowMs : cached?.lastForceRefreshAtMs,
    });
    return certs;
  } catch {
    return cached?.certs ?? null;
  }
}

export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader) return null;
  const match = authHeader.trim().match(/^bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  if (!token || token.length > 8192) return null;
  return token;
}

export function verifyFirebaseJwtClaimsAndSignature(
  idToken: string,
  projectId: string,
  certs: Record<string, string>,
  nowMs = Date.now(),
  onFailure?: (reason: string) => void
): VerifiedFirebaseUser | null {
  const parts = idToken.split(".");
  if (parts.length !== 3) {
    onFailure?.("malformed_jwt");
    return null;
  }
  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  if (!encodedHeader || !encodedPayload || !encodedSignature) {
    onFailure?.("malformed_jwt");
    return null;
  }

  const header = decodeBase64UrlJson<JwtHeader>(encodedHeader);
  const payload = decodeBase64UrlJson<FirebaseJwtPayload>(encodedPayload);
  const signature = decodeBase64UrlBuffer(encodedSignature);
  if (!header || !payload || !signature) {
    onFailure?.("malformed_jwt");
    return null;
  }

  if (header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid) {
    onFailure?.("invalid_alg_or_kid");
    return null;
  }

  const pem = certs[header.kid];
  if (!pem) {
    onFailure?.("unknown_kid");
    return null;
  }

  const nowSec = Math.floor(nowMs / 1000);
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;
  if (payload.aud !== projectId) {
    onFailure?.("project_mismatch");
    return null;
  }
  if (payload.iss !== expectedIssuer) {
    onFailure?.("project_mismatch");
    return null;
  }
  if (typeof payload.sub !== "string" || !payload.sub || payload.sub.length > 128) {
    onFailure?.("invalid_sub");
    return null;
  }
  if (typeof payload.exp !== "number" || payload.exp <= nowSec - 60) {
    onFailure?.("token_expired");
    return null;
  }
  if (typeof payload.iat !== "number" || payload.iat > nowSec + 300) {
    onFailure?.("clock_skew_iat");
    return null;
  }
  if (typeof payload.auth_time === "number" && payload.auth_time > nowSec + 300) {
    onFailure?.("clock_skew_auth_time");
    return null;
  }

  try {
    const verifier = crypto.createVerify("RSA-SHA256");
    verifier.update(`${encodedHeader}.${encodedPayload}`);
    verifier.end();
    const valid = verifier.verify(pem, signature);
    if (!valid) {
      onFailure?.("bad_signature");
      return null;
    }
  } catch {
    onFailure?.("bad_signature");
    return null;
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "",
    emailVerified: Boolean(payload.email_verified),
    phoneNumber: typeof payload.phone_number === "string" ? payload.phone_number : null,
  };
}

async function verifyViaIdentityToolkit(
  idToken: string,
  apiKey: string,
  fetchImpl: typeof fetch
): Promise<VerifiedFirebaseUser | null> {
  try {
    const resp = await fetchImpl(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!resp.ok) return null;
    const payload = (await resp.json()) as FirebaseTokenLookupResponse;
    const match = payload.users?.[0];
    if (!match?.localId) return null;
    return {
      uid: match.localId,
      email: (match.email || "").trim().toLowerCase(),
      emailVerified: Boolean(match.emailVerified),
      phoneNumber: match.phoneNumber ?? null,
    };
  } catch {
    return null;
  }
}

export async function verifyFirebaseIdToken(
  authHeaderOrToken: string | undefined,
  options: VerifyFirebaseTokenOptions
): Promise<VerifiedFirebaseUser | null> {
  if (!authHeaderOrToken) {
    options.onFailure?.("missing_header");
    return null;
  }
  const trimmedInput = authHeaderOrToken.trim();
  const idToken = /^bearer\s+/i.test(trimmedInput)
    ? extractBearerToken(trimmedInput)
    : trimmedInput;
  if (!idToken || idToken.length > 8192) {
    options.onFailure?.("missing_or_oversized_token");
    return null;
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const certCache = options.certCache ?? defaultCertCache;
  const nowMs = options.nowMs ?? Date.now();
  let lastReason = "verification_failed";

  let certs = await loadGoogleSecureTokenCerts(fetchImpl, certCache, nowMs, false);
  if (certs) {
    const firstHeader = decodeBase64UrlJson<JwtHeader>(idToken.split(".")[0] || "");
    if (firstHeader && typeof firstHeader.kid === "string" && !certs[firstHeader.kid]) {
      const refreshed = await loadGoogleSecureTokenCerts(fetchImpl, certCache, nowMs, true);
      if (refreshed) certs = refreshed;
    }

    const verified = verifyFirebaseJwtClaimsAndSignature(
      idToken,
      options.projectId,
      certs,
      nowMs,
      (reason) => {
        lastReason = reason;
      }
    );
    if (verified) return verified;

    // Only reject immediately when we actually have the signing cert for the token's kid
    // or the JWT claims themselves are invalid/expired.
    if (firstHeader && typeof firstHeader.kid === "string" && certs[firstHeader.kid]) {
      options.onFailure?.(lastReason);
      return null;
    }
  } else {
    lastReason = "cert_fetch_failed";
  }

  const cleanApiKey = options.apiKey?.trim();
  if (cleanApiKey) {
    const fallbackUser = await verifyViaIdentityToolkit(idToken, cleanApiKey, fetchImpl);
    if (fallbackUser) return fallbackUser;
    options.onFailure?.(`${lastReason}_and_lookup_failed`);
    return null;
  }
  options.onFailure?.(lastReason);
  return null;
}
