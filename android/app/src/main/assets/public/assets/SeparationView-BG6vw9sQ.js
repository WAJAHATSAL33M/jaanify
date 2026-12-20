import { J as Heart, S as ShieldAlert, gt as Check, mt as ChevronLeft, st as Clock, t as X, w as Send } from "./icons-lSAGSWWR.js";
import { _ as canApproveSeparation, l as UserAvatar } from "./index-zITB2iHV.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/components/SeparationView.tsx
var import_jsx_runtime = require_jsx_runtime();
function SeparationView({ coupleId, currentUid, myName, partnerName, ownProfile, partnerProfile, separationRequest, busy, error, onSendRequest, onApproveRequest, onDeclineRequest, onCancelRequest, onCancel }) {
	const iRequested = separationRequest?.status === "pending" && separationRequest?.requestedBy === currentUid;
	const canApprove = canApproveSeparation(separationRequest, currentUid);
	const daysLeft = separationRequest ? Math.max(1, Math.ceil((separationRequest.expiresAtMs - Date.now()) / 864e5)) : 7;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "h-[100dvh] w-full bg-[#FFF5FA] flex flex-col overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "w-full bg-[#BE185D] text-white py-4 px-4 shrink-0 flex flex-col items-center justify-center relative",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Back",
					onClick: onCancel,
					className: "absolute left-3 h-10 w-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
						className: "h-6 w-6",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-[18px] font-bold leading-tight",
					children: "Separation Request"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] text-pink-100 mt-0.5",
					children: "End Your Partnership Safely"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "flex-1 w-full max-w-[420px] mx-auto px-4 py-5 overflow-y-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white rounded-[28px] p-6 sm:p-7 shadow-[0_8px_28px_-6px_rgba(190,24,93,0.12)] border border-gray-100 flex flex-col items-center text-center w-full",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-center mb-5 relative",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
							name: myName,
							photoUrl: ownProfile?.photo,
							size: "lg"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-1.5 flex items-center justify-center z-20",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
								className: "h-8 w-8 text-[#F43F5E] fill-white stroke-[2.2]",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
							name: partnerName,
							photoUrl: partnerProfile?.shared ? partnerProfile.photo : "",
							size: "lg",
							tone: "rose"
						})
					]
				}), canApprove ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-[20px] font-extrabold text-[#101828] leading-snug max-w-[270px]",
						children: [partnerName, " requested separation"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-[13px] text-[#6A7282] leading-relaxed max-w-[290px]",
						children: [
							"Ending a partnership on Jaanify requires mutual consent. You have ",
							daysLeft,
							" day",
							daysLeft === 1 ? "" : "s",
							" to approve or decline."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 w-full rounded-2xl bg-[#FFF1F4] border border-[#FECDD3]/80 p-4 text-left space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-[13px] font-bold text-[#DC2626]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
								className: "h-4 w-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "After approval:" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "list-disc pl-5 space-y-1 text-[12px] text-[#EF4444] leading-relaxed",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Your partnership will be closed" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Both accounts will be free to partner with someone else" })]
						})]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "mt-4 w-full rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239] text-left",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 w-full space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: busy,
							onClick: () => void onApproveRequest(coupleId),
							className: "w-full min-h-[48px] rounded-xl bg-[#BE185D] hover:bg-[#9D174D] text-white text-[14px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(190,24,93,0.28)] disabled:opacity-50 transition-colors cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), busy ? "Ending partnership…" : "Approve & End Partnership"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: busy,
							onClick: () => void onDeclineRequest(coupleId),
							className: "w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#BE185D] text-[14px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), "Decline & Stay Together"]
						})]
					})
				] }) : iRequested ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F7] px-3 py-1 text-xs font-bold text-[#BE185D] mb-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
								className: "h-3.5 w-3.5",
								"aria-hidden": "true"
							}),
							"Waiting for ",
							partnerName,
							"’s consent (",
							daysLeft,
							"d left)"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-[20px] font-extrabold text-[#101828] leading-snug max-w-[270px]",
						children: "Separation request sent"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-[13px] text-[#6A7282] leading-relaxed max-w-[290px]",
						children: [
							"Your partnership stays active until ",
							partnerName,
							" reviews and approves your request. You can cancel this request anytime."
						]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "mt-4 w-full rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239] text-left",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 w-full space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: () => void onCancelRequest(coupleId),
							className: "w-full min-h-[48px] rounded-xl bg-[#BE185D] hover:bg-[#9D174D] text-white text-[14px] font-bold disabled:opacity-50 transition-colors cursor-pointer",
							children: busy ? "Cancelling…" : "Cancel Separation Request"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: onCancel,
							className: "w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#BE185D] text-[14px] font-bold transition-colors cursor-pointer",
							children: "Back to Partner Hub"
						})]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-[20px] font-extrabold text-[#101828] leading-snug max-w-[260px]",
						children: "Are you sure you want to request separation?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-[13px] text-[#6A7282] leading-relaxed max-w-[290px]",
						children: "This will send a request to your partner. They will have 7 days to review and consent to it."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 w-full rounded-2xl bg-[#FFF1F4] border border-[#FECDD3]/80 p-4 text-left space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-[13px] font-bold text-[#DC2626]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
								className: "h-4 w-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "After approval:" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "list-disc pl-5 space-y-1 text-[12px] text-[#EF4444] leading-relaxed",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Your partnership will be closed" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Both accounts will be free to partner with someone else" })]
						})]
					}),
					error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "mt-4 w-full rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239] text-left",
						children: error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 w-full space-y-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							disabled: busy,
							onClick: () => void onSendRequest(coupleId),
							className: "w-full min-h-[48px] rounded-xl bg-[#BE185D] hover:bg-[#9D174D] text-white text-[14px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(190,24,93,0.28)] disabled:opacity-50 transition-colors cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							}), busy ? "Sending request…" : "Send Request"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: busy,
							onClick: onCancel,
							className: "w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#BE185D] text-[14px] font-bold transition-colors cursor-pointer",
							children: "Cancel"
						})]
					})
				] })]
			})
		})]
	});
}
export { SeparationView };
