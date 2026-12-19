import crypto from "node:crypto";
import { getGoogleAccessToken } from "../billing/playBilling.ts";

export const EMAIL_OTP_TTL_MS = 10 * 60 * 1000;
export const EMAIL_OTP_RESEND_COOLDOWN_MS = 60 * 1000;
export const EMAIL_OTP_MAX_ATTEMPTS = 5;

export function generateSixDigitOtp(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function normalizeOtpEmail(email: string | null | undefined): string {
  return (email ?? "").trim().toLowerCase();
}

export function isValidSixDigitOtp(code: string | null | undefined): boolean {
  return /^\d{6}$/.test((code ?? "").trim());
}

export function hashEmailOtp(
  uid: string,
  email: string,
  code: string,
  secret: string
): string {
  const payload = `${uid}:${normalizeOtpEmail(email)}:${code.trim()}`;
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

interface StoredOtpRecord {
  uid: string;
  email: string;
  codeHash: string;
  expiresAtMs: number;
  resendAfterMs: number;
  attempts: number;
}

export type IssueOtpResult =
  | {
      ok: true;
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

export type VerifyOtpResult =
  | { ok: true; email: string }
  | { ok: false; status: 400 | 401 | 410 | 429; error: string };

export class EmailOtpStore {
  private readonly records = new Map<string, StoredOtpRecord>();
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
  }

  issue(uid: string, email: string, nowMs = Date.now(), forcedCode?: string): IssueOtpResult {
    const cleanUid = uid.trim();
    const cleanEmail = normalizeOtpEmail(email);
    if (!cleanUid || !cleanEmail || !cleanEmail.includes("@")) {
      return { ok: false, status: 400, error: "A valid verified account email is required." };
    }

    this.prune(nowMs);
    const existing = this.records.get(cleanUid);
    if (existing && existing.email === cleanEmail && existing.resendAfterMs > nowMs) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resendAfterMs - nowMs) / 1000));
      return {
        ok: false,
        status: 429,
        retryAfterSec,
        error: `Please wait ${retryAfterSec}s before requesting a new email code.`,
      };
    }

    const code = forcedCode && isValidSixDigitOtp(forcedCode) ? forcedCode : generateSixDigitOtp();
    const record: StoredOtpRecord = {
      uid: cleanUid,
      email: cleanEmail,
      codeHash: hashEmailOtp(cleanUid, cleanEmail, code, this.secret),
      expiresAtMs: nowMs + EMAIL_OTP_TTL_MS,
      resendAfterMs: nowMs + EMAIL_OTP_RESEND_COOLDOWN_MS,
      attempts: 0,
    };
    this.records.set(cleanUid, record);

    return {
      ok: true,
      code,
      expiresInSec: Math.floor(EMAIL_OTP_TTL_MS / 1000),
      resendCooldownSec: Math.floor(EMAIL_OTP_RESEND_COOLDOWN_MS / 1000),
    };
  }

  clear(uid: string): void {
    this.records.delete(uid.trim());
  }

  verify(uid: string, email: string, code: string, nowMs = Date.now()): VerifyOtpResult {
    const cleanUid = uid.trim();
    const cleanEmail = normalizeOtpEmail(email);
    const cleanCode = (code ?? "").trim();

    if (!isValidSixDigitOtp(cleanCode)) {
      return { ok: false, status: 400, error: "Enter the 6-digit verification code from your email." };
    }

    this.prune(nowMs);
    const entry = this.records.get(cleanUid);
    if (!entry || entry.email !== cleanEmail) {
      return {
        ok: false,
        status: 410,
        error: "Verification code expired or not found. Request a fresh 6-digit code.",
      };
    }

    if (entry.expiresAtMs <= nowMs) {
      this.records.delete(cleanUid);
      return {
        ok: false,
        status: 410,
        error: "This 6-digit code has expired. Request a new code.",
      };
    }

    if (entry.attempts >= EMAIL_OTP_MAX_ATTEMPTS) {
      this.records.delete(cleanUid);
      return {
        ok: false,
        status: 429,
        error: "Too many incorrect attempts. Request a fresh 6-digit code.",
      };
    }

    const expectedBuf = Buffer.from(entry.codeHash, "hex");
    const actualHash = hashEmailOtp(cleanUid, cleanEmail, cleanCode, this.secret);
    const actualBuf = Buffer.from(actualHash, "hex");
    const match =
      expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);

    if (!match) {
      entry.attempts += 1;
      const remaining = Math.max(0, EMAIL_OTP_MAX_ATTEMPTS - entry.attempts);
      if (remaining === 0) {
        this.records.delete(cleanUid);
        return {
          ok: false,
          status: 429,
          error: "Too many incorrect attempts. Request a fresh 6-digit code.",
        };
      }
      return {
        ok: false,
        status: 401,
        error: `Incorrect 6-digit code. ${remaining} attempt${remaining === 1 ? "" : "s"} left.`,
      };
    }

    this.records.delete(cleanUid);
    return { ok: true, email: cleanEmail };
  }
}

export interface SendResendOtpInput {
  apiKey: string;
  from: string;
  to: string;
  code: string;
  expiresInSec: number;
}

export async function sendOtpEmailViaResend(input: SendResendOtpInput): Promise<void> {
  const minutes = Math.max(1, Math.round(input.expiresInSec / 60));
  const cleanCode = input.code.trim();
  const text = [
    `Your Jaanify verification code is: ${cleanCode}`,
    ``,
    `This code expires in ${minutes} minutes.`,
    `If you did not request this code, you can safely ignore this email.`,
  ].join("\n");

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;max-width:460px;margin:0 auto;padding:24px;border-radius:16px;border:1px solid #f7dfec;background:#ffffff;color:#101828;">
      <h2 style="margin:0 0 8px;color:#e30076;font-size:20px;">Jaanify</h2>
      <p style="margin:0 0 16px;font-size:14px;color:#4b5563;">Use this 6-digit code to verify your email address:</p>
      <div style="margin:18px 0;padding:14px 18px;border-radius:12px;background:#fff5fa;border:1px solid #fbcfe8;text-align:center;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:30px;font-weight:800;letter-spacing:0.35em;color:#101828;">
        ${cleanCode}
      </div>
      <p style="margin:0;font-size:12px;color:#6b7280;">This code expires in ${minutes} minutes. If you didn’t request this, you can safely ignore this message.</p>
    </div>
  `.trim();

  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${input.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: input.from,
      to: [input.to],
      subject: `${cleanCode} is your Jaanify verification code`,
      text,
      html,
    }),
  });

  if (!resp.ok) {
    let message = `Email provider rejected request (${resp.status}).`;
    try {
      const errBody = (await resp.json()) as { message?: string };
      if (errBody?.message) message = errBody.message;
    } catch {
      // Ignore non-JSON error body
    }
    throw new Error(message);
  }
}

export async function markFirebaseEmailVerified(params: {
  projectId: string;
  uid: string;
  serviceAccountJson: string;
  email?: string;
}): Promise<boolean> {
  const token = await getGoogleAccessToken(
    params.serviceAccountJson,
    "https://www.googleapis.com/auth/identitytoolkit"
  );
  const endpoint = `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
    params.projectId
  )}/accounts:update`;

  const cleanEmail = normalizeOtpEmail(params.email);
  const resp = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      localId: params.uid,
      ...(cleanEmail ? { email: cleanEmail } : {}),
      emailVerified: true,
    }),
  });
  return resp.ok;
}
