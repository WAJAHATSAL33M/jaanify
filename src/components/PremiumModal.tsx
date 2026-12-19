import { useEffect, useState } from "react";
import {
  Check,
  Crown,
  ExternalLink,
  FileText,
  Lock,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import {
  DEFAULT_PLAY_DISCLOSURE,
  DEFAULT_PLAY_PLANS,
  launchGooglePlayPurchase,
  loadGooglePlayCatalog,
  restoreGooglePlayPurchases,
  type PlayCatalogPlan,
  type PlayGatewayEnvironment,
} from "../billing/playGatewayClient";
import type { CoupleEntitlement, JaanifyPremiumPlan } from "../couple/model";

interface PremiumModalProps {
  open: boolean;
  userId: string;
  hasPremium: boolean;
  activePlanId: string | null;
  entitlement: CoupleEntitlement | null;
  complimentaryActive?: boolean;
  complimentaryNeedsVerification?: boolean;
  allowPreviewSandbox: boolean;
  onGetIdToken: () => Promise<string | null>;
  onVerifiedEntitlement: (entitlement: CoupleEntitlement) => Promise<void>;
  onActivateSandboxPlan?: (planId: JaanifyPremiumPlan["id"]) => Promise<void>;
  onCancelSandboxPlan?: () => Promise<void>;
  onOpenPaymentPolicy: () => void;
  onClose: () => void;
}

export function PremiumModal({
  open,
  userId,
  hasPremium,
  activePlanId,
  entitlement,
  complimentaryActive = false,
  complimentaryNeedsVerification = false,
  allowPreviewSandbox,
  onGetIdToken,
  onVerifiedEntitlement,
  onActivateSandboxPlan,
  onCancelSandboxPlan,
  onOpenPaymentPolicy,
  onClose,
}: PremiumModalProps) {
  const [plans, setPlans] = useState<PlayCatalogPlan[]>([...DEFAULT_PLAY_PLANS]);
  const [playEnv, setPlayEnv] = useState<PlayGatewayEnvironment>("web_browser");
  const [manageUrl, setManageUrl] = useState(
    "https://play.google.com/store/account/subscriptions?package=com.jaanify.app"
  );
  const [disclosure, setDisclosure] = useState(DEFAULT_PLAY_DISCLOSURE);
  const [selectedPlan, setSelectedPlan] = useState<JaanifyPremiumPlan["id"]>(
    activePlanId === "couple_monthly" ? "couple_monthly" : "couple_yearly"
  );
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    let active = true;
    setError("");
    setStatusMessage("");
    void loadGooglePlayCatalog().then((catalog) => {
      if (!active) return;
      setPlans(catalog.plans);
      setPlayEnv(catalog.env);
      setManageUrl(catalog.manageUrl);
      setDisclosure(catalog.shortDisclosure);
    });
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;

  const chosen = plans.find((p) => p.id === selectedPlan) ?? plans[plans.length - 1];
  const isNativePlayBilling = playEnv === "digital_goods" || playEnv === "android_bridge";
  const isGooglePlayEntitlement = Boolean(entitlement?.active && entitlement.provider === "google_play_billing");

  async function handleGooglePlaySubscribe() {
    setBusy(true);
    setError("");
    setStatusMessage("");
    try {
      const idToken = await onGetIdToken();
      const result = await launchGooglePlayPurchase(chosen, userId, idToken);
      if (result.ok && result.entitlement?.granted) {
        await onVerifiedEntitlement({
          active: true,
          planId: result.entitlement.planId,
          expiresAtMs: result.entitlement.expiresAtMs,
          status: result.entitlement.status,
          productId: result.entitlement.productId,
          orderId: result.entitlement.orderId,
          autoRenewing: result.entitlement.autoRenewing,
          provider: "google_play_billing",
        });
        setStatusMessage("Google Play subscription verified & unlocked.");
        onClose();
        return;
      }
      if (result.canceled) {
        setStatusMessage(result.error || "Purchase canceled. You were not charged.");
      } else {
        setError(result.error || "Google Play checkout could not be completed.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not connect to Google Play Billing.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRestorePurchases() {
    setRestoring(true);
    setError("");
    setStatusMessage("");
    try {
      const idToken = await onGetIdToken();
      const result = await restoreGooglePlayPurchases(idToken);
      if (result.ok && result.entitlement?.granted) {
        await onVerifiedEntitlement({
          active: true,
          planId: result.entitlement.planId,
          expiresAtMs: result.entitlement.expiresAtMs,
          status: result.entitlement.status,
          productId: result.entitlement.productId,
          orderId: result.entitlement.orderId,
          autoRenewing: result.entitlement.autoRenewing,
          provider: "google_play_billing",
        });
        setStatusMessage("Google Play subscription restored.");
        onClose();
      } else {
        setStatusMessage(result.error || "No active Google Play subscription found.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not restore purchases.");
    } finally {
      setRestoring(false);
    }
  }

  async function handlePreviewSandboxUnlock() {
    if (!onActivateSandboxPlan) return;
    setBusy(true);
    setError("");
    try {
      await onActivateSandboxPlan(selectedPlan);
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not activate preview unlock.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCancelSandbox() {
    if (!onCancelSandboxPlan) return;
    setBusy(true);
    setError("");
    try {
      await onCancelSandboxPlan();
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not update preview plan.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Jaanify Google Play Premium"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-sm max-h-[90vh] overflow-y-auto rounded-t-[24px] sm:rounded-[24px] bg-white shadow-2xl border border-[#F5D6E3]">
        {/* Compact Header Banner */}
        <div className="relative bg-gradient-to-br from-[#E91E63] via-[#D81B60] to-[#B0004C] px-4 pt-4 pb-4 text-white">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Premium Plan modal"
            className="absolute right-3.5 top-3.5 h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
            <Crown className="h-3 w-3" aria-hidden="true" />
            <span>Google Play Billing</span>
          </div>

          <h2 className="mt-2 text-[17px] font-black tracking-tight">
            {hasPremium ? "Partner Premium Active" : "Unlock Partner Features"}
          </h2>
          <p className="mt-0.5 text-[11.5px] text-white/90">
            Upgrade to unlock couple space.
          </p>
        </div>

        <div className="p-4 space-y-3">
          {hasPremium && (
            <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-8 w-8 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#14532D]">
                    {isGooglePlayEntitlement
                      ? "Google Play Active"
                      : complimentaryActive
                        ? "Complimentary VIP Active"
                        : "Premium Active"}
                  </p>
                  <p className="text-[11px] text-[#166534] truncate">
                    {complimentaryActive && !isGooglePlayEntitlement
                      ? "Free Full Access · All Features Unlocked"
                      : activePlanId === "couple_monthly"
                        ? "Couple Plus · $2.99/mo"
                        : "Couple Pro · $20.99/yr"}
                  </p>
                </div>
              </div>
              {isGooglePlayEntitlement && (
                <a
                  href={manageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-full bg-white border border-[#BBF7D0] px-2.5 py-1 text-[10.5px] font-bold text-[#15803D] inline-flex items-center gap-1 hover:bg-[#DCFCE7]"
                >
                  <span>Manage</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
          )}

          {!hasPremium && complimentaryNeedsVerification && (
            <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[11.5px] font-medium text-[#92400E]">
              Verify your email address to activate your complimentary VIP Premium access.
            </div>
          )}

          {/* Compact Plan Selector with Google Play recurring billing clarity */}
          <div className="grid grid-cols-1 gap-2">
            {plans.map((plan) => {
              const isSelected = selectedPlan === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`w-full text-left rounded-xl border-2 px-3.5 py-2.5 transition-all cursor-pointer ${
                    isSelected
                      ? "border-[#E91E63] bg-[#FFF5FA] shadow-sm"
                      : "border-[#F3D7E2] bg-white hover:border-[#F0B4CE]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-extrabold text-[#1E141B]">{plan.name}</span>
                        {plan.badge && (
                          <span className="rounded-full bg-[#E91E63] px-2 py-0.5 text-[9.5px] font-bold text-white">
                            {plan.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#6B5A65] truncate">{plan.renewalSummary}</p>
                    </div>
                    <span className="text-base font-black text-[#D81B60] tabular-nums shrink-0">
                      {plan.priceDisplay}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Compact 4-5 Word Feature Points */}
          <div className="rounded-xl bg-[#FFF8FB] border border-[#F5D6E3] p-3 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#1E141B]">
              <Sparkles className="h-3 w-3 text-[#E91E63]" aria-hidden="true" />
              <span>Premium Features</span>
            </div>
            <ul className="space-y-1.5">
              {chosen.benefits.map((feat) => (
                <li key={feat} className="flex items-center gap-2 text-[11.5px] text-[#4A3B45]">
                  <Check className="h-3.5 w-3.5 text-[#E91E63] shrink-0" aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Environment notice when opened on Web outside Google Play Android TWA */}
          {!isNativePlayBilling && (
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 flex items-start gap-2 text-[11px] text-[#475569]">
              <Smartphone className="h-3.5 w-3.5 text-[#E30076] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Google Play Billing launches automatically in the Android Google Play app.
              </span>
            </div>
          )}

          {statusMessage && (
            <p role="status" className="text-xs font-semibold text-[#15803D]">
              {statusMessage}
            </p>
          )}

          {error && (
            <p role="alert" className="text-xs font-semibold text-[#9F1239]">
              {error}
            </p>
          )}

          {/* Primary Google Play Billing CTA + Restore Purchases */}
          <div className="space-y-2 pt-0.5">
            <button
              type="button"
              disabled={busy || restoring}
              onClick={() => void handleGooglePlaySubscribe()}
              className="w-full min-h-[44px] rounded-xl jaanify-pink-btn text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
            >
              <Crown className="h-4 w-4" aria-hidden="true" />
              {busy
                ? "Opening Google Play…"
                : `Subscribe via Google Play · ${chosen.priceDisplay}`}
            </button>

            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={busy || restoring}
                onClick={() => void handleRestorePurchases()}
                className="min-h-[36px] rounded-xl border border-[#F3D7E2] bg-white hover:bg-[#FFF5FA] text-[11px] font-bold text-[#7C5267] inline-flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                {restoring ? "Restoring…" : "Restore Purchases"}
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenPaymentPolicy();
                }}
                className="min-h-[36px] rounded-xl border border-[#F3D7E2] bg-white hover:bg-[#FFF5FA] text-[11px] font-bold text-[#7C5267] inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <FileText className="h-3 w-3" aria-hidden="true" />
                Payment Policy
              </button>
            </div>

            {allowPreviewSandbox && !isNativePlayBilling && !hasPremium && onActivateSandboxPlan && (
              <button
                type="button"
                disabled={busy || restoring}
                onClick={() => void handlePreviewSandboxUnlock()}
                className="w-full min-h-[36px] rounded-xl border border-dashed border-[#E30076]/40 bg-[#FFF5FA] hover:bg-[#FFEAF4] text-[11px] font-bold text-[#C4005C] cursor-pointer"
              >
                Preview Unlock (Test Mode · No Charge)
              </button>
            )}

            {hasPremium && !isGooglePlayEntitlement && !complimentaryActive && onCancelSandboxPlan && (
              <button
                type="button"
                disabled={busy || restoring}
                onClick={() => void handleCancelSandbox()}
                className="w-full min-h-[36px] rounded-xl border border-[#F3D7E2] bg-white hover:bg-[#FFF5FA] text-[11px] font-bold text-[#7C5267] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                Switch to Free Plan
              </button>
            )}
          </div>

          {/* Mandatory Google Play Subscriptions Auto-Renewal Disclosure */}
          <div className="pt-1 border-t border-[#F7DFEC] space-y-1.5">
            <p className="text-[10.5px] text-[#6B5A65] leading-relaxed">
              {disclosure}
            </p>
            <div className="flex items-center justify-between gap-2 text-[10.5px] text-[#7A6873]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3 w-3 text-[#E91E63]" aria-hidden="true" />
                Google Play Verified
              </span>
              <a
                href={manageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#C4005C] hover:underline inline-flex items-center gap-0.5"
              >
                <span>Cancel on Google Play</span>
                <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
