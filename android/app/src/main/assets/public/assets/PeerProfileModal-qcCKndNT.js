import { B as MessageCircle, G as Lock, J as Heart, a as Video, at as Crown, et as EyeOff, j as Phone, t as X, x as ShieldCheck } from "./icons-lSAGSWWR.js";
import { c as isUserEffectivelyOnline, l as UserAvatar, s as formatWhatsAppLastSeen, u as canViewOtherUsersPartner } from "./index-zITB2iHV.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/components/PeerProfileModal.tsx
var import_jsx_runtime = require_jsx_runtime();
function PeerProfileModal({ target, currentUid, hasPremium, onClose, onOpenPremium, onStartChat, onStartCall }) {
	if (!target) return null;
	const nowMs = Date.now();
	const isOnline = isUserEffectivelyOnline(target, nowMs);
	const presenceLabel = formatWhatsAppLastSeen(target, nowMs);
	const canSeePartner = canViewOtherUsersPartner(currentUid, target.uid, hasPremium);
	const partnerHiddenByUser = target.showPartnerOnProfile === false && target.uid !== currentUid;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": `${target.name} profile`,
		className: "fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full sm:max-w-sm rounded-t-[28px] sm:rounded-[28px] bg-white shadow-2xl border border-[#F5D6E3] overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative bg-gradient-to-br from-[#FFF0F7] via-[#FFE5F2] to-[#FCE7F3] px-5 pt-6 pb-5 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onClose,
						"aria-label": "Close profile",
						className: "absolute right-3.5 top-3.5 h-8 w-8 rounded-full bg-white/80 hover:bg-white text-[#6B7280] flex items-center justify-center cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto w-fit relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
							name: target.name,
							photoUrl: target.photo,
							size: "lg"
						}), isOnline && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							className: "absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-[#22C55E] ring-2 ring-white"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex items-center justify-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-[19px] font-black text-[#101828] truncate",
							children: target.name
						}), target.verified && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
							className: "h-4 w-4 text-[#E30076] shrink-0",
							"aria-hidden": "true"
						})]
					}),
					target.username && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-semibold text-[#C4005C]",
						children: ["@", target.username]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `mt-0.5 text-[11px] ${isOnline ? "font-bold text-[#00A859]" : "font-medium text-[#6A7282]"}`,
						children: presenceLabel
					}),
					target.bio && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-xs text-[#4B5563] leading-relaxed line-clamp-3",
						children: target.bio
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 space-y-4",
				children: [(onStartChat || onStartCall) && target.uid !== currentUid && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-3 gap-2",
					children: [onStartChat && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							onClose();
							onStartChat(target);
						},
						className: "min-h-[44px] rounded-xl bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#C4005C] text-xs font-bold flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Chat" })]
					}), onStartCall && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							onClose();
							onStartCall(target, "audio");
						},
						className: "min-h-[44px] rounded-xl bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#C4005C] text-xs font-bold flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Call" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							onClose();
							onStartCall(target, "video");
						},
						className: "min-h-[44px] rounded-xl bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#C4005C] text-xs font-bold flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Video, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Video" })]
					})] })]
				}), partnerHiddenByUser ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-testid": "peer-partner-hidden",
					className: "rounded-2xl border border-gray-200 bg-gray-50 p-4 flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-10 w-10 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-extrabold text-[#101828]",
							children: "Partner Privacy"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11.5px] text-[#6A7282] mt-0.5",
							children: "This user has chosen to hide their partner card."
						})]
					})]
				}) : !canSeePartner ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-testid": "peer-partner-locked",
					className: "rounded-2xl border border-[#F5C2DC] bg-gradient-to-br from-[#FFF5FA] to-[#FFEAF4] p-4 space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-10 w-10 rounded-full bg-[#E30076] text-white flex items-center justify-center shrink-0 shadow-sm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
								className: "h-4 w-4",
								"aria-hidden": "true"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-extrabold uppercase tracking-wide text-[#C4005C]",
									children: "Partner Status"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
									className: "h-3.5 w-3.5 text-[#E30076]",
									"aria-hidden": "true"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[12px] text-[#4A3B45] mt-1 leading-relaxed",
								children: [
									"Subscribe to Jaanify Premium to see who ",
									target.name,
									" is paired with."
								]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						"data-testid": "unlock-peer-partner-btn",
						onClick: () => {
							onClose();
							onOpenPremium();
						},
						className: "w-full min-h-[42px] rounded-xl jaanify-pink-btn text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Upgrade to View Partner · $2.99/mo" })]
					})]
				}) : target.hasPartner ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-testid": "peer-partner-unlocked",
					className: "rounded-2xl border border-[#F5C2DC] bg-[#FFF8FB] p-4 flex items-center gap-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
						name: target.partnerName || "Partner",
						photoUrl: target.partnerPhoto || "",
						size: "md",
						tone: "rose",
						ring: false
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[10.5px] font-extrabold uppercase tracking-wide text-[#E00078] inline-flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
									className: "h-3 w-3 fill-current",
									"aria-hidden": "true"
								}), "Exclusive Partner"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[15px] font-extrabold text-[#101828] truncate",
								children: target.partnerName || "Connected Partner"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-1 inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10.5px] font-bold text-[#15803D]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
									className: "h-3 w-3",
									"aria-hidden": "true"
								}), "Verified Couple"]
							})
						]
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					"data-testid": "peer-partner-single",
					className: "rounded-2xl border border-pink-100 bg-[#FFF8FB] p-4 flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-10 w-10 rounded-full bg-[#FCE7F3] text-[#E30076] flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-extrabold text-[#101828]",
							children: "Partner Status"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[12px] text-[#6A7282] mt-0.5",
							children: "Not currently paired on Jaanify."
						})]
					})]
				})]
			})]
		})
	});
}
export { PeerProfileModal };
