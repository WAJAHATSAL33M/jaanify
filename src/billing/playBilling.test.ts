import test from "node:test";
import assert from "node:assert/strict";
import {
  APPROVED_PREMIUM_PLANS,
  buildPlayManageSubscriptionUrl,
  evaluatePlaySubscription,
  GOOGLE_PLAY_PAYMENT_POLICY,
  parsePlayRtdnEnvelope,
  validatePlayPurchaseInput,
  verifyTimingSafeSecret,
  type PremiumPlanDefinition,
} from "./playBilling";
import { DEFAULT_PLAY_PLANS, resolvePaymentRequestAmount } from "./playGatewayClient";

const SAMPLE_CATALOG: readonly PremiumPlanDefinition[] = [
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
    benefits: ["Important dates & countdowns"],
  },
];

test("APPROVED_PREMIUM_PLANS exposes valid Google Play monthly and yearly subscriptions with policy disclosures", () => {
  assert.equal(APPROVED_PREMIUM_PLANS.length, 2);
  const monthly = APPROVED_PREMIUM_PLANS.find((p) => p.id === "couple_monthly");
  const yearly = APPROVED_PREMIUM_PLANS.find((p) => p.id === "couple_yearly");
  assert.ok(monthly && yearly);
  assert.equal(monthly.playProductId, "jaanify_couple_plus_monthly");
  assert.equal(yearly.playProductId, "jaanify_couple_pro_yearly");
  assert.ok(GOOGLE_PLAY_PAYMENT_POLICY.sections.length >= 6);
  assert.match(GOOGLE_PLAY_PAYMENT_POLICY.shortDisclosure, /auto-renew/i);
  assert.match(GOOGLE_PLAY_PAYMENT_POLICY.cancelInstructions, /Google Play/i);
});

test("buildPlayManageSubscriptionUrl builds safe Google Play subscription management URLs", () => {
  const url = buildPlayManageSubscriptionUrl("com.jaanify.app", "jaanify_couple_pro_yearly");
  assert.equal(
    url,
    "https://play.google.com/store/account/subscriptions?package=com.jaanify.app&sku=jaanify_couple_pro_yearly"
  );
  const fallback = buildPlayManageSubscriptionUrl("bad package!", "invalid sku!");
  assert.equal(
    fallback,
    "https://play.google.com/store/account/subscriptions?package=com.jaanify.app"
  );
});

test("validatePlayPurchaseInput rejects malformed identifiers and tokens", () => {
  assert.equal(validatePlayPurchaseInput(null).ok, false);
  assert.equal(
    validatePlayPurchaseInput({
      userId: "bad user",
      packageName: "com.jaanify.app",
      productId: "jaanify_couple_plus_monthly",
      purchaseToken: "tok_1234567890abcdef",
    }).ok,
    false
  );
  assert.equal(
    validatePlayPurchaseInput({
      userId: "uid_valid_1",
      packageName: "com.jaanify.app",
      productId: "jaanify_couple_plus_monthly",
      purchaseToken: "short",
    }).ok,
    false
  );
  const valid = validatePlayPurchaseInput({
    userId: "uid_valid_1",
    packageName: "com.jaanify.app",
    productId: "jaanify_couple_plus_monthly",
    purchaseToken: "tok_1234567890abcdef123456",
  });
  assert.equal(valid.ok, true);
});

test("evaluatePlaySubscription grants only verified active or grace-period subscriptions matching catalog and user", () => {
  const nowMs = Date.parse("2026-12-15T12:00:00Z");
  const futureExpiry = "2027-01-15T12:00:00Z";
  const pastExpiry = "2026-12-01T12:00:00Z";

  const baseInput = {
    userId: "uid_owner_1",
    packageName: "com.jaanify.app",
    productId: "jaanify_couple_plus_monthly",
    purchaseToken: "tok_1234567890abcdef123456",
  };

  // Rejects when product not in approved server catalog
  const unapproved = evaluatePlaySubscription(
    { ...baseInput, productId: "unlisted_sku_99" },
    {
      subscriptionState: "SUBSCRIPTION_STATE_ACTIVE",
      lineItems: [{ productId: "unlisted_sku_99", expiryTime: futureExpiry }],
    },
    SAMPLE_CATALOG,
    nowMs
  );
  assert.equal(unapproved.granted, false);
  assert.equal(unapproved.status, "rejected");

  // Rejects when purchase belongs to a different account
  const wrongUser = evaluatePlaySubscription(
    baseInput,
    {
      subscriptionState: "SUBSCRIPTION_STATE_ACTIVE",
      externalAccountIdentifiers: { obfuscatedExternalAccountId: "uid_someone_else" },
      lineItems: [{ productId: baseInput.productId, expiryTime: futureExpiry }],
    },
    SAMPLE_CATALOG,
    nowMs
  );
  assert.equal(wrongUser.granted, false);
  assert.equal(wrongUser.status, "rejected");

  // Grants verified active subscription and flags pending acknowledgement
  const active = evaluatePlaySubscription(
    baseInput,
    {
      subscriptionState: "SUBSCRIPTION_STATE_ACTIVE",
      acknowledgementState: "ACKNOWLEDGEMENT_STATE_PENDING",
      externalAccountIdentifiers: { obfuscatedExternalAccountId: "uid_owner_1" },
      latestOrderId: "GPA.1234-5678",
      lineItems: [
        {
          productId: baseInput.productId,
          expiryTime: futureExpiry,
          autoRenewingPlan: { autoRenewEnabled: true },
        },
      ],
    },
    SAMPLE_CATALOG,
    nowMs
  );
  assert.equal(active.granted, true);
  assert.equal(active.status, "active");
  assert.equal(active.planId, "couple_monthly");
  assert.equal(active.autoRenewing, true);
  assert.equal(active.needsAcknowledgement, true);

  // Grants grace period while expiry is still in future
  const grace = evaluatePlaySubscription(
    baseInput,
    {
      subscriptionState: "SUBSCRIPTION_STATE_IN_GRACE_PERIOD",
      lineItems: [{ productId: baseInput.productId, expiryTime: futureExpiry }],
    },
    SAMPLE_CATALOG,
    nowMs
  );
  assert.equal(grace.granted, true);
  assert.equal(grace.status, "grace_period");

  // Denies expired subscription
  const expired = evaluatePlaySubscription(
    baseInput,
    {
      subscriptionState: "SUBSCRIPTION_STATE_ACTIVE",
      lineItems: [{ productId: baseInput.productId, expiryTime: pastExpiry }],
    },
    SAMPLE_CATALOG,
    nowMs
  );
  assert.equal(expired.granted, false);
  assert.equal(expired.status, "inactive");
});

test("verifyTimingSafeSecret and parsePlayRtdnEnvelope validate webhook secrets and Pub/Sub payloads", () => {
  assert.equal(verifyTimingSafeSecret("secret-token-123", "secret-token-123"), true);
  assert.equal(verifyTimingSafeSecret("secret-token-124", "secret-token-123"), false);
  assert.equal(verifyTimingSafeSecret("short", "secret-token-123"), false);
  assert.equal(verifyTimingSafeSecret("", ""), false);

  const subPayload = Buffer.from(
    JSON.stringify({
      version: "1.0",
      packageName: "com.jaanify.app",
      eventTimeMillis: "1765800000000",
      subscriptionNotification: {
        version: "1.0",
        notificationType: 2,
        purchaseToken: "tok_renewed_1234567890abcdef",
        subscriptionId: "jaanify_couple_pro_yearly",
      },
    }),
    "utf8"
  ).toString("base64");

  const parsedSub = parsePlayRtdnEnvelope({ message: { data: subPayload } });
  assert.equal(parsedSub.ok, true);
  if (parsedSub.ok) {
    assert.equal(parsedSub.value.kind, "subscription");
    assert.equal(parsedSub.value.subscriptionId, "jaanify_couple_pro_yearly");
    assert.equal(parsedSub.value.notificationType, 2);
  }

  const testPayload = Buffer.from(
    JSON.stringify({
      version: "1.0",
      packageName: "com.jaanify.app",
      testNotification: { version: "1.0" },
    }),
    "utf8"
  ).toString("base64");
  const parsedTest = parsePlayRtdnEnvelope({ message: { data: testPayload } });
  assert.equal(parsedTest.ok, true);
  if (parsedTest.ok) {
    assert.equal(parsedTest.value.kind, "test");
  }

  assert.equal(parsePlayRtdnEnvelope({ message: { data: "not-valid-json!!!" } }).ok, false);
});

test("resolvePaymentRequestAmount prefers localized Play Store currency and falls back safely", () => {
  const monthly = DEFAULT_PLAY_PLANS[0];
  assert.deepEqual(resolvePaymentRequestAmount(monthly), {
    currency: "USD",
    value: "2.99",
  });
  assert.deepEqual(
    resolvePaymentRequestAmount({
      ...monthly,
      rawPriceCurrency: "PKR",
      rawPriceValue: "1400.00",
    }),
    { currency: "PKR", value: "1400.00" }
  );
  assert.deepEqual(
    resolvePaymentRequestAmount({
      ...DEFAULT_PLAY_PLANS[1],
      rawPriceCurrency: "invalid",
      rawPriceValue: "bad",
    }),
    { currency: "USD", value: "20.99" }
  );
});
