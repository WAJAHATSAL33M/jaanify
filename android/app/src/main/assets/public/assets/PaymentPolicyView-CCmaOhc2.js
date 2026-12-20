import { Dt as ArrowLeft, tt as ExternalLink, x as ShieldCheck } from "./icons-lSAGSWWR.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/components/PaymentPolicyView.tsx
var import_jsx_runtime = require_jsx_runtime();
var PLAY_POLICY_SECTIONS = [
	{
		id: "billing_system",
		title: "1. Google Play Billing Only",
		summary: "All digital Partner Premium subscriptions on Android are billed exclusively via Google Play.",
		points: [
			"Jaanify follows Google Play's Payments Policy for in-app digital features and subscriptions.",
			"Jaanify never collects, views, or stores your card number, bank, or UPI credentials.",
			"Final local currency price and applicable taxes are shown by Google Play before you confirm."
		]
	},
	{
		id: "auto_renewal",
		title: "2. Pricing & Auto-Renewal",
		summary: "Couple Plus ($2.99/month) and Couple Pro ($20.99/year) renew automatically unless canceled.",
		points: [
			"Your Google Play account is charged only after you confirm inside the Google Play checkout sheet.",
			"Subscriptions auto-renew unless canceled at least 24 hours before the current billing period ends.",
			"Any future price change requires advance notice through Google Play Subscriptions Policy."
		]
	},
	{
		id: "cancellation",
		title: "3. Cancel Anytime on Google Play",
		summary: "Cancel or switch plans anytime directly inside Google Play Subscriptions.",
		points: [
			"Open Google Play → Profile icon → Payments & subscriptions → Subscriptions → Jaanify.",
			"Uninstalling Jaanify or deleting your account does not automatically cancel a Google Play subscription.",
			"After canceling, Partner Premium features remain active until the end of your paid cycle."
		]
	},
	{
		id: "refunds",
		title: "4. Refunds & Billing Support",
		summary: "All refunds follow Google Play's official refund rules.",
		points: [
			"Request a refund within 48 hours directly from Google Play Order History.",
			"For older billing issues, contact Jaanify Help & Support with your Google Play Order ID (GPA.xxxx).",
			"Approved refunds revoke Partner Premium access once Google Play confirms the refund."
		]
	},
	{
		id: "grace_restore",
		title: "5. Grace Period & Restore Purchases",
		summary: "Access stays protected during payment retries and across device reinstalls.",
		points: ["If a renewal payment fails, Google Play grants a short grace period while you update your payment method.", "On a new device or reinstall, tap Restore Purchases in the Premium sheet to sync your subscription."]
	},
	{
		id: "security",
		title: "6. Server-Side Purchase Verification",
		summary: "Every purchase is verified with Google Play servers before Partner features unlock.",
		points: ["Jaanify validates your purchase token and account binding via Google Play Developer API (Subscriptions V2).", "Verified purchases are acknowledged within Google Play's 3-day policy window to prevent auto-refunds."]
	}
];
function PaymentPolicyView({ packageName = "com.jaanify.app", onBack }) {
	const safePkg = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(packageName) ? packageName : "com.jaanify.app";
	const manageUrl = `https://play.google.com/store/account/subscriptions?package=${encodeURIComponent(safePkg)}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "payment-policy-view",
		className: "px-4 sm:px-6 pt-3.5 pb-8 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center gap-3.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onBack,
					"aria-label": "Back",
					className: "h-10 w-10 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 transition-colors cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
						className: "h-5 w-5",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-[20px] font-black tracking-tight text-[#101828] truncate",
						children: "Payment & Billing Policy"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11.5px] text-[#6A7282]",
						children: "Google Play Billing · Updated Dec 2026"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-[22px] bg-gradient-to-br from-[#FFF0F7] to-white border border-pink-100 p-4 space-y-2.5 shadow-[0_4px_18px_-6px_rgba(227,0,118,0.1)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 text-[#C4005C]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
							className: "h-5 w-5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-extrabold",
							children: "Google Play Store Compliant Billing"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-[#4A3B45] leading-relaxed",
						children: [
							"All Jaanify Partner Premium subscriptions on Android are processed securely through",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "font-bold text-[#101828]",
								children: "Google Play Billing"
							}),
							". Manage, switch, or cancel your subscription anytime directly in Google Play."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: manageUrl,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "inline-flex items-center gap-1.5 rounded-full bg-[#E30076] hover:bg-[#C4005C] text-white px-4 py-2 text-xs font-bold transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Manage Subscriptions on Google Play" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: PLAY_POLICY_SECTIONS.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "jaanify-card rounded-[20px] p-4 space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-[14px] font-extrabold text-[#101828]",
							children: section.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-[#C4005C]",
							children: section.summary
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "space-y-1.5 pt-0.5",
							children: section.points.map((point) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "text-xs text-[#4B5563] leading-relaxed flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-[#E30076] font-black shrink-0",
									children: "•"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: point })]
							}, point))
						})
					]
				}, section.id))
			})
		]
	});
}
export { PaymentPolicyView };
