import { Ct as BellRing, Dt as ArrowLeft, N as PhoneMissed, P as PhoneIncoming, S as ShieldAlert, St as Bell, gt as Check, jt as require_react, t as X, x as ShieldCheck } from "./icons-lSAGSWWR.js";
import { r as requestBrowserNotificationPermission, t as getBrowserNotificationPermission } from "./index-zITB2iHV.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/components/NotificationsView.tsx
var import_react = require_react();
var import_jsx_runtime = require_jsx_runtime();
function NotificationsView({ currentUid, pairing, calls = [], separationRequest, verification, reminders, busy, onBack, onAcceptInvite, onDeclineInvite, onOpenPartnerHub, onOpenCalls, onOpenSeparation, onOpenReminders, onOpenVerification }) {
	const [permission, setPermission] = (0, import_react.useState)(() => getBrowserNotificationPermission());
	const incomingInvites = pairing.status === "invitation_pending" ? pairing.incoming : [];
	const outgoingInvites = pairing.status === "invitation_pending" ? pairing.outgoing : [];
	const pendingReminders = reminders.filter((r) => !r.completed);
	const hasPendingSeparation = separationRequest?.status === "pending";
	const missedOrIncomingCalls = calls.filter((c) => c.callerUid !== currentUid && (c.status === "missed" || c.status === "ringing")).slice(0, 3);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 sm:px-6 pt-3.5 pb-6 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex items-center gap-3.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onBack,
				"aria-label": "Back",
				className: "h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#101828] hover:text-[#E30076] flex items-center justify-center shrink-0 transition-colors cursor-pointer",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
					className: "h-5 w-5",
					"aria-hidden": "true"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-[22px] font-extrabold tracking-tight text-[#101828]",
				children: "Notifications"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3",
			children: [
				permission === "default" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-[#FFF0F7] border border-[#F5C2DC] shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellRing, {
							className: "h-5 w-5 text-[#E30076] shrink-0 mt-0.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-[14px] font-bold text-[#101828]",
								children: "Turn on call & message popups"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[12px] text-[#4B5563] mt-0.5",
								children: "Get instant alerts for incoming voice/video calls and new chats."
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: async () => {
							const next = await requestBrowserNotificationPermission();
							setPermission(next);
						},
						className: "min-h-[40px] px-4 rounded-xl jaanify-pink-btn text-white text-xs font-bold shrink-0 cursor-pointer",
						children: "Enable Popups"
					})]
				}),
				missedOrIncomingCalls.length > 0 && onOpenCalls && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenCalls,
					className: "w-full rounded-2xl bg-white border border-pink-100/70 shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] p-4 flex items-center gap-3.5 text-left cursor-pointer",
					children: [missedOrIncomingCalls[0].status === "ringing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneIncoming, {
						className: "h-5 w-5 text-[#10B981] shrink-0",
						"aria-hidden": "true"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhoneMissed, {
						className: "h-5 w-5 text-[#E30076] shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-[14px] font-bold text-[#101828]",
							children: missedOrIncomingCalls[0].status === "ringing" ? `Incoming call from ${missedOrIncomingCalls[0].callerName}` : `${missedOrIncomingCalls.length} missed call${missedOrIncomingCalls.length === 1 ? "" : "s"}`
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[13px] text-[#6A7282] mt-0.5",
							children: "Tap to open Calls & call back"
						})]
					})]
				}),
				hasPendingSeparation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenSeparation,
					className: "w-full rounded-2xl bg-[#FFF1F5] border border-[#FECDD3] shadow-sm p-4 flex items-center gap-3.5 text-left cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
						className: "h-5 w-5 text-[#BE123C] shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-[14px] font-bold text-[#BE123C]",
							children: separationRequest.requestedBy === currentUid ? "Separation request pending" : "Partner requested separation"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[13px] text-[#9F1239] mt-0.5",
							children: separationRequest.requestedBy === currentUid ? "Waiting for your partner’s mutual consent. Tap to view or cancel." : "Tap to approve or decline this separation request."
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl bg-white border border-pink-100/70 shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] p-4 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onOpenPartnerHub,
						className: "w-full flex items-center gap-3.5 text-left cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
							className: "h-5 w-5 text-[#E30076] shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-[14px] font-bold text-[#101828]",
								children: "Partner invitations"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[13px] text-[#6A7282] mt-0.5",
								children: incomingInvites.length > 0 ? `${incomingInvites.length} incoming invitation${incomingInvites.length === 1 ? "" : "s"} waiting for your response.` : outgoingInvites.length > 0 ? `${outgoingInvites.length} sent invitation waiting for acceptance.` : pairing.status === "connected" ? "Your partnership is active in Partner Hub." : "Review or send partner invitations in Partner Hub."
							})]
						})]
					}), incomingInvites.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "space-y-2.5 pt-2 border-t border-pink-100/70",
						children: incomingInvites.map((invite) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-[#FFF8FC] border border-pink-100 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-semibold text-[#6A7282]",
									children: "From Account ID"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-mono text-xs font-bold text-[#101828] break-all",
									children: invite.senderUid
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: busy,
									onClick: () => void onAcceptInvite(invite.senderUid),
									className: "min-h-[38px] px-3.5 rounded-xl jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
										className: "h-3.5 w-3.5",
										"aria-hidden": "true"
									}), "Accept"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: busy,
									onClick: () => void onDeclineInvite(invite.senderUid),
									className: "min-h-[38px] px-3.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#9F1239] inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
										className: "h-3.5 w-3.5",
										"aria-hidden": "true"
									}), "Decline"]
								})]
							})]
						}, invite.senderUid))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenVerification,
					className: "w-full rounded-2xl bg-white border border-pink-100/70 shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)] p-4 flex items-center gap-3.5 text-left transition-all cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
						className: "h-5 w-5 text-[#E30076] shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-[14px] font-bold text-[#101828]",
							children: "KYC verification"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[13px] text-[#6A7282] mt-0.5",
							children: verification?.status === "verified" ? "Your identity verification is complete." : verification?.status === "pending" ? "Your KYC documents are pending admin review." : verification?.status === "rejected" ? "Admin requested clearer photos · Tap to resubmit." : "Complete email, phone & ID verification to unlock your verified badge."
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenReminders,
					className: "w-full rounded-2xl bg-white border border-pink-100/70 shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)] p-4 flex items-center gap-3.5 text-left transition-all cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
						className: "h-5 w-5 text-[#E30076] shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-[14px] font-bold text-[#101828]",
							children: "Private reminders"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[13px] text-[#6A7282] mt-0.5",
							children: pendingReminders.length > 0 ? `${pendingReminders.length} upcoming private reminder${pendingReminders.length === 1 ? "" : "s"} scheduled.` : "No upcoming reminders due right now."
						})]
					})]
				})
			]
		})]
	});
}
export { NotificationsView };
