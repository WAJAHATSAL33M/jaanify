import "dotenv/config";
import express from "express";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer as createViteServer } from "vite";
import {
  acknowledgeGooglePlaySubscription,
  APPROVED_PREMIUM_PLANS,
  buildPlayManageSubscriptionUrl,
  evaluatePlaySubscription,
  fetchGooglePlaySubscriptionV2,
  GOOGLE_PLAY_PAYMENT_POLICY,
  parsePlayRtdnEnvelope,
  validatePlayPurchaseInput,
  verifyTimingSafeSecret,
  writeEntitlementToFirestore,
} from "./src/billing/playBilling.ts";
import {
  evaluateComplimentaryPremium,
  parseComplimentaryEmailAllowlist,
} from "./src/billing/complimentary.ts";
import {
  EmailOtpStore,
  markFirebaseEmailVerified,
  normalizeOtpEmail,
  sendOtpEmailViaResend,
} from "./src/auth/emailOtp.ts";
import {
  PhoneOtpStore,
  createFirebaseCustomToken,
  markFirebasePhoneVerified,
  normalizeE164Phone,
  resolveOrCreateFirebasePhoneUser,
  sendOtpSmsViaGateway,
  sendOtpSmsViaTwilio,
  validateSmsGatewayUrl,
} from "./src/auth/phoneOtp.ts";
import {
  DeviceBindingStore,
  deleteDeviceBindingFromFirestore,
  deriveServerScopedDeviceKey,
  normalizeDeviceHash,
  readDeviceBindingFromFirestore,
  writeDeviceBindingToFirestore,
} from "./src/auth/deviceLock.ts";
import { validateAgoraAppId, validateAgoraChannelName } from "./src/couple/agoraChannel.ts";
import { buildAgoraRtcToken } from "./src/couple/agoraToken.ts";

import {
  isTrustedAdminEmail,
  validateAdminReviewInput,
} from "./src/couple/model.ts";
import { verifyFirebaseIdToken } from "./src/couple/firebaseTokenVerify.ts";
import {
  buildAssetLinksStatements,
  DEFAULT_ANDROID_SHA256_FINGERPRINTS,
  parseAndroidSha256Fingerprints,
} from "./src/play/playCompliance.ts";
import { isAllowedApiOrigin } from "./src/config/apiBase.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const FIREBASE_PROJECT_ID =
  (process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || "jaanify-prod")
    .trim()
    .replace(/^["']|["']$/g, "");
const GOOGLE_PLAY_PACKAGE_NAME = process.env.GOOGLE_PLAY_PACKAGE_NAME || "com.jaanify.app";

const DEFAULT_ADMIN_EMAILS = ["wajahaturrehman2395@gmail.com"];

function getAdminEmailAllowlist(): string[] {
  const raw = (process.env.ADMIN_EMAILS || "").trim();
  const parsed = raw
    .split(",")
    .map((item) => item.trim().replace(/^["']|["']$/g, "").toLowerCase())
    .filter(Boolean);
  return parsed.length > 0 ? parsed : DEFAULT_ADMIN_EMAILS;
}

function getComplimentaryEmailAllowlist(): string[] {
  return parseComplimentaryEmailAllowlist(process.env.COMPLIMENTARY_PREMIUM_EMAILS);
}

const emailOtpStore = new EmailOtpStore(process.env.EMAIL_OTP_SECRET);
const phoneOtpStore = new PhoneOtpStore(process.env.PHONE_OTP_SECRET);
const deviceBindingStore = new DeviceBindingStore();

function resolveSmsProviderConfig():
  | { configured: false; provider: null }
  | {
      configured: true;
      provider: "twilio";
      accountSid: string;
      authToken: string;
      fromNumber: string;
      messagingServiceSid: string;
    }
  | {
      configured: true;
      provider: "gateway";
      gatewayUrl: string;
      authToken: string;
      authHeader: string;
    } {
  const sid = process.env.TWILIO_ACCOUNT_SID?.trim() || "";
  const token = process.env.TWILIO_AUTH_TOKEN?.trim() || "";
  const from = process.env.TWILIO_FROM_NUMBER?.trim() || "";
  const serviceSid = process.env.TWILIO_MESSAGING_SERVICE_SID?.trim() || "";
  if (sid && token && (from || serviceSid)) {
    return {
      configured: true,
      provider: "twilio",
      accountSid: sid,
      authToken: token,
      fromNumber: from,
      messagingServiceSid: serviceSid,
    };
  }
  const gatewayRaw = process.env.SMS_GATEWAY_URL?.trim() || "";
  if (gatewayRaw) {
    const check = validateSmsGatewayUrl(gatewayRaw);
    if (check.ok) {
      return {
        configured: true,
        provider: "gateway",
        gatewayUrl: check.url,
        authToken: process.env.SMS_GATEWAY_TOKEN?.trim() || "",
        authHeader: process.env.SMS_GATEWAY_HEADER?.trim() || "",
      };
    }
  }
  return { configured: false, provider: null };
}

function scopeDeviceKey(rawHash: string): string {
  return deriveServerScopedDeviceKey(rawHash, process.env.DEVICE_LOCK_PEPPER || "");
}

async function hydrateDeviceBinding(scopedKey: string): Promise<void> {
  const firestoreSa = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!firestoreSa || deviceBindingStore.get(scopedKey)) return;
  try {
    const stored = await readDeviceBindingFromFirestore(
      FIREBASE_PROJECT_ID,
      scopedKey,
      firestoreSa
    );
    if (stored) {
      deviceBindingStore.hydrate(stored);
    }
  } catch (err) {
    console.warn("[device-lock] Firestore read skipped:", err instanceof Error ? err.message : err);
  }
}

async function verifyFirebaseUserWithReason(authHeader: string | undefined): Promise<{
  user: Awaited<ReturnType<typeof verifyFirebaseIdToken>>;
  reason: string | null;
}> {
  let reason: string | null = null;
  const user = await verifyFirebaseIdToken(authHeader, {
    projectId: FIREBASE_PROJECT_ID,
    apiKey: process.env.FIREBASE_WEB_API_KEY || process.env.VITE_FIREBASE_API_KEY,
    onFailure: (code) => {
      reason = code;
      console.warn(`[auth] Firebase token verification failed: ${code}`);
    },
  });
  return { user, reason };
}

function formatAuthFailureMessage(reason: string | null): string {
  if (reason === "token_expired") {
    return "Your sign-in session expired. Please sign out and sign back in, then try calling again.";
  }
  if (reason === "project_mismatch") {
    return "Server Firebase project ID does not match this app. Set FIREBASE_PROJECT_ID to jaanify-prod.";
  }
  if (reason?.startsWith("clock_skew")) {
    return "Device clock appears out of sync. Enable automatic date & time on your device and try again.";
  }
  return "Valid Firebase authentication token is required.";
}

async function verifyFirebaseUser(authHeader: string | undefined) {
  const { user } = await verifyFirebaseUserWithReason(authHeader);
  return user;
}

async function verifyFirebaseBearerToken(authHeader: string | undefined): Promise<string | null> {
  const user = await verifyFirebaseUser(authHeader);
  return user?.uid ?? null;
}

async function syncEntitlementIfConfigured(
  uid: string,
  entitlement: ReturnType<typeof evaluatePlaySubscription>
): Promise<boolean> {
  const firestoreSa = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!firestoreSa) return false;
  try {
    await writeEntitlementToFirestore(FIREBASE_PROJECT_ID, uid, entitlement, firestoreSa);
    return true;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "64kb" }));

  // Allow native Capacitor Android/iOS WebView origins and configured APP_URL to call /api/*
  app.use("/api", (req, res, next) => {
    const origin = req.headers.origin;
    if (
      origin &&
      isAllowedApiOrigin(origin, {
        appUrl: process.env.APP_URL,
        extraOrigins: process.env.CORS_ALLOWED_ORIGINS,
      })
    ) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Authorization,Content-Type,X-RTDN-Token"
      );
      if (req.method === "OPTIONS") {
        res.status(204).end();
        return;
      }
    }
    next();
  });

  app.get("/.well-known/assetlinks.json", (_req, res) => {
    const pkg = process.env.ANDROID_APP_PACKAGE || GOOGLE_PLAY_PACKAGE_NAME;
    const rawFingerprints =
      process.env.ANDROID_SHA256_FINGERPRINTS?.trim() || DEFAULT_ANDROID_SHA256_FINGERPRINTS;
    const statements = buildAssetLinksStatements(pkg, rawFingerprints);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300");
    res.status(200).send(JSON.stringify(statements, null, 2));
  });

  app.get("/api/health", (_req, res) => {
    const appIdRaw = process.env.AGORA_APP_ID?.trim() ?? "";
    const agoraValid = validateAgoraAppId(appIdRaw);
    const rawFingerprints =
      process.env.ANDROID_SHA256_FINGERPRINTS?.trim() || DEFAULT_ANDROID_SHA256_FINGERPRINTS;
    const shaFingerprints = parseAndroidSha256Fingerprints(rawFingerprints);
    res.json({
      ok: true,
      projectId: FIREBASE_PROJECT_ID,
      billingConfigured: Boolean(
        process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON && APPROVED_PREMIUM_PLANS.length > 0
      ),
      rtdnConfigured: Boolean(process.env.GOOGLE_PLAY_RTDN_TOKEN),
      agoraConfigured: agoraValid.ok,
      assetLinksConfigured: shaFingerprints.length > 0,
      emailOtpConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
    });
  });

  app.get("/api/auth/email-otp/config", (_req, res) => {
    const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
    const hasAdminSync = Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim());
    res.json({
      configured: hasResend,
      provider: hasResend ? "resend" : null,
      firebaseAdminConfigured: hasAdminSync,
    });
  });

  app.get("/api/auth/phone-otp/config", (_req, res) => {
    const sms = resolveSmsProviderConfig();
    const hasAdminSync = Boolean(process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim());
    res.json({
      configured: sms.configured,
      provider: sms.provider,
      firebaseAdminConfigured: hasAdminSync,
      customLoginConfigured: Boolean(sms.configured && hasAdminSync),
      smsDomain: process.env.APP_SMS_DOMAIN?.trim() || null,
    });
  });

  app.get("/api/auth/device-binding/status", async (req, res) => {
    const rawHash = normalizeDeviceHash(req.query.deviceHash);
    if (!rawHash) {
      res.status(400).json({ error: "Invalid deviceHash parameter." });
      return;
    }
    const scopedKey = scopeDeviceKey(rawHash);
    await hydrateDeviceBinding(scopedKey);
    res.status(200).json(deviceBindingStore.status(scopedKey));
  });

  app.post("/api/auth/device-binding/claim", async (req, res) => {
    try {
      const user = await verifyFirebaseUser(req.headers.authorization);
      if (!user) {
        res.status(401).json({ error: "Valid Firebase authentication token is required." });
        return;
      }
      const rawHash = normalizeDeviceHash(
        (req.body as { deviceHash?: unknown } | undefined)?.deviceHash
      );
      if (!rawHash) {
        res.status(400).json({
          error: "Missing or invalid device verification token. Refresh the page and try again.",
        });
        return;
      }
      const scopedKey = scopeDeviceKey(rawHash);
      await hydrateDeviceBinding(scopedKey);

      const exemptAdmin = isTrustedAdminEmail(
        user.email,
        user.emailVerified,
        getAdminEmailAllowlist()
      );

      const result = deviceBindingStore.claim({
        deviceHash: scopedKey,
        uid: user.uid,
        exemptAdmin,
      });

      if (!result.ok) {
        res.status(result.status).json({ error: result.error, code: "device_already_bound" });
        return;
      }

      const firestoreSa = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
      if (firestoreSa && result.record && !result.exemptAdmin) {
        await writeDeviceBindingToFirestore(
          FIREBASE_PROJECT_ID,
          result.record,
          firestoreSa
        ).catch((err) => {
          console.warn(
            "[device-lock] Firestore write failed:",
            err instanceof Error ? err.message : err
          );
        });
      }

      res.status(200).json({
        ok: true,
        alreadyBoundToUser: result.alreadyBoundToUser,
        exemptAdmin: result.exemptAdmin,
      });
    } catch {
      res.status(500).json({ error: "Could not verify device binding right now." });
    }
  });

  app.delete("/api/auth/device-binding", async (req, res) => {
    try {
      const user = await verifyFirebaseUser(req.headers.authorization);
      if (!user) {
        res.status(401).json({ error: "Valid Firebase authentication token is required." });
        return;
      }
      const rawHash = normalizeDeviceHash(
        (req.body as { deviceHash?: unknown } | undefined)?.deviceHash
      );
      const releasedKeys = new Set(deviceBindingStore.releaseForUser(user.uid));

      const firestoreSa = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
      if (rawHash) {
        const scopedKey = scopeDeviceKey(rawHash);
        await hydrateDeviceBinding(scopedKey);
        const existing = deviceBindingStore.get(scopedKey);
        if (existing && existing.uid === user.uid) {
          deviceBindingStore.resetDevice(scopedKey);
          releasedKeys.add(scopedKey);
        }
      }

      if (firestoreSa) {
        for (const key of releasedKeys) {
          await deleteDeviceBindingFromFirestore(FIREBASE_PROJECT_ID, key, firestoreSa).catch(
            () => {}
          );
        }
      }

      res.status(200).json({ ok: true, released: releasedKeys.size });
    } catch {
      res.status(500).json({ error: "Could not release device binding right now." });
    }
  });

  app.post("/api/auth/device-binding/reset", async (req, res) => {
    try {
      const user = await verifyFirebaseUser(req.headers.authorization);
      if (!user) {
        res.status(401).json({ error: "Valid Firebase authentication token is required." });
        return;
      }
      const isAdmin = isTrustedAdminEmail(
        user.email,
        user.emailVerified,
        getAdminEmailAllowlist()
      );
      if (!isAdmin) {
        res.status(403).json({ error: "Verified admin privileges are required." });
        return;
      }
      const rawHash = normalizeDeviceHash(
        (req.body as { deviceHash?: unknown } | undefined)?.deviceHash
      );
      if (!rawHash) {
        res.status(400).json({ error: "Valid deviceHash is required." });
        return;
      }
      const scopedKey = scopeDeviceKey(rawHash);
      const removed = deviceBindingStore.resetDevice(scopedKey);
      const firestoreSa = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
      if (firestoreSa) {
        await deleteDeviceBindingFromFirestore(FIREBASE_PROJECT_ID, scopedKey, firestoreSa).catch(
          () => {}
        );
      }
      res.status(200).json({ ok: true, removed });
    } catch {
      res.status(500).json({ error: "Could not reset device binding right now." });
    }
  });

  app.post("/api/auth/email-otp/send", async (req, res) => {
    try {
      const user = await verifyFirebaseUser(req.headers.authorization);
      if (!user) {
        res.status(401).json({ error: "Valid Firebase authentication token is required." });
        return;
      }
      const requestedEmail = normalizeOtpEmail(
        typeof req.body?.email === "string" ? req.body.email : ""
      );
      const targetEmail = user.email ? normalizeOtpEmail(user.email) : requestedEmail;
      if (!targetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
        res.status(400).json({ error: "Enter a valid email address to verify." });
        return;
      }
      if (user.email && targetEmail === normalizeOtpEmail(user.email) && user.emailVerified) {
        res.status(200).json({ alreadyVerified: true, sent: false, email: targetEmail });
        return;
      }

      const apiKey = process.env.RESEND_API_KEY?.trim();
      const fromAddress =
        process.env.EMAIL_FROM?.trim() || "Jaanify <onboarding@resend.dev>";
      if (!apiKey) {
        res.status(503).json({
          error:
            "Custom Email OTP delivery is not configured yet. Add RESEND_API_KEY and EMAIL_FROM in server secrets, or use the verification link below.",
        });
        return;
      }

      const issued = emailOtpStore.issue(user.uid, targetEmail);
      if (!issued.ok) {
        res.status(issued.status).json({
          error: issued.error,
          ...(issued.retryAfterSec ? { retryAfterSec: issued.retryAfterSec } : {}),
        });
        return;
      }

      try {
        await sendOtpEmailViaResend({
          apiKey,
          from: fromAddress,
          to: targetEmail,
          code: issued.code,
          expiresInSec: issued.expiresInSec,
        });
      } catch (sendError) {
        emailOtpStore.clear(user.uid);
        res.status(502).json({
          error:
            sendError instanceof Error
              ? `Could not send verification email: ${sendError.message}`
              : "Could not send verification email right now.",
        });
        return;
      }

      res.status(200).json({
        sent: true,
        alreadyVerified: false,
        email: targetEmail,
        expiresInSec: issued.expiresInSec,
        resendCooldownSec: issued.resendCooldownSec,
      });
    } catch {
      res.status(500).json({ error: "Could not send email verification code right now." });
    }
  });

  app.post("/api/auth/email-otp/verify", async (req, res) => {
    try {
      const user = await verifyFirebaseUser(req.headers.authorization);
      if (!user) {
        res.status(401).json({ error: "Valid Firebase authentication token is required." });
        return;
      }
      const requestedEmail = normalizeOtpEmail(
        typeof req.body?.email === "string" ? req.body.email : ""
      );
      const targetEmail = user.email ? normalizeOtpEmail(user.email) : requestedEmail;
      if (!targetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(targetEmail)) {
        res.status(400).json({ error: "Enter a valid email address to verify." });
        return;
      }
      if (user.email && targetEmail === normalizeOtpEmail(user.email) && user.emailVerified) {
        res.status(200).json({ verified: true, email: targetEmail, firebaseAuthSynced: true });
        return;
      }

      const check = emailOtpStore.verify(user.uid, targetEmail, String(req.body?.code ?? ""));
      if (!check.ok) {
        res.status(check.status).json({ error: check.error });
        return;
      }

      let firebaseAuthSynced = false;
      const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
      if (serviceAccountJson) {
        try {
          firebaseAuthSynced = await markFirebaseEmailVerified({
            projectId: FIREBASE_PROJECT_ID,
            uid: user.uid,
            serviceAccountJson,
            email: user.email ? undefined : check.email,
          });
        } catch {
          firebaseAuthSynced = false;
        }
      }

      res.status(200).json({
        verified: true,
        email: check.email,
        firebaseAuthSynced,
      });
    } catch {
      res.status(500).json({ error: "Could not verify the 6-digit email code right now." });
    }
  });

  app.post("/api/auth/phone-otp/send", async (req, res) => {
    try {
      const user = await verifyFirebaseUser(req.headers.authorization);
      if (!user) {
        res.status(401).json({ error: "Valid Firebase authentication token is required." });
        return;
      }
      const targetPhone = normalizeE164Phone(
        typeof req.body?.phone === "string" ? req.body.phone : ""
      );
      const smsConfig = resolveSmsProviderConfig();
      if (!smsConfig.configured) {
        res.status(503).json({
          error:
            "Custom SMS OTP delivery is not configured yet. Add Twilio (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER) or SMS_GATEWAY_URL in server secrets.",
        });
        return;
      }

      const issued = phoneOtpStore.issue(user.uid, targetPhone);
      if (!issued.ok) {
        res.status(issued.status).json({
          error: issued.error,
          ...(issued.retryAfterSec ? { retryAfterSec: issued.retryAfterSec } : {}),
        });
        return;
      }

      const smsBrand = process.env.APP_SMS_BRAND?.trim() || "Jaanify";
      const smsDomain = process.env.APP_SMS_DOMAIN?.trim() || undefined;
      try {
        if (smsConfig.provider === "twilio") {
          await sendOtpSmsViaTwilio({
            accountSid: smsConfig.accountSid,
            authToken: smsConfig.authToken,
            fromNumber: smsConfig.fromNumber,
            messagingServiceSid: smsConfig.messagingServiceSid,
            to: issued.phone,
            code: issued.code,
            expiresInSec: issued.expiresInSec,
            brand: smsBrand,
            domain: smsDomain,
          });
        } else {
          await sendOtpSmsViaGateway({
            gatewayUrl: smsConfig.gatewayUrl,
            authToken: smsConfig.authToken,
            authHeader: smsConfig.authHeader,
            to: issued.phone,
            code: issued.code,
            expiresInSec: issued.expiresInSec,
            brand: smsBrand,
            domain: smsDomain,
          });
        }
      } catch (sendError) {
        phoneOtpStore.clear(user.uid);
        res.status(502).json({
          error:
            sendError instanceof Error
              ? `Could not send SMS verification code: ${sendError.message}`
              : "Could not send SMS verification code right now.",
        });
        return;
      }

      res.status(200).json({
        sent: true,
        phone: issued.phone,
        expiresInSec: issued.expiresInSec,
        resendCooldownSec: issued.resendCooldownSec,
      });
    } catch {
      res.status(500).json({ error: "Could not send SMS verification code right now." });
    }
  });

  app.post("/api/auth/phone-otp/verify", async (req, res) => {
    try {
      const user = await verifyFirebaseUser(req.headers.authorization);
      if (!user) {
        res.status(401).json({ error: "Valid Firebase authentication token is required." });
        return;
      }
      const targetPhone = normalizeE164Phone(
        typeof req.body?.phone === "string" ? req.body.phone : ""
      );
      const check = phoneOtpStore.verify(user.uid, targetPhone, String(req.body?.code ?? ""));
      if (!check.ok) {
        res.status(check.status).json({ error: check.error });
        return;
      }

      let firebaseAuthSynced = false;
      const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
      if (serviceAccountJson) {
        try {
          firebaseAuthSynced = await markFirebasePhoneVerified({
            projectId: FIREBASE_PROJECT_ID,
            uid: user.uid,
            phoneNumber: check.phone,
            serviceAccountJson,
          });
        } catch {
          firebaseAuthSynced = false;
        }
      }

      res.status(200).json({
        verified: true,
        phone: check.phone,
        firebaseAuthSynced,
      });
    } catch {
      res.status(500).json({ error: "Could not verify the 6-digit SMS code right now." });
    }
  });

  app.post("/api/auth/phone-login/send", async (req, res) => {
    try {
      const targetPhone = normalizeE164Phone(
        typeof req.body?.phone === "string" ? req.body.phone : ""
      );
      const smsConfig = resolveSmsProviderConfig();
      const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
      if (!smsConfig.configured || !serviceAccountJson) {
        res.status(503).json({
          error:
            "Custom SMS sign-in requires Twilio (or SMS_GATEWAY_URL) and FIREBASE_SERVICE_ACCOUNT_JSON in server secrets.",
        });
        return;
      }

      const storeKey = `login:${targetPhone}`;
      const issued = phoneOtpStore.issue(storeKey, targetPhone);
      if (!issued.ok) {
        res.status(issued.status).json({
          error: issued.error,
          ...(issued.retryAfterSec ? { retryAfterSec: issued.retryAfterSec } : {}),
        });
        return;
      }

      const smsBrand = process.env.APP_SMS_BRAND?.trim() || "Jaanify";
      const smsDomain = process.env.APP_SMS_DOMAIN?.trim() || undefined;
      try {
        if (smsConfig.provider === "twilio") {
          await sendOtpSmsViaTwilio({
            accountSid: smsConfig.accountSid,
            authToken: smsConfig.authToken,
            fromNumber: smsConfig.fromNumber,
            messagingServiceSid: smsConfig.messagingServiceSid,
            to: issued.phone,
            code: issued.code,
            expiresInSec: issued.expiresInSec,
            brand: smsBrand,
            domain: smsDomain,
          });
        } else {
          await sendOtpSmsViaGateway({
            gatewayUrl: smsConfig.gatewayUrl,
            authToken: smsConfig.authToken,
            authHeader: smsConfig.authHeader,
            to: issued.phone,
            code: issued.code,
            expiresInSec: issued.expiresInSec,
            brand: smsBrand,
            domain: smsDomain,
          });
        }
      } catch (sendError) {
        phoneOtpStore.clear(storeKey);
        res.status(502).json({
          error:
            sendError instanceof Error
              ? `Could not send SMS login code: ${sendError.message}`
              : "Could not send SMS login code right now.",
        });
        return;
      }

      res.status(200).json({
        sent: true,
        phone: issued.phone,
        expiresInSec: issued.expiresInSec,
        resendCooldownSec: issued.resendCooldownSec,
      });
    } catch {
      res.status(500).json({ error: "Could not send SMS login code right now." });
    }
  });

  app.post("/api/auth/phone-login/verify", async (req, res) => {
    try {
      const targetPhone = normalizeE164Phone(
        typeof req.body?.phone === "string" ? req.body.phone : ""
      );
      const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
      if (!serviceAccountJson) {
        res.status(503).json({
          error:
            "Custom SMS sign-in requires FIREBASE_SERVICE_ACCOUNT_JSON in server secrets.",
        });
        return;
      }

      const storeKey = `login:${targetPhone}`;
      const check = phoneOtpStore.verify(storeKey, targetPhone, String(req.body?.code ?? ""));
      if (!check.ok) {
        res.status(check.status).json({ error: check.error });
        return;
      }

      const { uid, isNewUser } = await resolveOrCreateFirebasePhoneUser({
        projectId: FIREBASE_PROJECT_ID,
        phoneNumber: check.phone,
        serviceAccountJson,
      });

      const customToken = createFirebaseCustomToken({
        uid,
        serviceAccountJson,
        claims: { phoneVerified: true },
      });

      res.status(200).json({
        verified: true,
        phone: check.phone,
        uid,
        isNewUser,
        customToken,
      });
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error
            ? `Could not complete custom SMS sign-in: ${error.message}`
            : "Could not complete custom SMS sign-in right now.",
      });
    }
  });

  app.get("/api/agora/config", (_req, res) => {
    const appIdRaw = process.env.AGORA_APP_ID?.trim() ?? "";
    const validAppId = validateAgoraAppId(appIdRaw);
    const hasCertificate = Boolean(process.env.AGORA_APP_CERTIFICATE?.trim());
    res.json({
      configured: validAppId.ok,
      tokenAuthEnabled: validAppId.ok && hasCertificate,
      provider: "agora",
    });
  });

  app.post("/api/agora/token", async (req, res) => {
    try {
      const { user: verifiedUser, reason: authFailureReason } =
        await verifyFirebaseUserWithReason(req.headers.authorization);
      if (!verifiedUser) {
        res.status(401).json({
          error: formatAuthFailureMessage(authFailureReason),
          code: authFailureReason || "invalid_token",
        });
        return;
      }
      const uid = verifiedUser.uid;

      const appIdRaw = process.env.AGORA_APP_ID?.trim() ?? "";
      const validAppId = validateAgoraAppId(appIdRaw);
      if (!validAppId.ok) {
        res.status(503).json({
          configured: false,
          error: "Agora is not configured on this server yet. Add AGORA_APP_ID and AGORA_APP_CERTIFICATE in server secrets.",
        });
        return;
      }

      const validChannel = validateAgoraChannelName(req.body?.channelName);
      if (!validChannel.ok) {
        res.status(400).json({ error: validChannel.error });
        return;
      }

      const built = buildAgoraRtcToken({
        appId: validAppId.appId,
        appCertificate: process.env.AGORA_APP_CERTIFICATE,
        channelName: validChannel.channelName,
        uid,
      });

      res.status(200).json({
        configured: true,
        provider: "agora",
        appId: built.appId,
        channelName: built.channelName,
        uid: built.uid,
        token: built.token,
        tokenAuthEnabled: built.tokenAuthEnabled,
        expiresAtSec: built.expiresAtSec,
      });
    } catch (error) {
      res.status(500).json({
        error:
          error instanceof Error
            ? error.message
            : "Could not issue Agora RTC token.",
      });
    }
  });

  app.get("/api/admin/status", async (req, res) => {
    try {
      const user = await verifyFirebaseUser(req.headers.authorization);
      if (!user) {
        res.status(401).json({ error: "Valid Firebase authentication token is required." });
        return;
      }
      const allowlist = getAdminEmailAllowlist();
      const emailListed = Boolean(user.email && allowlist.includes(user.email));
      const isAdmin = isTrustedAdminEmail(user.email, user.emailVerified, allowlist);
      res.status(200).json({
        isAdmin,
        emailListed,
        emailVerified: user.emailVerified,
        needsEmailVerification: emailListed && !user.emailVerified,
        adminConfigured: allowlist.length > 0,
      });
    } catch {
      res.status(500).json({ error: "Could not verify admin privileges." });
    }
  });

  app.post("/api/admin/verifications/review", async (req, res) => {
    try {
      const user = await verifyFirebaseUser(req.headers.authorization);
      if (!user) {
        res.status(401).json({ error: "Valid Firebase authentication token is required." });
        return;
      }
      const allowlist = getAdminEmailAllowlist();
      if (!isTrustedAdminEmail(user.email, user.emailVerified, allowlist)) {
        res.status(403).json({ error: "Verified administrator account required for KYC reviews." });
        return;
      }
      const parsed = validateAdminReviewInput(
        req.body?.targetUid,
        req.body?.decision,
        req.body?.reviewNote
      );
      if (!parsed.ok) {
        res.status(400).json({ error: parsed.error });
        return;
      }
      res.status(200).json({
        authorized: true,
        reviewerEmail: user.email,
        targetUid: parsed.targetUid,
        decision: parsed.decision,
        reviewNote: parsed.reviewNote,
      });
    } catch {
      res.status(500).json({ error: "Could not process admin KYC verification check." });
    }
  });

  app.get("/api/billing/plans", (_req, res) => {
    const billingConfigured = Boolean(process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON);
    res.json({
      enabled: APPROVED_PREMIUM_PLANS.length > 0,
      billingConfigured,
      provider: "google_play_billing",
      packageName: GOOGLE_PLAY_PACKAGE_NAME,
      manageUrl: buildPlayManageSubscriptionUrl(GOOGLE_PLAY_PACKAGE_NAME),
      plans: APPROVED_PREMIUM_PLANS,
      policy: GOOGLE_PLAY_PAYMENT_POLICY,
    });
  });

  app.get("/api/billing/complimentary-status", async (req, res) => {
    try {
      const user = await verifyFirebaseUser(req.headers.authorization);
      if (!user) {
        res.status(401).json({ error: "Valid Firebase authentication token is required." });
        return;
      }
      const allowlist = getComplimentaryEmailAllowlist();
      const result = evaluateComplimentaryPremium(user.email, user.emailVerified, allowlist);
      res.status(200).json(result);
    } catch {
      res.status(500).json({ error: "Could not verify complimentary Premium status." });
    }
  });

  app.get("/api/billing/policy", (_req, res) => {
    res.json({
      provider: "google_play_billing",
      packageName: GOOGLE_PLAY_PACKAGE_NAME,
      manageUrl: buildPlayManageSubscriptionUrl(GOOGLE_PLAY_PACKAGE_NAME),
      policy: GOOGLE_PLAY_PAYMENT_POLICY,
    });
  });

  app.post("/api/billing/verify-play-purchase", async (req, res) => {
    try {
      const uid = await verifyFirebaseBearerToken(req.headers.authorization);
      if (!uid) {
        res.status(401).json({ error: "Valid Firebase authentication token is required." });
        return;
      }

      const serviceAccountJson = process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON;
      if (!serviceAccountJson) {
        res.status(503).json({
          error:
            "Google Play Billing server verification is not configured yet. Add GOOGLE_PLAY_SERVICE_ACCOUNT_JSON in server secrets.",
        });
        return;
      }

      const parsed = validatePlayPurchaseInput({
        userId: uid,
        packageName: GOOGLE_PLAY_PACKAGE_NAME,
        productId: req.body?.productId,
        purchaseToken: req.body?.purchaseToken,
      });
      if (!parsed.ok) {
        res.status(400).json({ error: parsed.error });
        return;
      }

      const playResponse = await fetchGooglePlaySubscriptionV2(parsed.value, serviceAccountJson);
      const entitlement = evaluatePlaySubscription(parsed.value, playResponse);

      let acknowledged = !entitlement.needsAcknowledgement;
      if (entitlement.granted && entitlement.needsAcknowledgement) {
        await acknowledgeGooglePlaySubscription(parsed.value, serviceAccountJson);
        acknowledged = true;
      }

      const persisted = entitlement.granted
        ? await syncEntitlementIfConfigured(uid, entitlement)
        : false;

      res.status(entitlement.granted ? 200 : 403).json({
        entitlement,
        acknowledged,
        persisted,
        manageUrl: buildPlayManageSubscriptionUrl(GOOGLE_PLAY_PACKAGE_NAME, entitlement.productId),
      });
    } catch (error) {
      res.status(502).json({
        error:
          error instanceof Error
            ? error.message
            : "Could not verify purchase with Google Play.",
      });
    }
  });

  app.post("/api/billing/restore-play-purchases", async (req, res) => {
    try {
      const uid = await verifyFirebaseBearerToken(req.headers.authorization);
      if (!uid) {
        res.status(401).json({ error: "Valid Firebase authentication token is required." });
        return;
      }

      const serviceAccountJson = process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON;
      if (!serviceAccountJson) {
        res.status(503).json({
          error:
            "Google Play Billing server verification is not configured yet. Add GOOGLE_PLAY_SERVICE_ACCOUNT_JSON in server secrets.",
        });
        return;
      }

      const rawList = Array.isArray(req.body?.purchases) ? req.body.purchases : [];
      if (rawList.length === 0) {
        res.status(200).json({ restored: false, entitlement: null });
        return;
      }
      if (rawList.length > 10) {
        res.status(400).json({ error: "Too many purchases in a single restore request (max 10)." });
        return;
      }

      let bestEntitlement: ReturnType<typeof evaluatePlaySubscription> | null = null;
      for (const item of rawList) {
        const parsed = validatePlayPurchaseInput({
          userId: uid,
          packageName: GOOGLE_PLAY_PACKAGE_NAME,
          productId: item?.productId,
          purchaseToken: item?.purchaseToken,
        });
        if (!parsed.ok) continue;

        const playResponse = await fetchGooglePlaySubscriptionV2(parsed.value, serviceAccountJson);
        const evaluated = evaluatePlaySubscription(parsed.value, playResponse);
        if (evaluated.granted) {
          if (evaluated.needsAcknowledgement) {
            await acknowledgeGooglePlaySubscription(parsed.value, serviceAccountJson);
          }
          if (
            !bestEntitlement ||
            (evaluated.expiresAtMs ?? 0) > (bestEntitlement.expiresAtMs ?? 0)
          ) {
            bestEntitlement = evaluated;
          }
        }
      }

      if (bestEntitlement) {
        await syncEntitlementIfConfigured(uid, bestEntitlement);
        res.status(200).json({
          restored: true,
          entitlement: bestEntitlement,
          manageUrl: buildPlayManageSubscriptionUrl(
            GOOGLE_PLAY_PACKAGE_NAME,
            bestEntitlement.productId
          ),
        });
        return;
      }

      res.status(200).json({ restored: false, entitlement: null });
    } catch (error) {
      res.status(502).json({
        error:
          error instanceof Error
            ? error.message
            : "Could not restore purchases from Google Play.",
      });
    }
  });

  app.post("/api/billing/play-rtdn", async (req, res) => {
    const expectedToken = process.env.GOOGLE_PLAY_RTDN_TOKEN;
    if (!expectedToken) {
      res.status(503).json({ error: "RTDN webhook token is not configured on this server." });
      return;
    }

    const providedToken =
      typeof req.query.token === "string"
        ? req.query.token
        : typeof req.headers["x-rtdn-token"] === "string"
          ? req.headers["x-rtdn-token"]
          : "";

    if (!verifyTimingSafeSecret(providedToken, expectedToken)) {
      res.status(401).json({ error: "Unauthorized RTDN webhook request." });
      return;
    }

    const parsed = parsePlayRtdnEnvelope(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }

    if (parsed.value.packageName !== GOOGLE_PLAY_PACKAGE_NAME) {
      res.status(403).json({ error: "Package name does not match this application." });
      return;
    }

    if (parsed.value.kind === "test") {
      res.status(200).json({ received: true, kind: "test" });
      return;
    }

    if (
      parsed.value.kind === "subscription" &&
      parsed.value.purchaseToken &&
      parsed.value.subscriptionId &&
      process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON
    ) {
      try {
        const playResponse = await fetchGooglePlaySubscriptionV2(
          {
            userId: "rtdn_sync",
            packageName: GOOGLE_PLAY_PACKAGE_NAME,
            productId: parsed.value.subscriptionId,
            purchaseToken: parsed.value.purchaseToken,
          },
          process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON
        );
        const boundUid = playResponse.externalAccountIdentifiers?.obfuscatedExternalAccountId;
        if (boundUid && /^[A-Za-z0-9_-]{1,128}$/.test(boundUid)) {
          const entitlement = evaluatePlaySubscription(
            {
              userId: boundUid,
              packageName: GOOGLE_PLAY_PACKAGE_NAME,
              productId: parsed.value.subscriptionId,
              purchaseToken: parsed.value.purchaseToken,
            },
            playResponse
          );
          await syncEntitlementIfConfigured(boundUid, entitlement);
        }
        res.status(200).json({
          received: true,
          kind: "subscription",
          notificationType: parsed.value.notificationType,
          subscriptionState: playResponse.subscriptionState ?? "SUBSCRIPTION_STATE_UNSPECIFIED",
        });
        return;
      } catch (error) {
        res.status(502).json({
          error: error instanceof Error ? error.message : "Could not process RTDN sync.",
        });
        return;
      }
    }

    res.status(200).json({ received: true, kind: parsed.value.kind });
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === "production") {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  } else {
    const enableHmr = process.env.ENABLE_VITE_HMR === "true" && process.env.DISABLE_HMR !== "true";
    if (!enableHmr) {
      process.env.DISABLE_HMR = "true";
      app.get("/@vite/client", (_req, res) => {
        res.setHeader("Content-Type", "application/javascript; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.status(200).send(`
import "/node_modules/vite/dist/client/env.mjs";
const sheetsMap = new Map();
const linkSheetsMap = new Map();
if ("document" in globalThis) {
  document.querySelectorAll("style[data-vite-dev-id]").forEach((el) => {
    sheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
  document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
    linkSheetsMap.set(el.getAttribute("data-vite-dev-id"), el);
  });
}
export function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.setAttribute("data-vite-dev-id", id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  if (linkSheetsMap.has(id)) {
    document.querySelectorAll('link[rel="stylesheet"][data-vite-dev-id]').forEach((el) => {
      if (el.getAttribute("data-vite-dev-id") === id) el.remove();
    });
    linkSheetsMap.delete(id);
  }
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  const noop = () => {};
  return {
    data: {},
    accept: noop,
    acceptExports: noop,
    dispose: noop,
    prune: noop,
    decline: noop,
    invalidate: noop,
    on: noop,
    off: noop,
    send: noop,
  };
}
export function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== "." && url[0] !== "/")) return url;
  const pathname = url.replace(/[?#].*$/, "");
  const { search, hash } = new URL(url, "http://vite.dev");
  return pathname + "?" + queryToInject + (search ? "&" + search.slice(1) : "") + (hash || "");
}
export class ErrorOverlay {}
`);
      });
    }
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: enableHmr ? { server: httpServer } : false,
        watch: enableHmr ? {} : null,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Jaanify server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start Jaanify server:", err);
  process.exit(1);
});
