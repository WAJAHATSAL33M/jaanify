import crypto from "node:crypto";

export interface PremiumPlanDefinition {
  id: "couple_monthly" | "couple_yearly";
  playProductId: string;
  basePlanId: string;
  name: string;
  priceDisplay: string;
  priceAmountMicros: number;
  currencyCode: string;
  billingPeriod: "monthly" | "yearly";
  renewalSummary: string;
  badge?: string;
  benefits: string[];
}

export interface PlayPurchaseVerificationInput {
  userId: string;
  packageName: string;
  productId: string;
  purchaseToken: string;
}

export type PlaySubscriptionState =
  | "SUBSCRIPTION_STATE_ACTIVE"
  | "SUBSCRIPTION_STATE_IN_GRACE_PERIOD"
  | "SUBSCRIPTION_STATE_ON_HOLD"
  | "SUBSCRIPTION_STATE_PAUSED"
  | "SUBSCRIPTION_STATE_CANCELED"
  | "SUBSCRIPTION_STATE_EXPIRED"
  | "SUBSCRIPTION_STATE_PENDING"
  | "SUBSCRIPTION_STATE_UNSPECIFIED";

export interface PlaySubscriptionV2Response {
  subscriptionState?: PlaySubscriptionState;
  acknowledgementState?: "ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED" | "ACKNOWLEDGEMENT_STATE_PENDING";
  lineItems?: Array<{
    productId?: string;
    expiryTime?: string;
    autoRenewingPlan?: { autoRenewEnabled?: boolean };
  }>;
  externalAccountIdentifiers?: {
    obfuscatedExternalAccountId?: string;
  };
  latestOrderId?: string;
}

export interface VerifiedEntitlement {
  granted: boolean;
  status: "active" | "grace_period" | "inactive" | "rejected";
  planId: string | null;
  productId: string | null;
  expiresAtMs: number | null;
  orderId: string | null;
  autoRenewing: boolean;
  needsAcknowledgement: boolean;
  reason: string;
}

export interface PlayPolicySection {
  id: string;
  title: string;
  summary: string;
  points: string[];
}

export interface GooglePlayPaymentPolicy {
  provider: "Google Play Billing";
  lastUpdated: string;
  shortDisclosure: string;
  cancelInstructions: string;
  sections: readonly PlayPolicySection[];
}

export interface ParsedPlayRtdnNotification {
  packageName: string;
  eventTimeMillis: number | null;
  kind: "subscription" | "test" | "other";
  notificationType: number | null;
  purchaseToken: string | null;
  subscriptionId: string | null;
}

/**
 * Approved Jaanify Partner Premium catalog mapped to Google Play Console
 * subscription product IDs (Subscriptions V2 base plans).
 */
export const APPROVED_PREMIUM_PLANS: readonly PremiumPlanDefinition[] = Object.freeze([
  {
    id: "couple_monthly",
    playProductId: "jaanify_couple_plus_monthly",
    basePlanId: "monthly",
    name: "Couple Plus",
    priceDisplay: "$2.99",
    priceAmountMicros: 2_990_000,
    currencyCode: "USD",
    billingPeriod: "monthly",
    renewalSummary: "$2.99/month · Auto-renews monthly",
    benefits: [
      "Important dates & countdowns",
      "Shared memories & love notes",
      "Couple goals, wishlist & reminders",
      "Partner profile & shared likes",
    ],
  },
  {
    id: "couple_yearly",
    playProductId: "jaanify_couple_pro_yearly",
    basePlanId: "yearly",
    name: "Couple Pro",
    priceDisplay: "$20.99",
    priceAmountMicros: 20_990_000,
    currencyCode: "USD",
    billingPeriod: "yearly",
    renewalSummary: "$20.99/year · Auto-renews yearly",
    badge: "Best Value",
    benefits: [
      "All Couple Plus features included",
      "Unlimited memories, goals & wishlist",
      "Priority KYC & couple badge",
      "Private reminders & space themes",
    ],
  },
]);

export const GOOGLE_PLAY_PAYMENT_POLICY: GooglePlayPaymentPolicy = Object.freeze({
  provider: "Google Play Billing",
  lastUpdated: "2026-12-15",
  shortDisclosure:
    "Payment is charged to your Google Play account upon confirmation. Subscriptions auto-renew unless canceled at least 24 hours before the renewal date in Google Play Subscriptions.",
  cancelInstructions:
    "Open Google Play → Profile icon → Payments & subscriptions → Subscriptions → Jaanify → Cancel subscription.",
  sections: [
    {
      id: "billing_system",
      title: "1. Google Play Billing Only",
      summary: "All digital Partner Premium subscriptions on Android are processed exclusively through Google Play Billing.",
      points: [
        "Jaanify complies fully with Google Play's Payments Policy for in-app digital features.",
        "Jaanify never collects, sees, or stores your credit card, debit card, or UPI credentials.",
        "Localized pricing and applicable taxes are calculated and displayed by Google Play before purchase.",
      ],
    },
    {
      id: "auto_renewal",
      title: "2. Pricing & Auto-Renewal",
      summary: "Couple Plus ($2.99/month) and Couple Pro ($20.99/year) renew automatically until canceled.",
      points: [
        "Payment is charged only after you confirm inside the Google Play checkout sheet.",
        "Your subscription renews automatically unless turned off at least 24 hours before the current billing period ends.",
        "Any price changes require advance notice from Google Play in accordance with Play Subscriptions Policy.",
      ],
    },
    {
      id: "cancellation",
      title: "3. Cancel Anytime on Google Play",
      summary: "You can cancel or switch plans anytime directly from Google Play Subscriptions.",
      points: [
        "Open Google Play → Profile → Payments & subscriptions → Subscriptions → Jaanify.",
        "Deleting the Jaanify app or your account does not automatically cancel an active Google Play subscription.",
        "After canceling, Partner Premium features remain available until the end of your already-paid billing cycle.",
      ],
    },
    {
      id: "refunds",
      title: "4. Refunds & Billing Disputes",
      summary: "Refunds follow Google Play's official refund policy and timelines.",
      points: [
        "For eligible purchases within 48 hours, request a refund directly through Google Play Order History.",
        "For older billing issues or accidental renewals, contact Jaanify Support with your Google Play Order ID (GPA.xxxx).",
        "Approved refunds immediately revoke Premium access once confirmed by Google Play.",
      ],
    },
    {
      id: "grace_restore",
      title: "5. Grace Period, Account Hold & Restore",
      summary: "Your access stays protected during temporary payment retries and across reinstalls.",
      points: [
        "If a renewal payment fails, Google Play provides a short grace period while you update your payment method.",
        "If you reinstall Jaanify or switch Android devices, tap Restore Purchases to re-verify your active Google Play entitlement.",
      ],
    },
    {
      id: "security",
      title: "6. Server-Side Purchase Verification",
      summary: "Every purchase token is verified directly with Google Play servers before unlocking access.",
      points: [
        "Jaanify validates your purchase token and account binding with Google Play Developer API (Subscriptions V2).",
        "Verified purchases are acknowledged within Google Play's 3-day policy window to prevent unintended auto-refunds.",
      ],
    },
  ],
});

export function buildPlayManageSubscriptionUrl(packageName: string, productId?: string | null): string {
  const safePkg = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(packageName.trim())
    ? packageName.trim()
    : "com.jaanify.app";
  const params = new URLSearchParams({ package: safePkg });
  if (productId && /^[a-z0-9._-]{2,100}$/.test(productId.trim())) {
    params.set("sku", productId.trim());
  }
  return `https://play.google.com/store/account/subscriptions?${params.toString()}`;
}

export function validatePlayPurchaseInput(
  body: unknown
): { ok: true; value: PlayPurchaseVerificationInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const raw = body as Record<string, unknown>;
  const userId = typeof raw.userId === "string" ? raw.userId.trim() : "";
  const packageName = typeof raw.packageName === "string" ? raw.packageName.trim() : "";
  const productId = typeof raw.productId === "string" ? raw.productId.trim() : "";
  const purchaseToken = typeof raw.purchaseToken === "string" ? raw.purchaseToken.trim() : "";

  if (!/^[A-Za-z0-9_-]{1,128}$/.test(userId)) {
    return { ok: false, error: "Invalid authenticated user ID." };
  }
  if (!/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(packageName)) {
    return { ok: false, error: "Invalid Android package name." };
  }
  if (!/^[a-z0-9._-]{2,100}$/.test(productId)) {
    return { ok: false, error: "Invalid Google Play product ID." };
  }
  if (purchaseToken.length < 16 || purchaseToken.length > 2048 || /\s/.test(purchaseToken)) {
    return { ok: false, error: "Invalid Google Play purchase token." };
  }
  return { ok: true, value: { userId, packageName, productId, purchaseToken } };
}

export function evaluatePlaySubscription(
  input: PlayPurchaseVerificationInput,
  playResponse: PlaySubscriptionV2Response,
  plans: readonly PremiumPlanDefinition[] = APPROVED_PREMIUM_PLANS,
  nowMs: number = Date.now()
): VerifiedEntitlement {
  const matchedPlan = plans.find((plan) => plan.playProductId === input.productId);
  if (!matchedPlan) {
    return {
      granted: false,
      status: "rejected",
      planId: null,
      productId: input.productId,
      expiresAtMs: null,
      orderId: playResponse.latestOrderId ?? null,
      autoRenewing: false,
      needsAcknowledgement: false,
      reason: "Product ID is not in the approved server plan catalog.",
    };
  }

  const boundUid = playResponse.externalAccountIdentifiers?.obfuscatedExternalAccountId;
  if (boundUid && boundUid !== input.userId) {
    return {
      granted: false,
      status: "rejected",
      planId: null,
      productId: input.productId,
      expiresAtMs: null,
      orderId: playResponse.latestOrderId ?? null,
      autoRenewing: false,
      needsAcknowledgement: false,
      reason: "Purchase token belongs to a different account.",
    };
  }

  const lineItem = playResponse.lineItems?.find((item) => item.productId === input.productId);
  const expiryMs = lineItem?.expiryTime ? Date.parse(lineItem.expiryTime) : Number.NaN;
  const hasFutureExpiry = Number.isFinite(expiryMs) && expiryMs > nowMs;
  const autoRenewing = Boolean(lineItem?.autoRenewingPlan?.autoRenewEnabled);
  const needsAcknowledgement =
    playResponse.acknowledgementState === "ACKNOWLEDGEMENT_STATE_PENDING";

  if (playResponse.subscriptionState === "SUBSCRIPTION_STATE_ACTIVE" && hasFutureExpiry) {
    return {
      granted: true,
      status: "active",
      planId: matchedPlan.id,
      productId: matchedPlan.playProductId,
      expiresAtMs: expiryMs,
      orderId: playResponse.latestOrderId ?? null,
      autoRenewing,
      needsAcknowledgement,
      reason: "Verified active Google Play subscription.",
    };
  }

  if (playResponse.subscriptionState === "SUBSCRIPTION_STATE_IN_GRACE_PERIOD" && hasFutureExpiry) {
    return {
      granted: true,
      status: "grace_period",
      planId: matchedPlan.id,
      productId: matchedPlan.playProductId,
      expiresAtMs: expiryMs,
      orderId: playResponse.latestOrderId ?? null,
      autoRenewing,
      needsAcknowledgement,
      reason: "Subscription is within the Google Play grace period.",
    };
  }

  return {
    granted: false,
    status: "inactive",
    planId: null,
    productId: input.productId,
    expiresAtMs: Number.isFinite(expiryMs) ? expiryMs : null,
    orderId: playResponse.latestOrderId ?? null,
    autoRenewing,
    needsAcknowledgement: false,
    reason: `Subscription is not active (${playResponse.subscriptionState ?? "UNKNOWN"}).`,
  };
}

export function verifyTimingSafeSecret(
  provided: string | undefined | null,
  expected: string | undefined | null
): boolean {
  if (!provided || !expected) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

export function parsePlayRtdnEnvelope(
  body: unknown
): { ok: true; value: ParsedPlayRtdnNotification } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "RTDN payload must be a JSON object." };
  }
  const envelope = body as { message?: { data?: unknown } };
  const rawData = envelope.message?.data;
  if (typeof rawData !== "string" || !rawData.trim() || rawData.length > 16_384) {
    return { ok: false, error: "Missing or oversized Pub/Sub message.data." };
  }

  let decoded: Record<string, unknown>;
  try {
    const jsonText = Buffer.from(rawData, "base64").toString("utf8");
    decoded = JSON.parse(jsonText) as Record<string, unknown>;
  } catch {
    return { ok: false, error: "Could not decode base64 RTDN notification JSON." };
  }

  const packageName = typeof decoded.packageName === "string" ? decoded.packageName.trim() : "";
  if (!/^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(packageName)) {
    return { ok: false, error: "Invalid packageName inside RTDN notification." };
  }

  const eventTimeMillis =
    typeof decoded.eventTimeMillis === "string" || typeof decoded.eventTimeMillis === "number"
      ? Number(decoded.eventTimeMillis)
      : null;

  if (decoded.testNotification && typeof decoded.testNotification === "object") {
    return {
      ok: true,
      value: {
        packageName,
        eventTimeMillis: Number.isFinite(eventTimeMillis) ? eventTimeMillis : null,
        kind: "test",
        notificationType: null,
        purchaseToken: null,
        subscriptionId: null,
      },
    };
  }

  if (decoded.subscriptionNotification && typeof decoded.subscriptionNotification === "object") {
    const sub = decoded.subscriptionNotification as Record<string, unknown>;
    const purchaseToken = typeof sub.purchaseToken === "string" ? sub.purchaseToken.trim() : "";
    const subscriptionId = typeof sub.subscriptionId === "string" ? sub.subscriptionId.trim() : "";
    const notificationType = typeof sub.notificationType === "number" ? sub.notificationType : null;
    if (!purchaseToken || !subscriptionId) {
      return { ok: false, error: "Subscription RTDN missing purchaseToken or subscriptionId." };
    }
    return {
      ok: true,
      value: {
        packageName,
        eventTimeMillis: Number.isFinite(eventTimeMillis) ? eventTimeMillis : null,
        kind: "subscription",
        notificationType,
        purchaseToken,
        subscriptionId,
      },
    };
  }

  return {
    ok: true,
    value: {
      packageName,
      eventTimeMillis: Number.isFinite(eventTimeMillis) ? eventTimeMillis : null,
      kind: "other",
      notificationType: null,
      purchaseToken: null,
      subscriptionId: null,
    },
  };
}

interface GoogleServiceAccount {
  client_email: string;
  private_key: string;
  token_uri?: string;
}

function base64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

export async function getGoogleAccessToken(serviceAccountJson: string, scope: string): Promise<string> {
  const credentials = JSON.parse(serviceAccountJson) as GoogleServiceAccount;
  if (!credentials.client_email || !credentials.private_key) {
    throw new Error("Incomplete Google service account credentials.");
  }

  const now = Math.floor(Date.now() / 1000);
  const tokenUri = "https://oauth2.googleapis.com/token";
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claimSet = base64Url(
    JSON.stringify({
      iss: credentials.client_email,
      scope,
      aud: tokenUri,
      iat: now,
      exp: now + 3600,
    })
  );

  const signer = crypto.createSign("RSA-SHA256");
  signer.update(`${header}.${claimSet}`);
  const signature = base64Url(signer.sign(credentials.private_key));
  const assertion = `${header}.${claimSet}.${signature}`;

  const tokenResp = await fetch(tokenUri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });
  if (!tokenResp.ok) {
    throw new Error(`Google OAuth token exchange failed (${tokenResp.status}).`);
  }
  const { access_token } = (await tokenResp.json()) as { access_token?: string };
  if (!access_token) {
    throw new Error("Google OAuth token response did not include an access token.");
  }
  return access_token;
}

export async function fetchGooglePlaySubscriptionV2(
  input: PlayPurchaseVerificationInput,
  serviceAccountJson: string
): Promise<PlaySubscriptionV2Response> {
  const accessToken = await getGoogleAccessToken(
    serviceAccountJson,
    "https://www.googleapis.com/auth/androidpublisher"
  );

  const endpoint =
    `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/` +
    `${encodeURIComponent(input.packageName)}/purchases/subscriptionsv2/tokens/` +
    `${encodeURIComponent(input.purchaseToken)}`;

  const playResp = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!playResp.ok) {
    throw new Error(`Google Play Developer API verification failed (${playResp.status}).`);
  }
  return (await playResp.json()) as PlaySubscriptionV2Response;
}

/**
 * Acknowledges a verified Google Play subscription purchase as required by
 * Google Play Billing Policy (unacknowledged purchases auto-refund after 3 days).
 */
export async function acknowledgeGooglePlaySubscription(
  input: PlayPurchaseVerificationInput,
  serviceAccountJson: string
): Promise<void> {
  const accessToken = await getGoogleAccessToken(
    serviceAccountJson,
    "https://www.googleapis.com/auth/androidpublisher"
  );

  const endpoint =
    `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/` +
    `${encodeURIComponent(input.packageName)}/purchases/subscriptions/` +
    `${encodeURIComponent(input.productId)}/tokens/` +
    `${encodeURIComponent(input.purchaseToken)}:acknowledge`;

  const ackResp = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ developerPayload: `jaanify:${input.userId}` }),
  });
  if (!ackResp.ok) {
    throw new Error(`Google Play subscription acknowledgement failed (${ackResp.status}).`);
  }
}

/**
 * Persists a server-verified entitlement into Firestore `coupleEntitlements/{uid}`
 * using a server-side service account so client writes stay permanently blocked.
 */
export async function writeEntitlementToFirestore(
  projectId: string,
  uid: string,
  entitlement: VerifiedEntitlement,
  serviceAccountJson: string
): Promise<void> {
  if (!/^[a-z0-9-]{4,64}$/.test(projectId) || !/^[A-Za-z0-9_-]{1,128}$/.test(uid)) {
    throw new Error("Invalid Firestore projectId or uid.");
  }
  const accessToken = await getGoogleAccessToken(
    serviceAccountJson,
    "https://www.googleapis.com/auth/datastore"
  );

  const fields: Record<string, unknown> = {
    active: { booleanValue: entitlement.granted },
    status: { stringValue: entitlement.status },
    planId: entitlement.planId ? { stringValue: entitlement.planId } : { nullValue: null },
    productId: entitlement.productId ? { stringValue: entitlement.productId } : { nullValue: null },
    orderId: entitlement.orderId ? { stringValue: entitlement.orderId } : { nullValue: null },
    autoRenewing: { booleanValue: entitlement.autoRenewing },
    provider: { stringValue: "google_play_billing" },
    updatedAt: { timestampValue: new Date().toISOString() },
  };
  if (entitlement.expiresAtMs && Number.isFinite(entitlement.expiresAtMs)) {
    fields.expiresAt = { timestampValue: new Date(entitlement.expiresAtMs).toISOString() };
  } else {
    fields.expiresAt = { nullValue: null };
  }

  const endpoint =
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}` +
    `/databases/(default)/documents/coupleEntitlements/${encodeURIComponent(uid)}`;

  const resp = await fetch(endpoint, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fields }),
  });
  if (!resp.ok) {
    throw new Error(`Could not write verified entitlement to Firestore (${resp.status}).`);
  }
}
