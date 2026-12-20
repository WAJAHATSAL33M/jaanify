import { E as RotateCcw, G as Lock, Q as FileText, _ as Sparkles, at as Crown, gt as Check, jt as require_react, t as X, tt as ExternalLink, x as ShieldCheck, y as Smartphone } from "./icons-lSAGSWWR.js";
import { f as resolveApiUrl } from "./index-zITB2iHV.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/billing/playGatewayClient.ts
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
var import_react = require_react();
var GOOGLE_PLAY_BILLING_METHOD = "https://play.google.com/billing";
var DEFAULT_PLAY_PLANS = [{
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
		"Couple goals, wishlist & reminders"
	]
}, {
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
		"Private reminders & space themes"
	]
}];
var DEFAULT_PLAY_DISCLOSURE = "Billed via Google Play. Auto-renews unless canceled 24h before renewal in Google Play Subscriptions.";
async function detectPlayBillingEnvironment() {
	if (typeof window === "undefined") return {
		env: "web_browser",
		service: null
	};
	if (window.JaanifyPlayBilling && typeof window.JaanifyPlayBilling.launchPurchaseFlow === "function") return {
		env: "android_bridge",
		service: null
	};
	if (typeof window.getDigitalGoodsService === "function") try {
		const service = await window.getDigitalGoodsService(GOOGLE_PLAY_BILLING_METHOD);
		if (service) return {
			env: "digital_goods",
			service
		};
	} catch {}
	return {
		env: "web_browser",
		service: null
	};
}
function formatLocalizedPrice(currency, value, fallback) {
	const numeric = Number(value);
	if (!Number.isFinite(numeric)) return fallback;
	try {
		return new Intl.NumberFormat(void 0, {
			style: "currency",
			currency,
			maximumFractionDigits: 2
		}).format(numeric);
	} catch {
		return `${currency} ${value}`;
	}
}
async function loadGooglePlayCatalog() {
	let plans = [...DEFAULT_PLAY_PLANS];
	let billingConfigured = false;
	let packageName = "com.jaanify.app";
	let manageUrl = `https://play.google.com/store/account/subscriptions?package=${encodeURIComponent(packageName)}`;
	let shortDisclosure = DEFAULT_PLAY_DISCLOSURE;
	try {
		const resp = await fetch(resolveApiUrl("/api/billing/plans"), { method: "GET" });
		if (resp.ok) {
			const data = await resp.json();
			billingConfigured = Boolean(data.billingConfigured);
			if (data.packageName) packageName = data.packageName;
			if (data.manageUrl) manageUrl = data.manageUrl;
			if (Array.isArray(data.plans) && data.plans.length > 0) plans = data.plans;
			if (data.policy?.shortDisclosure) shortDisclosure = data.policy.shortDisclosure;
		}
	} catch {}
	const detected = await detectPlayBillingEnvironment();
	if (detected.env === "digital_goods" && detected.service) try {
		const skus = plans.map((p) => p.playProductId);
		const details = await detected.service.getDetails(skus);
		const bySku = new Map(details.map((item) => [item.itemId, item]));
		plans = plans.map((plan) => {
			const match = bySku.get(plan.playProductId);
			if (!match?.price?.currency || !match?.price?.value) return plan;
			const formatted = formatLocalizedPrice(match.price.currency, match.price.value, plan.priceDisplay);
			return {
				...plan,
				priceDisplay: formatted,
				rawPriceCurrency: match.price.currency,
				rawPriceValue: match.price.value,
				renewalSummary: plan.billingPeriod === "monthly" ? `${formatted}/month · Auto-renews monthly` : `${formatted}/year · Auto-renews yearly`
			};
		});
	} catch {}
	return {
		env: detected.env,
		billingConfigured,
		packageName,
		manageUrl,
		plans,
		shortDisclosure
	};
}
async function verifyPlayTokenOnServer(productId, purchaseToken, idToken) {
	if (!idToken) return {
		ok: false,
		error: "Please sign in again before completing your purchase."
	};
	const resp = await fetch(resolveApiUrl("/api/billing/verify-play-purchase"), {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${idToken}`
		},
		body: JSON.stringify({
			productId,
			purchaseToken
		})
	});
	const payload = await resp.json().catch(() => ({}));
	if (!resp.ok || !payload.entitlement?.granted) return {
		ok: false,
		entitlement: payload.entitlement,
		error: payload.error || payload.entitlement?.reason || "Google Play verification failed."
	};
	return {
		ok: true,
		entitlement: payload.entitlement,
		manageUrl: payload.manageUrl
	};
}
function resolvePaymentRequestAmount(plan) {
	return {
		currency: plan.rawPriceCurrency && /^[A-Z]{3}$/.test(plan.rawPriceCurrency) ? plan.rawPriceCurrency : "USD",
		value: plan.rawPriceValue && /^\d+(\.\d{1,6})?$/.test(plan.rawPriceValue) ? plan.rawPriceValue : plan.billingPeriod === "monthly" ? "2.99" : "20.99"
	};
}
async function launchGooglePlayPurchase(plan, userId, idToken) {
	const detected = await detectPlayBillingEnvironment();
	if (detected.env === "android_bridge" && window.JaanifyPlayBilling) try {
		if (window.JaanifyPlayBilling.listPurchases) {
			const owned = (await window.JaanifyPlayBilling.listPurchases().catch(() => [])).find((item) => item.itemId === plan.playProductId && item.purchaseToken);
			if (owned) {
				const restored = await verifyPlayTokenOnServer(owned.itemId, owned.purchaseToken, idToken);
				if (restored.ok) return restored;
			}
		}
		const nativeResult = await window.JaanifyPlayBilling.launchPurchaseFlow(plan.playProductId, userId);
		return await verifyPlayTokenOnServer(nativeResult.productId || plan.playProductId, nativeResult.purchaseToken, idToken);
	} catch (cause) {
		const msg = cause instanceof Error ? cause.message : "Purchase canceled.";
		return {
			ok: false,
			canceled: /cancel/i.test(msg),
			error: msg
		};
	}
	if (detected.env === "digital_goods" && typeof PaymentRequest !== "undefined") try {
		if (detected.service) {
			const owned = (await detected.service.listPurchases().catch(() => [])).find((item) => item.itemId === plan.playProductId && item.purchaseToken);
			if (owned) {
				const restored = await verifyPlayTokenOnServer(owned.itemId, owned.purchaseToken, idToken);
				if (restored.ok) return restored;
			}
		}
		const paymentMethods = [{
			supportedMethods: GOOGLE_PLAY_BILLING_METHOD,
			data: {
				sku: plan.playProductId,
				obfuscatedAccountId: userId
			}
		}];
		const paymentDetails = { total: {
			label: `Jaanify ${plan.name}`,
			amount: resolvePaymentRequestAmount(plan)
		} };
		const response = await new PaymentRequest(paymentMethods, paymentDetails).show();
		const details = response.details;
		const token = details.purchaseToken || details.token || "";
		if (!token) {
			await response.complete("fail");
			return {
				ok: false,
				error: "Google Play did not return a purchase token."
			};
		}
		const verified = await verifyPlayTokenOnServer(plan.playProductId, token, idToken);
		await response.complete(verified.ok ? "success" : "fail");
		return verified;
	} catch (cause) {
		if (cause instanceof DOMException && cause.name === "AbortError") return {
			ok: false,
			canceled: true,
			error: "Purchase canceled. You were not charged."
		};
		return {
			ok: false,
			error: cause instanceof Error ? cause.message : "Could not open Google Play checkout."
		};
	}
	return {
		ok: false,
		error: "Google Play Billing opens automatically when Jaanify is installed from the Google Play Store on Android."
	};
}
async function restoreGooglePlayPurchases(idToken) {
	if (!idToken) return {
		ok: false,
		error: "Please sign in again before restoring purchases."
	};
	const detected = await detectPlayBillingEnvironment();
	let purchases = [];
	if (detected.env === "digital_goods" && detected.service) purchases = await detected.service.listPurchases();
	else if (detected.env === "android_bridge" && window.JaanifyPlayBilling?.listPurchases) purchases = await window.JaanifyPlayBilling.listPurchases();
	else return {
		ok: false,
		error: "Restore Purchases connects to Google Play when opened from the Android Play Store app."
	};
	if (purchases.length === 0) return {
		ok: false,
		error: "No active Google Play subscription found for this account."
	};
	const resp = await fetch(resolveApiUrl("/api/billing/restore-play-purchases"), {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${idToken}`
		},
		body: JSON.stringify({ purchases: purchases.slice(0, 10).map((item) => ({
			productId: item.itemId,
			purchaseToken: item.purchaseToken
		})) })
	});
	const payload = await resp.json().catch(() => ({}));
	if (!resp.ok) return {
		ok: false,
		error: payload.error || "Could not restore purchases from Google Play."
	};
	if (!payload.restored || !payload.entitlement?.granted) return {
		ok: false,
		error: "No active Google Play subscription found for this account."
	};
	return {
		ok: true,
		entitlement: payload.entitlement,
		manageUrl: payload.manageUrl
	};
}
// src/components/PremiumModal.tsx
var import_jsx_runtime = require_jsx_runtime();
function PremiumModal({ open, userId, hasPremium, activePlanId, entitlement, complimentaryActive = false, complimentaryNeedsVerification = false, allowPreviewSandbox, onGetIdToken, onVerifiedEntitlement, onActivateSandboxPlan, onCancelSandboxPlan, onOpenPaymentPolicy, onClose }) {
	const [plans, setPlans] = (0, import_react.useState)([...DEFAULT_PLAY_PLANS]);
	const [playEnv, setPlayEnv] = (0, import_react.useState)("web_browser");
	const [manageUrl, setManageUrl] = (0, import_react.useState)("https://play.google.com/store/account/subscriptions?package=com.jaanify.app");
	const [disclosure, setDisclosure] = (0, import_react.useState)(DEFAULT_PLAY_DISCLOSURE);
	const [selectedPlan, setSelectedPlan] = (0, import_react.useState)(activePlanId === "couple_monthly" ? "couple_monthly" : "couple_yearly");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [restoring, setRestoring] = (0, import_react.useState)(false);
	const [statusMessage, setStatusMessage] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!open) return;
		let active = true;
		setError("");
		setStatusMessage("");
		loadGooglePlayCatalog().then((catalog) => {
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
					provider: "google_play_billing"
				});
				setStatusMessage("Google Play subscription verified & unlocked.");
				onClose();
				return;
			}
			if (result.canceled) setStatusMessage(result.error || "Purchase canceled. You were not charged.");
			else setError(result.error || "Google Play checkout could not be completed.");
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
			const result = await restoreGooglePlayPurchases(await onGetIdToken());
			if (result.ok && result.entitlement?.granted) {
				await onVerifiedEntitlement({
					active: true,
					planId: result.entitlement.planId,
					expiresAtMs: result.entitlement.expiresAtMs,
					status: result.entitlement.status,
					productId: result.entitlement.productId,
					orderId: result.entitlement.orderId,
					autoRenewing: result.entitlement.autoRenewing,
					provider: "google_play_billing"
				});
				setStatusMessage("Google Play subscription restored.");
				onClose();
			} else setStatusMessage(result.error || "No active Google Play subscription found.");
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Jaanify Google Play Premium",
		className: "fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full sm:max-w-sm max-h-[90vh] overflow-y-auto rounded-t-[24px] sm:rounded-[24px] bg-white shadow-2xl border border-[#F5D6E3]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative bg-gradient-to-br from-[#E91E63] via-[#D81B60] to-[#B0004C] px-4 pt-4 pb-4 text-white",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close Premium Plan modal",
						className: "absolute right-3.5 top-3.5 h-8 w-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
							className: "h-3 w-3",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Google Play Billing" })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-2 text-[17px] font-black tracking-tight",
						children: hasPremium ? "Partner Premium Active" : "Unlock Partner Features"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-0.5 text-[11.5px] text-white/90",
						children: "Upgrade to unlock couple space."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-4 space-y-3",
				children: [
					hasPremium && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3 flex items-center justify-between gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-8 w-8 rounded-full bg-[#16A34A] text-white flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-extrabold text-[#14532D]",
									children: isGooglePlayEntitlement ? "Google Play Active" : complimentaryActive ? "Complimentary VIP Active" : "Premium Active"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] text-[#166534] truncate",
									children: complimentaryActive && !isGooglePlayEntitlement ? "Free Full Access · All Features Unlocked" : activePlanId === "couple_monthly" ? "Couple Plus · $2.99/mo" : "Couple Pro · $20.99/yr"
								})]
							})]
						}), isGooglePlayEntitlement && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: manageUrl,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "shrink-0 rounded-full bg-white border border-[#BBF7D0] px-2.5 py-1 text-[10.5px] font-bold text-[#15803D] inline-flex items-center gap-1 hover:bg-[#DCFCE7]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Manage" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
								className: "h-3 w-3",
								"aria-hidden": "true"
							})]
						})]
					}),
					!hasPremium && complimentaryNeedsVerification && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[11.5px] font-medium text-[#92400E]",
						children: "Verify your email address to activate your complimentary VIP Premium access."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 gap-2",
						children: plans.map((plan) => {
							const isSelected = selectedPlan === plan.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSelectedPlan(plan.id),
								className: `w-full text-left rounded-xl border-2 px-3.5 py-2.5 transition-all cursor-pointer ${isSelected ? "border-[#E91E63] bg-[#FFF5FA] shadow-sm" : "border-[#F3D7E2] bg-white hover:border-[#F0B4CE]"}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[13px] font-extrabold text-[#1E141B]",
												children: plan.name
											}), plan.badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-full bg-[#E91E63] px-2 py-0.5 text-[9.5px] font-bold text-white",
												children: plan.badge
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-[#6B5A65] truncate",
											children: plan.renewalSummary
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-base font-black text-[#D81B60] tabular-nums shrink-0",
										children: plan.priceDisplay
									})]
								})
							}, plan.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-[#FFF8FB] border border-[#F5D6E3] p-3 space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 text-[11px] font-extrabold text-[#1E141B]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
								className: "h-3 w-3 text-[#E91E63]",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Premium Features" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-1.5",
							children: chosen.benefits.map((feat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-2 text-[11.5px] text-[#4A3B45]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "h-3.5 w-3.5 text-[#E91E63] shrink-0",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feat })]
							}, feat))
						})]
					}),
					!isNativePlayBilling && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 flex items-start gap-2 text-[11px] text-[#475569]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, {
							className: "h-3.5 w-3.5 text-[#E30076] shrink-0 mt-0.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Google Play Billing launches automatically in the Android Google Play app." })]
					}),
					statusMessage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "text-xs font-semibold text-[#15803D]",
						children: statusMessage
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-xs font-semibold text-[#9F1239]",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 pt-0.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: busy || restoring,
								onClick: () => void handleGooglePlaySubscribe(),
								className: "w-full min-h-[44px] rounded-xl jaanify-pink-btn text-white text-[13px] font-extrabold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), busy ? "Opening Google Play…" : `Subscribe via Google Play · ${chosen.priceDisplay}`]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: busy || restoring,
									onClick: () => void handleRestorePurchases(),
									className: "min-h-[36px] rounded-xl border border-[#F3D7E2] bg-white hover:bg-[#FFF5FA] text-[11px] font-bold text-[#7C5267] inline-flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
										className: "h-3 w-3",
										"aria-hidden": "true"
									}), restoring ? "Restoring…" : "Restore Purchases"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										onClose();
										onOpenPaymentPolicy();
									},
									className: "min-h-[36px] rounded-xl border border-[#F3D7E2] bg-white hover:bg-[#FFF5FA] text-[11px] font-bold text-[#7C5267] inline-flex items-center justify-center gap-1 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
										className: "h-3 w-3",
										"aria-hidden": "true"
									}), "Payment Policy"]
								})]
							}),
							allowPreviewSandbox && !isNativePlayBilling && !hasPremium && onActivateSandboxPlan && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: busy || restoring,
								onClick: () => void handlePreviewSandboxUnlock(),
								className: "w-full min-h-[36px] rounded-xl border border-dashed border-[#E30076]/40 bg-[#FFF5FA] hover:bg-[#FFEAF4] text-[11px] font-bold text-[#C4005C] cursor-pointer",
								children: "Preview Unlock (Test Mode · No Charge)"
							}),
							hasPremium && !isGooglePlayEntitlement && !complimentaryActive && onCancelSandboxPlan && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: busy || restoring,
								onClick: () => void handleCancelSandbox(),
								className: "w-full min-h-[36px] rounded-xl border border-[#F3D7E2] bg-white hover:bg-[#FFF5FA] text-[11px] font-bold text-[#7C5267] inline-flex items-center justify-center gap-1.5 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
									className: "h-3 w-3",
									"aria-hidden": "true"
								}), "Switch to Free Plan"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-1 border-t border-[#F7DFEC] space-y-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10.5px] text-[#6B5A65] leading-relaxed",
							children: disclosure
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2 text-[10.5px] text-[#7A6873]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
									className: "h-3 w-3 text-[#E91E63]",
									"aria-hidden": "true"
								}), "Google Play Verified"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: manageUrl,
								target: "_blank",
								rel: "noopener noreferrer",
								className: "font-bold text-[#C4005C] hover:underline inline-flex items-center gap-0.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cancel on Google Play" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
									className: "h-2.5 w-2.5",
									"aria-hidden": "true"
								})]
							})]
						})]
					})
				]
			})]
		})
	});
}
export { PremiumModal };
