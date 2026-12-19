/**
 * Client-side Google Play Billing Gateway (Digital Goods API + Payment Request API
 * for Android Trusted Web Activity / Google Play Store apps, plus optional Android
 * WebView bridge and server-side purchase verification).
 *
 * Strictly complies with Google Play Payments Policy:
 * - Uses https://play.google.com/billing for Android digital subscriptions.
 * - Never collects or stores raw payment card data.
 * - Always verifies purchase tokens server-side via /api/billing/verify-play-purchase.
 */
import { resolveApiUrl } from "../config/apiBase";

export interface DigitalGoodsItemDetails {
  itemId: string;
  title?: string;
  description?: string;
  price?: {
    currency: string;
    value: string;
  };
  subscriptionPeriod?: string;
}

export interface DigitalGoodsPurchaseDetails {
  itemId: string;
  purchaseToken: string;
}

export interface DigitalGoodsService {
  getDetails(itemIds: string[]): Promise<DigitalGoodsItemDetails[]>;
  listPurchases(): Promise<DigitalGoodsPurchaseDetails[]>;
}

export interface JaanifyAndroidBillingBridge {
  launchPurchaseFlow(productId: string, obfuscatedAccountId: string): Promise<{
    productId: string;
    purchaseToken: string;
  }>;
  listPurchases?(): Promise<DigitalGoodsPurchaseDetails[]>;
}

declare global {
  interface Window {
    getDigitalGoodsService?: (serviceProvider: string) => Promise<DigitalGoodsService>;
    JaanifyPlayBilling?: JaanifyAndroidBillingBridge;
  }
}

export type PlayGatewayEnvironment = "digital_goods" | "android_bridge" | "web_browser";

export interface PlayCatalogPlan {
  id: "couple_monthly" | "couple_yearly";
  playProductId: string;
  basePlanId: string;
  name: string;
  priceDisplay: string;
  rawPriceCurrency?: string;
  rawPriceValue?: string;
  billingPeriod: "monthly" | "yearly";
  renewalSummary: string;
  badge?: string;
  benefits: string[];
}

export interface PlayPolicyResponse {
  provider: string;
  packageName: string;
  manageUrl: string;
  billingConfigured: boolean;
  plans: PlayCatalogPlan[];
  shortDisclosure: string;
  cancelInstructions: string;
}

export interface PlayPurchaseResult {
  ok: boolean;
  entitlement?: {
    granted: boolean;
    status: "active" | "grace_period" | "inactive" | "rejected";
    planId: string | null;
    productId: string | null;
    expiresAtMs: number | null;
    orderId: string | null;
    autoRenewing: boolean;
    reason: string;
  };
  manageUrl?: string;
  error?: string;
  canceled?: boolean;
}

export const GOOGLE_PLAY_BILLING_METHOD = "https://play.google.com/billing";

export const DEFAULT_PLAY_PLANS: readonly PlayCatalogPlan[] = [
  {
    id: "couple_monthly",
    playProductId: "jaanify_couple_plus_monthly",
    basePlanId: "monthly",
    name: "Couple Plus",
    priceDisplay: "$2.99",
    billingPeriod: "monthly",
    renewalSummary: "$2.99/month · Auto-renews monthly",
    benefits: [
      "View anyone's partner status",
      "Important dates & countdowns",
      "Shared memories & love notes",
      "Couple goals, wishlist & reminders",
    ],
  },
  {
    id: "couple_yearly",
    playProductId: "jaanify_couple_pro_yearly",
    basePlanId: "yearly",
    name: "Couple Pro",
    priceDisplay: "$20.99",
    billingPeriod: "yearly",
    renewalSummary: "$20.99/year · Auto-renews yearly",
    badge: "Best Value",
    benefits: [
      "All Couple Plus features included",
      "View anyone's partner status",
      "Priority KYC & couple badge",
      "Private reminders & space themes",
    ],
  },
];

export const DEFAULT_PLAY_DISCLOSURE =
  "Billed via Google Play. Auto-renews unless canceled 24h before renewal in Google Play Subscriptions.";

export async function detectPlayBillingEnvironment(): Promise<{
  env: PlayGatewayEnvironment;
  service: DigitalGoodsService | null;
}> {
  if (typeof window === "undefined") {
    return { env: "web_browser", service: null };
  }
  if (window.JaanifyPlayBilling && typeof window.JaanifyPlayBilling.launchPurchaseFlow === "function") {
    return { env: "android_bridge", service: null };
  }
  if (typeof window.getDigitalGoodsService === "function") {
    try {
      const service = await window.getDigitalGoodsService(GOOGLE_PLAY_BILLING_METHOD);
      if (service) {
        return { env: "digital_goods", service };
      }
    } catch {
      // Digital Goods API only activates inside a verified Google Play TWA
    }
  }
  return { env: "web_browser", service: null };
}

function formatLocalizedPrice(currency: string, value: string, fallback: string): string {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(numeric);
  } catch {
    return `${currency} ${value}`;
  }
}

export async function loadGooglePlayCatalog(): Promise<{
  env: PlayGatewayEnvironment;
  billingConfigured: boolean;
  packageName: string;
  manageUrl: string;
  plans: PlayCatalogPlan[];
  shortDisclosure: string;
}> {
  let plans: PlayCatalogPlan[] = [...DEFAULT_PLAY_PLANS];
  let billingConfigured = false;
  let packageName = "com.jaanify.app";
  let manageUrl = `https://play.google.com/store/account/subscriptions?package=${encodeURIComponent(packageName)}`;
  let shortDisclosure = DEFAULT_PLAY_DISCLOSURE;

  try {
    const resp = await fetch(resolveApiUrl("/api/billing/plans"), { method: "GET" });
    if (resp.ok) {
      const data = (await resp.json()) as {
        billingConfigured?: boolean;
        packageName?: string;
        manageUrl?: string;
        plans?: PlayCatalogPlan[];
        policy?: { shortDisclosure?: string };
      };
      billingConfigured = Boolean(data.billingConfigured);
      if (data.packageName) packageName = data.packageName;
      if (data.manageUrl) manageUrl = data.manageUrl;
      if (Array.isArray(data.plans) && data.plans.length > 0) {
        plans = data.plans;
      }
      if (data.policy?.shortDisclosure) {
        shortDisclosure = data.policy.shortDisclosure;
      }
    }
  } catch {
    // Keep safe defaults when API is unreachable
  }

  const detected = await detectPlayBillingEnvironment();
  if (detected.env === "digital_goods" && detected.service) {
    try {
      const skus = plans.map((p) => p.playProductId);
      const details = await detected.service.getDetails(skus);
      const bySku = new Map(details.map((item) => [item.itemId, item]));
      plans = plans.map((plan) => {
        const match = bySku.get(plan.playProductId);
        if (!match?.price?.currency || !match?.price?.value) return plan;
        const formatted = formatLocalizedPrice(
          match.price.currency,
          match.price.value,
          plan.priceDisplay
        );
          return {
            ...plan,
            priceDisplay: formatted,
            rawPriceCurrency: match.price.currency,
            rawPriceValue: match.price.value,
            renewalSummary:
              plan.billingPeriod === "monthly"
                ? `${formatted}/month · Auto-renews monthly`
                : `${formatted}/year · Auto-renews yearly`,
          };
        });
    } catch {
      // Fall back to catalog display prices if Play store details fail
    }
  }

  return {
    env: detected.env,
    billingConfigured,
    packageName,
    manageUrl,
    plans,
    shortDisclosure,
  };
}

export async function verifyPlayTokenOnServer(
  productId: string,
  purchaseToken: string,
  idToken: string | null
): Promise<PlayPurchaseResult> {
  if (!idToken) {
    return { ok: false, error: "Please sign in again before completing your purchase." };
  }
  const resp = await fetch(resolveApiUrl("/api/billing/verify-play-purchase"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ productId, purchaseToken }),
  });
  const payload = (await resp.json().catch(() => ({}))) as {
    entitlement?: PlayPurchaseResult["entitlement"];
    manageUrl?: string;
    error?: string;
  };
  if (!resp.ok || !payload.entitlement?.granted) {
    return {
      ok: false,
      entitlement: payload.entitlement,
      error: payload.error || payload.entitlement?.reason || "Google Play verification failed.",
    };
  }
  return {
    ok: true,
    entitlement: payload.entitlement,
    manageUrl: payload.manageUrl,
  };
}

export function resolvePaymentRequestAmount(plan: PlayCatalogPlan): {
  currency: string;
  value: string;
} {
  const currency =
    plan.rawPriceCurrency && /^[A-Z]{3}$/.test(plan.rawPriceCurrency)
      ? plan.rawPriceCurrency
      : "USD";
  const value =
    plan.rawPriceValue && /^\d+(\.\d{1,6})?$/.test(plan.rawPriceValue)
      ? plan.rawPriceValue
      : plan.billingPeriod === "monthly"
        ? "2.99"
        : "20.99";
  return { currency, value };
}

export async function launchGooglePlayPurchase(
  plan: PlayCatalogPlan,
  userId: string,
  idToken: string | null
): Promise<PlayPurchaseResult> {
  const detected = await detectPlayBillingEnvironment();

  if (detected.env === "android_bridge" && window.JaanifyPlayBilling) {
    try {
      if (window.JaanifyPlayBilling.listPurchases) {
        const existing = await window.JaanifyPlayBilling.listPurchases().catch(() => []);
        const owned = existing.find((item) => item.itemId === plan.playProductId && item.purchaseToken);
        if (owned) {
          const restored = await verifyPlayTokenOnServer(
            owned.itemId,
            owned.purchaseToken,
            idToken
          );
          if (restored.ok) return restored;
        }
      }
      const nativeResult = await window.JaanifyPlayBilling.launchPurchaseFlow(
        plan.playProductId,
        userId
      );
      return await verifyPlayTokenOnServer(
        nativeResult.productId || plan.playProductId,
        nativeResult.purchaseToken,
        idToken
      );
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : "Purchase canceled.";
      return { ok: false, canceled: /cancel/i.test(msg), error: msg };
    }
  }

  if (detected.env === "digital_goods" && typeof PaymentRequest !== "undefined") {
    try {
      if (detected.service) {
        const existing = await detected.service.listPurchases().catch(() => []);
        const owned = existing.find((item) => item.itemId === plan.playProductId && item.purchaseToken);
        if (owned) {
          const restored = await verifyPlayTokenOnServer(
            owned.itemId,
            owned.purchaseToken,
            idToken
          );
          if (restored.ok) return restored;
        }
      }

      const paymentMethods: PaymentMethodData[] = [
        {
          supportedMethods: GOOGLE_PLAY_BILLING_METHOD,
          data: {
            sku: plan.playProductId,
            obfuscatedAccountId: userId,
          },
        },
      ];
      const paymentDetails: PaymentDetailsInit = {
        total: {
          label: `Jaanify ${plan.name}`,
          amount: resolvePaymentRequestAmount(plan),
        },
      };
      const request = new PaymentRequest(paymentMethods, paymentDetails);
      const response = await request.show();
      const details = response.details as { purchaseToken?: string; token?: string };
      const token = details.purchaseToken || details.token || "";
      if (!token) {
        await response.complete("fail");
        return { ok: false, error: "Google Play did not return a purchase token." };
      }

      const verified = await verifyPlayTokenOnServer(plan.playProductId, token, idToken);
      await response.complete(verified.ok ? "success" : "fail");
      return verified;
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") {
        return { ok: false, canceled: true, error: "Purchase canceled. You were not charged." };
      }
      return {
        ok: false,
        error: cause instanceof Error ? cause.message : "Could not open Google Play checkout.",
      };
    }
  }

  return {
    ok: false,
    error:
      "Google Play Billing opens automatically when Jaanify is installed from the Google Play Store on Android.",
  };
}

export async function restoreGooglePlayPurchases(
  idToken: string | null
): Promise<PlayPurchaseResult> {
  if (!idToken) {
    return { ok: false, error: "Please sign in again before restoring purchases." };
  }

  const detected = await detectPlayBillingEnvironment();
  let purchases: DigitalGoodsPurchaseDetails[] = [];

  if (detected.env === "digital_goods" && detected.service) {
    purchases = await detected.service.listPurchases();
  } else if (detected.env === "android_bridge" && window.JaanifyPlayBilling?.listPurchases) {
    purchases = await window.JaanifyPlayBilling.listPurchases();
  } else {
    return {
      ok: false,
      error: "Restore Purchases connects to Google Play when opened from the Android Play Store app.",
    };
  }

  if (purchases.length === 0) {
    return { ok: false, error: "No active Google Play subscription found for this account." };
  }

  const resp = await fetch(resolveApiUrl("/api/billing/restore-play-purchases"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      purchases: purchases.slice(0, 10).map((item) => ({
        productId: item.itemId,
        purchaseToken: item.purchaseToken,
      })),
    }),
  });
  const payload = (await resp.json().catch(() => ({}))) as {
    restored?: boolean;
    entitlement?: PlayPurchaseResult["entitlement"];
    manageUrl?: string;
    error?: string;
  };

  if (!resp.ok) {
    return { ok: false, error: payload.error || "Could not restore purchases from Google Play." };
  }
  if (!payload.restored || !payload.entitlement?.granted) {
    return { ok: false, error: "No active Google Play subscription found for this account." };
  }
  return {
    ok: true,
    entitlement: payload.entitlement,
    manageUrl: payload.manageUrl,
  };
}
