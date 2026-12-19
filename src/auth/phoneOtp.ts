import crypto from "node:crypto";
import { getGoogleAccessToken } from "../billing/playBilling.ts";

export const PHONE_OTP_TTL_MS = 10 * 60 * 1000;
export const PHONE_OTP_RESEND_COOLDOWN_MS = 60 * 1000;
export const PHONE_OTP_MAX_ATTEMPTS = 5;
export const PHONE_OTP_HOURLY_LIMIT_PER_NUMBER = 5;
export const PHONE_OTP_HOUR_MS = 60 * 60 * 1000;

export function generatePhoneOtpCode(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function normalizeE164Phone(raw: string | null | undefined): string {
  const cleaned = (raw ?? "").trim().replace(/[\s\-()]/g, "");
  if (cleaned.startsWith("00")) {
    return `+${cleaned.slice(2)}`;
  }
  return cleaned;
}

export function isValidE164Phone(raw: string | null | undefined): boolean {
  const normalized = normalizeE164Phone(raw);
  return /^\+[1-9]\d{6,14}$/.test(normalized);
}

export function isValidPhoneSixDigitOtp(code: string | null | undefined): boolean {
  return /^\d{6}$/.test((code ?? "").trim());
}

export function hashPhoneOtp(
  uid: string,
  phone: string,
  code: string,
  secret: string
): string {
  const payload = `${uid.trim()}:${normalizeE164Phone(phone)}:${code.trim()}`;
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

function isBlockedHostname(hostname: string): boolean {
  const host = hostname.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!host) return true;
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host === "0.0.0.0" ||
    host === "::1"
  ) {
    return true;
  }
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  if (host.startsWith("fe80:") || host.startsWith("fc") || host.startsWith("fd")) {
    return true;
  }
  return false;
}

export function validateSmsGatewayUrl(rawUrl: string | null | undefined): {
  ok: true;
  url: string;
} | {
  ok: false;
  error: string;
} {
  const clean = (rawUrl ?? "").trim();
  if (!clean) {
    return { ok: false, error: "SMS_GATEWAY_URL is empty." };
  }
  let parsed: URL;
  try {
    parsed = new URL(clean);
  } catch {
    return { ok: false, error: "SMS_GATEWAY_URL must be a valid HTTPS URL." };
  }
  if (parsed.protocol !== "https:") {
    return { ok: false, error: "SMS_GATEWAY_URL must use HTTPS." };
  }
  if (isBlockedHostname(parsed.hostname)) {
    return { ok: false, error: "SMS_GATEWAY_URL cannot point to a private or local address." };
  }
  return { ok: true, url: parsed.toString() };
}

interface StoredPhoneOtpRecord {
  uid: string;
  phone: string;
  codeHash: string;
  expiresAtMs: number;
  resendAfterMs: number;
  attempts: number;
}

export type IssuePhoneOtpResult =
  | {
      ok: true;
      phone: string;
      code: string;
      expiresInSec: number;
      resendCooldownSec: number;
    }
  | {
      ok: false;
      status: 400 | 429;
      error: string;
      retryAfterSec?: number;
    };

export type VerifyPhoneOtpResult =
  | { ok: true; phone: string }
  | { ok: false; status: 400 | 401 | 410 | 429; error: string };

export class PhoneOtpStore {
  private readonly records = new Map<string, StoredPhoneOtpRecord>();
  private readonly sendsByPhone = new Map<string, number[]>();
  private readonly secret: string;

  constructor(secret?: string) {
    this.secret = secret?.trim() || crypto.randomBytes(32).toString("hex");
  }

  private prune(nowMs: number): void {
    for (const [key, entry] of this.records.entries()) {
      if (entry.expiresAtMs <= nowMs) {
        this.records.delete(key);
      }
    }
    const cutoff = nowMs - PHONE_OTP_HOUR_MS;
    for (const [phone, timestamps] of this.sendsByPhone.entries()) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) {
        this.sendsByPhone.delete(phone);
      } else {
        this.sendsByPhone.set(phone, fresh);
      }
    }
  }

  issue(
    uid: string,
    rawPhone: string,
    nowMs = Date.now(),
    forcedCode?: string
  ): IssuePhoneOtpResult {
    const cleanUid = uid.trim();
    const phone = normalizeE164Phone(rawPhone);
    if (!cleanUid || !isValidE164Phone(phone)) {
      return {
        ok: false,
        status: 400,
        error: "Enter a valid mobile number with country code (e.g. +923001234567).",
      };
    }

    this.prune(nowMs);

    const existing = this.records.get(cleanUid);
    if (existing && existing.phone === phone && existing.resendAfterMs > nowMs) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resendAfterMs - nowMs) / 1000));
      return {
        ok: false,
        status: 429,
        retryAfterSec,
        error: `Please wait ${retryAfterSec}s before requesting another SMS code.`,
      };
    }

    const recentForPhone = this.sendsByPhone.get(phone) ?? [];
    if (recentForPhone.length >= PHONE_OTP_HOURLY_LIMIT_PER_NUMBER) {
      return {
        ok: false,
        status: 429,
        retryAfterSec: 600,
        error: "Too many SMS codes sent to this number recently. Please try again later.",
      };
    }

    const code =
      forcedCode && isValidPhoneSixDigitOtp(forcedCode) ? forcedCode : generatePhoneOtpCode();

    this.records.set(cleanUid, {
      uid: cleanUid,
      phone,
      codeHash: hashPhoneOtp(cleanUid, phone, code, this.secret),
      expiresAtMs: nowMs + PHONE_OTP_TTL_MS,
      resendAfterMs: nowMs + PHONE_OTP_RESEND_COOLDOWN_MS,
      attempts: 0,
    });
    this.sendsByPhone.set(phone, [...recentForPhone, nowMs]);

    return {
      ok: true,
      phone,
      code,
      expiresInSec: Math.floor(PHONE_OTP_TTL_MS / 1000),
      resendCooldownSec: Math.floor(PHONE_OTP_RESEND_COOLDOWN_MS / 1000),
    };
  }

  clear(uid: string): void {
    this.records.delete(uid.trim());
  }

  verify(
    uid: string,
    rawPhone: string,
    code: string,
    nowMs = Date.now()
  ): VerifyPhoneOtpResult {
    const cleanUid = uid.trim();
    const phone = normalizeE164Phone(rawPhone);
    const cleanCode = (code ?? "").trim();

    if (!isValidE164Phone(phone)) {
      return {
        ok: false,
        status: 400,
        error: "Enter a valid mobile number with country code (e.g. +923001234567).",
      };
    }
    if (!isValidPhoneSixDigitOtp(cleanCode)) {
      return {
        ok: false,
        status: 400,
        error: "Enter the 6-digit SMS verification code.",
      };
    }

    this.prune(nowMs);
    const entry = this.records.get(cleanUid);
    if (!entry || entry.phone !== phone) {
      return {
        ok: false,
        status: 410,
        error: "SMS verification code expired or not found. Request a fresh 6-digit code.",
      };
    }
    if (entry.expiresAtMs <= nowMs) {
      this.records.delete(cleanUid);
      return {
        ok: false,
        status: 410,
        error: "This 6-digit SMS code has expired. Request a new code.",
      };
    }
    if (entry.attempts >= PHONE_OTP_MAX_ATTEMPTS) {
      this.records.delete(cleanUid);
      return {
        ok: false,
        status: 429,
        error: "Too many incorrect attempts. Request a fresh 6-digit SMS code.",
      };
    }

    const expectedBuf = Buffer.from(entry.codeHash, "hex");
    const actualBuf = Buffer.from(hashPhoneOtp(cleanUid, phone, cleanCode, this.secret), "hex");
    const matched =
      expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!matched) {
      entry.attempts += 1;
      const remaining = Math.max(0, PHONE_OTP_MAX_ATTEMPTS - entry.attempts);
      if (remaining === 0) {
        this.records.delete(cleanUid);
        return {
          ok: false,
          status: 429,
          error: "Too many incorrect attempts. Request a fresh 6-digit SMS code.",
        };
      }
      return {
        ok: false,
        status: 401,
        error: `Incorrect 6-digit SMS code. ${remaining} attempt${remaining === 1 ? "" : "s"} left.`,
      };
    }

    this.records.delete(cleanUid);
    return { ok: true, phone };
  }
}

export function buildSmsOtpMessage(
  code: string,
  expiresInSec: number,
  brand = "Jaanify",
  domain?: string
): string {
  const minutes = Math.max(1, Math.round(expiresInSec / 60));
  const cleanBrand = brand.trim() || "Jaanify";
  const cleanDomain = (domain ?? "").trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  const suffix = cleanDomain ? ` @${cleanDomain} #${code}` : "";
  return `Your ${cleanBrand} verification code is ${code}. Expires in ${minutes} min. Do not share this code.${suffix}`;
}

export async function sendOtpSmsViaTwilio(input: {
  accountSid: string;
  authToken: string;
  fromNumber?: string;
  messagingServiceSid?: string;
  to: string;
  code: string;
  expiresInSec: number;
  brand?: string;
  domain?: string;
}): Promise<void> {
  const body = new URLSearchParams({
    To: input.to,
    Body: buildSmsOtpMessage(input.code, input.expiresInSec, input.brand, input.domain),
  });
  if (input.messagingServiceSid?.trim()) {
    body.set("MessagingServiceSid", input.messagingServiceSid.trim());
  } else if (input.fromNumber?.trim()) {
    body.set("From", input.fromNumber.trim());
  } else {
    throw new Error("Configure TWILIO_FROM_NUMBER or TWILIO_MESSAGING_SERVICE_SID.");
  }

  const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(
    input.accountSid.trim()
  )}/Messages.json`;
  const basicAuth = Buffer.from(`${input.accountSid.trim()}:${input.authToken.trim()}`).toString(
    "base64"
  );

  const resp = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  if (!resp.ok) {
    let message = `SMS provider rejected request (${resp.status}).`;
    try {
      const errBody = (await resp.json()) as { message?: string };
      if (errBody?.message) message = errBody.message;
    } catch {
      // Ignore non-JSON provider errors
    }
    throw new Error(message);
  }
}

export async function sendOtpSmsViaGateway(input: {
  gatewayUrl: string;
  authToken?: string;
  authHeader?: string;
  to: string;
  code: string;
  expiresInSec: number;
  brand?: string;
  domain?: string;
}): Promise<void> {
  const validated = validateSmsGatewayUrl(input.gatewayUrl);
  if (!validated.ok) {
    throw new Error(validated.error);
  }
  const message = buildSmsOtpMessage(input.code, input.expiresInSec, input.brand, input.domain);

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = input.authToken?.trim();
  if (token) {
    const headerName = input.authHeader?.trim() || "Authorization";
    headers[headerName] = headerName.toLowerCase() === "authorization" ? `Bearer ${token}` : token;
  }

  const resp = await fetch(validated.url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      to: input.to,
      message,
      code: input.code,
      expiresInSec: input.expiresInSec,
    }),
  });

  if (!resp.ok) {
    throw new Error(`Custom SMS gateway rejected request (${resp.status}).`);
  }
}

function toBase64Url(value: string | Buffer): string {
  return Buffer.from(value)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

interface ParsedServiceAccount {
  client_email: string;
  private_key: string;
}

function parseServiceAccount(rawJson: string): ParsedServiceAccount {
  const parsed = JSON.parse(rawJson) as Partial<ParsedServiceAccount>;
  if (!parsed?.client_email || !parsed?.private_key) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON is missing client_email or private_key.");
  }
  return {
    client_email: parsed.client_email,
    private_key: parsed.private_key.replace(/\\n/g, "\n"),
  };
}

/**
 * Mints a standard Firebase Custom Authentication JWT (RS256) so the Web client
 * can call `signInWithCustomToken(auth, customToken)` after verifying a custom SMS OTP.
 */
export function createFirebaseCustomToken(params: {
  uid: string;
  serviceAccountJson: string;
  claims?: Record<string, unknown>;
  nowSec?: number;
}): string {
  const uid = params.uid.trim();
  if (!uid || uid.length > 128) {
    throw new Error("Invalid Firebase UID for custom token.");
  }
  const sa = parseServiceAccount(params.serviceAccountJson);
  const iat = params.nowSec ?? Math.floor(Date.now() / 1000);
  const header = toBase64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payloadObj: Record<string, unknown> = {
    iss: sa.client_email,
    sub: sa.client_email,
    aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
    iat,
    exp: iat + 3600,
    uid,
  };
  if (params.claims && Object.keys(params.claims).length > 0) {
    payloadObj.claims = params.claims;
  }
  const payload = toBase64Url(JSON.stringify(payloadObj));
  const signingInput = `${header}.${payload}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signingInput);
  signer.end();
  const signature = toBase64Url(signer.sign(sa.private_key));
  return `${signingInput}.${signature}`;
}

export async function resolveOrCreateFirebasePhoneUser(params: {
  projectId: string;
  phoneNumber: string;
  serviceAccountJson: string;
}): Promise<{ uid: string; isNewUser: boolean }> {
  const cleanPhone = normalizeE164Phone(params.phoneNumber);
  if (!isValidE164Phone(cleanPhone)) {
    throw new Error("Invalid E.164 phone number.");
  }
  const accessToken = await getGoogleAccessToken(
    params.serviceAccountJson,
    "https://www.googleapis.com/auth/identitytoolkit"
  );
  const base = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
    params.projectId
  )}`;

  const lookupResp = await fetch(`${base}/accounts:lookup`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ phoneNumber: [cleanPhone] }),
  });

  if (lookupResp.ok) {
    const data = (await lookupResp.json().catch(() => ({}))) as {
      users?: Array<{ localId?: string }>;
    };
    const existingUid = data.users?.[0]?.localId;
    if (existingUid) {
      return { uid: existingUid, isNewUser: false };
    }
  }

  const createResp = await fetch(`${base}/accounts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ phoneNumber: cleanPhone }),
  });

  if (!createResp.ok) {
    throw new Error(`Could not create Firebase phone user (${createResp.status}).`);
  }
  const created = (await createResp.json().catch(() => ({}))) as { localId?: string };
  if (!created.localId) {
    throw new Error("Firebase did not return a user ID for the created phone account.");
  }
  return { uid: created.localId, isNewUser: true };
}

export async function markFirebasePhoneVerified(params: {
  projectId: string;
  uid: string;
  phoneNumber: string;
  serviceAccountJson: string;
}): Promise<boolean> {
  const token = await getGoogleAccessToken(
    params.serviceAccountJson,
    "https://www.googleapis.com/auth/identitytoolkit"
  );
  const endpoint = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
    params.projectId
  )}/accounts:update`;

  const resp = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      localId: params.uid,
      phoneNumber: normalizeE164Phone(params.phoneNumber),
    }),
  });
  return resp.ok;
}
