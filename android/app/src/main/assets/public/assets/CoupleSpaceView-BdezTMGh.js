import { Dt as ArrowLeft, F as Pencil, G as Lock, H as MapPin, J as Heart, K as Image, St as Bell, T as Search, U as Mail, X as Gift, _ as Sparkles, at as Crown, c as User, f as Trash2, gt as Check, h as Star, jt as require_react, k as Plus, m as Target, ot as Copy, p as ThumbsUp, pt as ChevronRight, st as Clock, t as X, ut as CircleCheck, x as ShieldCheck, yt as CalendarHeart } from "./icons-lSAGSWWR.js";
import { S as isPartnerFacilityLocked, T as parsePreferences, b as daysUntil, d as normalizeUsernameQuery, l as UserAvatar, m as COUPLE_SECTIONS, v as dateText, w as normalizeUsername, x as deriveGoalState, y as daysTogether } from "./index-zITB2iHV.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/components/PairingStatesCard.tsx
var import_react = require_react();
var import_jsx_runtime = require_jsx_runtime();
function formatConnectedDate(isoDate) {
	const parts = isoDate.split("-").map(Number);
	if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
	return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString([], {
		day: "numeric",
		month: "short",
		year: "numeric"
	});
}
function PairingStatesCard({ currentUid, pairing, ownProfile, partnerProfile, busy, onSendInvite, onCancelInvite, onAcceptInvite, onDeclineInvite, onSearchUsers, onOpenEditProfile }) {
	const [inviteInput, setInviteInput] = (0, import_react.useState)("");
	const [localError, setLocalError] = (0, import_react.useState)("");
	const [resolving, setResolving] = (0, import_react.useState)(false);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [resolvedUsers, setResolvedUsers] = (0, import_react.useState)({});
	const ownUsername = normalizeUsername(ownProfile?.username || "");
	(0, import_react.useEffect)(() => {
		if (pairing.status !== "invitation_pending" || !onSearchUsers) return;
		let cancelled = false;
		onSearchUsers("").then((list) => {
			if (cancelled || !Array.isArray(list)) return;
			const map = {};
			for (const item of list) map[item.uid] = item;
			setResolvedUsers((prev) => ({
				...prev,
				...map
			}));
		});
		return () => {
			cancelled = true;
		};
	}, [onSearchUsers, pairing.status]);
	async function copyOwnUsername() {
		if (!ownUsername) return;
		try {
			await navigator.clipboard.writeText(`@${ownUsername}`);
			setCopied(true);
			setTimeout(() => setCopied(false), 2e3);
		} catch {
			setCopied(false);
		}
	}
	async function handleInviteSubmit(event) {
		event.preventDefault();
		setLocalError("");
		const normalized = normalizeUsernameQuery(inviteInput);
		if (!normalized) {
			setLocalError("Enter partner's exact @username (e.g. @sara_malik).");
			return;
		}
		if (ownUsername && normalized === ownUsername) {
			setLocalError("You cannot invite your own @username.");
			return;
		}
		if (!onSearchUsers) {
			setLocalError("Username lookup is unavailable right now.");
			return;
		}
		setResolving(true);
		try {
			const target = (await onSearchUsers(`@${normalized}`)).find((u) => normalizeUsernameQuery(u.username || "") === normalized);
			if (!target) {
				setLocalError(`No user found with @${normalized}. Check spelling and try again.`);
				return;
			}
			if (target.uid === currentUid) {
				setLocalError("You cannot invite your own @username.");
				return;
			}
			setResolvedUsers((prev) => ({
				...prev,
				[target.uid]: target
			}));
			await onSendInvite(target.uid);
			setInviteInput("");
		} catch (cause) {
			setLocalError(cause instanceof Error ? cause.message : "Could not send invitation.");
		} finally {
			setResolving(false);
		}
	}
	function formatInviteIdentity(uid) {
		const info = resolvedUsers[uid];
		if (info?.username) {
			const handle = `@${normalizeUsername(info.username)}`;
			return {
				primary: info.name?.trim() || handle,
				secondary: handle
			};
		}
		if (info?.name?.trim()) return {
			primary: info.name.trim(),
			secondary: null
		};
		return {
			primary: "Jaanify User",
			secondary: null
		};
	}
	if (pairing.status === "checking") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-busy": "true",
		className: "jaanify-card rounded-[22px] p-4 text-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs font-medium text-[#6A7282]",
			children: "Checking partner status…"
		})
	});
	if (pairing.status === "connected") {
		const { couple, partnerUid } = pairing;
		const totalDays = daysTogether(couple.startDate);
		const myName = ownProfile?.name?.trim() || "You";
		const partnerName = partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : "Your Partner";
		const partnerHandle = partnerProfile?.shared && partnerProfile.username ? `@${normalizeUsername(partnerProfile.username)}` : resolvedUsers[partnerUid]?.username ? `@${normalizeUsername(resolvedUsers[partnerUid].username)}` : "";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			"data-testid": "pairing-state-connected",
			className: "space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "relative h-[218px] sm:h-[245px] rounded-[26px] overflow-hidden shadow-[0_12px_30px_-10px_rgba(140,20,78,0.28)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: partnerProfile?.shared && partnerProfile.coverPhoto ? partnerProfile.coverPhoto : ownProfile?.coverPhoto || "/jaanify/couple-cover.jpg",
						alt: "",
						"aria-hidden": "true",
						className: "absolute inset-0 h-full w-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-[#3F142E]/88 via-[#7C2B54]/28 to-[#FCE7F3]/18" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						className: "pointer-events-none select-none absolute -right-5 -top-7 text-[130px] leading-none text-white/15",
						children: "♥"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative z-10 h-full p-4 sm:p-5 flex flex-col justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-end",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-sm px-3.5 py-1.5 text-[10px] font-extrabold tracking-[0.06em] text-[#A2004C] shadow-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
									className: "h-3.5 w-3.5 text-[#E30076]",
									"aria-hidden": "true"
								}), "VERIFIED COUPLE"]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-end gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center -space-x-3 shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
									name: myName,
									photoUrl: ownProfile?.photo,
									size: "lg"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
									name: partnerName,
									photoUrl: partnerProfile?.shared ? partnerProfile.photo : "",
									size: "lg",
									tone: "rose"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 pb-0.5 text-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[9.5px] sm:text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-white/90 whitespace-nowrap",
										children: "TOGETHER IS A BEAUTIFUL PLACE"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "text-[20px] sm:text-2xl font-black tracking-tight leading-tight truncate mt-0.5",
										children: [
											"You & ",
											partnerName,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[#FFA6D5]",
												children: "♥"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11.5px] sm:text-xs text-white/90 mt-0.5 truncate",
										children: "Your little world, made together."
									})
								]
							})]
						})]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "jaanify-card rounded-[26px] p-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3.5 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
						name: partnerName,
						photoUrl: partnerProfile?.shared ? partnerProfile.photo : "",
						size: "lg",
						tone: "rose"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-[17px] font-extrabold text-[#101828] truncate",
									children: partnerName
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
									className: "h-4 w-4 text-[#E30076] shrink-0",
									"aria-hidden": "true"
								})]
							}),
							partnerHandle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-[#C4005C] truncate mt-0.5",
								children: partnerHandle
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-[#6A7282] mt-0.5",
								children: ["Connected since ", formatConnectedDate(couple.startDate)]
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-[#FFF0F7] py-4 px-4 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#A2004C]",
							children: "TOGETHER FOR"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-[30px] font-black text-[#E30076] tabular-nums leading-none",
							children: totalDays
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1.5 text-xs font-bold text-[#9D174D]",
							children: [
								"Beautiful ",
								totalDays === 1 ? "Day" : "Days",
								" ♥"
							]
						})
					]
				})]
			})]
		});
	}
	const isPending = pairing.status === "invitation_pending";
	const isBusy = busy || resolving;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"data-testid": isPending ? "pairing-state-pending" : "pairing-state-unconnected",
			className: "relative overflow-hidden rounded-[22px] bg-gradient-to-b from-[#FFAED7] via-[#FFD8EB] to-[#FFF6FA] p-4 shadow-[0_10px_26px_-10px_rgba(227,0,118,0.18)] text-center space-y-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-10 w-10 rounded-full bg-white shadow-[0_4px_12px_rgba(227,0,118,0.14)] flex items-center justify-center text-[#E30076]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "relative flex items-center justify-center",
							children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
								className: "h-9 w-9 text-[#E30076]",
								"aria-hidden": "true"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
								className: "h-10 w-10 text-[#E30076] fill-[#F472B6]",
								strokeWidth: 2,
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: "absolute -bottom-1 h-5 w-5 rounded-full bg-[#E30076] text-white ring-2 ring-white flex items-center justify-center shadow-sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3 w-3 stroke-[3]" })
							})] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-10 w-10 rounded-full bg-white shadow-[0_4px_12px_rgba(227,0,118,0.14)] flex items-center justify-center text-[#E30076]",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-0.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#A2004C]",
							children: isPending ? "INVITE PENDING" : "PARTNER INVITE"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-[19px] font-black tracking-tight text-[#101828] leading-tight",
							children: isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Waiting for ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[#E30076]",
								children: "Partner"
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: ["Add Your ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[#E30076]",
								children: "Partner"
							})] })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[12px] text-[#4B5563]",
							children: isPending ? "Unlocks when partner accepts." : "Invite partner by their exact @username."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleInviteSubmit,
					className: "space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "h-4 w-4 text-[#9B6B84] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "partner-username",
									className: "sr-only",
									children: "Enter Partner @username"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "partner-username",
									type: "text",
									autoCapitalize: "none",
									autoCorrect: "off",
									value: inviteInput,
									onChange: (e) => {
										setInviteInput(e.target.value);
										if (localError) setLocalError("");
									},
									placeholder: "@partner_username",
									className: "w-full min-h-[42px] rounded-full border border-pink-200/80 bg-white pl-10 pr-4 text-xs sm:text-sm font-medium text-[#101828] placeholder:text-[#A4798F] focus:border-[#E30076] focus:outline-none shadow-sm transition-colors"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "submit",
							disabled: isBusy,
							className: "w-full min-h-[42px] px-5 rounded-full bg-gradient-to-r from-[#E6007A] to-[#B90B60] hover:from-[#D4006E] hover:to-[#A30854] text-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_18px_-4px_rgba(196,0,92,0.36)] disabled:opacity-50 transition-all active:scale-[0.99] cursor-pointer",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
									className: "h-3.5 w-3.5 fill-white",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: resolving ? "Finding user…" : "Send Partner Invite" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
									className: "h-3.5 w-3.5",
									"aria-hidden": "true"
								})
							]
						}),
						localError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "text-xs font-semibold text-[#9F1239]",
							children: localError
						})
					]
				}),
				isPending && pairing.incoming.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2.5 text-left pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-[11px] font-extrabold uppercase tracking-wider text-[#A2004C] px-1",
						children: [
							"Incoming Invitations (",
							pairing.incoming.length,
							")"
						]
					}), pairing.incoming.map((invite) => {
						const identity = formatInviteIdentity(invite.senderUid);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white p-4 space-y-3 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-semibold text-[#6A7282]",
									children: "Partner request from"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-bold text-[#101828] truncate",
									children: identity.primary
								}),
								identity.secondary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-[#C4005C] truncate",
									children: identity.secondary
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: isBusy,
									onClick: () => void onAcceptInvite(invite.senderUid),
									className: "flex-1 min-h-[42px] px-4 py-2 rounded-xl jaanify-pink-btn text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									}), "Accept"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: isBusy,
									onClick: () => void onDeclineInvite(invite.senderUid),
									className: "flex-1 min-h-[42px] px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-[#FFF1F5] text-xs sm:text-sm font-bold text-[#9F1239] inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									}), "Decline"]
								})]
							})]
						}, invite.senderUid);
					})]
				}),
				isPending && pairing.outgoing.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2.5 text-left pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-[11px] font-extrabold uppercase tracking-wider text-[#A2004C] px-1",
						children: [
							"Sent Invitations (",
							pairing.outgoing.length,
							")"
						]
					}), pairing.outgoing.map((invite) => {
						const identity = formatInviteIdentity(invite.recipientUid);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-semibold text-[#6A7282]",
										children: "Waiting for acceptance"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-[#101828] truncate",
										children: identity.primary
									}),
									identity.secondary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-[#C4005C] truncate",
										children: identity.secondary
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: isBusy,
								onClick: () => void onCancelInvite(invite.recipientUid),
								className: "min-h-[38px] px-4 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-[#FFF1F5] text-xs font-bold text-[#9F1239] shrink-0 disabled:opacity-50 cursor-pointer",
								children: "Cancel invitation"
							})]
						}, invite.recipientUid);
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-white/85 backdrop-blur-sm px-4 py-2.5 flex items-center justify-between gap-3 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] font-bold uppercase tracking-wider text-[#A2004C]",
							children: "Your Username"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							"data-testid": "own-username",
							className: "text-xs sm:text-sm font-bold text-[#101828] truncate",
							children: ownUsername ? `@${ownUsername}` : "Not set yet"
						})]
					}), ownUsername ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: copyOwnUsername,
						className: "min-h-[34px] px-3 py-1 rounded-lg bg-[#FFE4F1] hover:bg-[#FBCFE8] text-xs font-bold text-[#C4005C] inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer",
						children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
							className: "h-3.5 w-3.5",
							"aria-hidden": "true"
						}), copied ? "Copied" : "Copy"]
					}) : onOpenEditProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onOpenEditProfile,
						className: "min-h-[34px] px-3 py-1 rounded-lg bg-[#FFE4F1] hover:bg-[#FBCFE8] text-xs font-bold text-[#C4005C] shrink-0 transition-colors cursor-pointer",
						children: "Set @username"
					})]
				})
			]
		})
	});
}
// src/components/CoupleSpaceView.tsx
var NOTE_BACKGROUNDS = {
	Blush: "bg-[#FFF5FA] border-[#F5D2E4]",
	Rose: "bg-[#FCE7F3] border-[#F5B7D6]",
	Lavender: "bg-[#F5F3FF] border-[#DDD6FE]"
};
var HUB_TILES = [
	{
		id: "dates",
		title: "Important Dates",
		subtitle: "Anniversaries & countdowns",
		icon: CalendarHeart
	},
	{
		id: "about",
		title: "About Partner",
		subtitle: "Shared profile details",
		icon: User
	},
	{
		id: "likes",
		title: "Likes & Dislikes",
		subtitle: "Favorites & preferences",
		icon: ThumbsUp
	},
	{
		id: "memories",
		title: "Our Memories",
		subtitle: "Moments saved together",
		icon: Image
	},
	{
		id: "wishlist",
		title: "Wishlist",
		subtitle: "Gifts, dates & plans",
		icon: Gift
	},
	{
		id: "goals",
		title: "Our Goals",
		subtitle: "Shared milestones",
		icon: Target
	},
	{
		id: "reminders",
		title: "Reminders",
		subtitle: "Private personal reminders",
		icon: Bell
	},
	{
		id: "notes",
		title: "Love Notes",
		subtitle: "Sweet notes kept close",
		icon: Mail
	}
];
function CoupleSpaceView({ currentUid, pairing, ownProfile, partnerProfile, entriesBySection, favorites, remindersCount, busy, error, onSendInvite, onCancelInvite, onAcceptInvite, onDeclineInvite, onOpenSeparation, onCreateEntry, onUpdateEntry, onDeleteEntry, onToggleFavoriteNote, onOpenReminders, onOpenProfile, onSearchUsers, hasPremium, onOpenPremium }) {
	const [selectedSection, setSelectedSection] = (0, import_react.useState)(null);
	const [showForm, setShowForm] = (0, import_react.useState)(false);
	const [editingEntry, setEditingEntry] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [formError, setFormError] = (0, import_react.useState)("");
	const [title, setTitle] = (0, import_react.useState)("");
	const [description, setDescription] = (0, import_react.useState)("");
	const [dateValue, setDateValue] = (0, import_react.useState)(dateText());
	const [category, setCategory] = (0, import_react.useState)("Anniversary");
	const [annual, setAnnual] = (0, import_react.useState)(true);
	const [reminder, setReminder] = (0, import_react.useState)("Week before");
	const [location, setLocation] = (0, import_react.useState)("");
	const [priority, setPriority] = (0, import_react.useState)("Normal");
	const [price, setPrice] = (0, import_react.useState)("");
	const [progress, setProgress] = (0, import_react.useState)(25);
	const [milestones, setMilestones] = (0, import_react.useState)("");
	const [noteBg, setNoteBg] = (0, import_react.useState)("Blush");
	function openNewForm(section) {
		setEditingEntry(null);
		setFormError("");
		setTitle("");
		setDescription("");
		setDateValue(dateText());
		setCategory(section === "dates" ? "Anniversary" : section === "wishlist" ? "Gift" : "Together");
		setAnnual(true);
		setReminder("Week before");
		setLocation("");
		setPriority("Normal");
		setPrice("");
		setProgress(25);
		setMilestones("");
		setNoteBg("Blush");
		setShowForm(true);
	}
	function openEditForm(entry) {
		setEditingEntry(entry);
		setFormError("");
		setTitle(entry.title);
		setDescription(entry.description);
		setDateValue(entry.date || dateText());
		setCategory(entry.category || "Other");
		setAnnual(Boolean(entry.annual));
		setReminder(entry.reminder || "None");
		setLocation(entry.location || "");
		setPriority(entry.priority || "Normal");
		setPrice(entry.price || "");
		setProgress(typeof entry.progress === "number" ? entry.progress : 0);
		setMilestones(entry.milestones || "");
		setNoteBg(entry.background || "Blush");
		setShowForm(true);
	}
	function closeForm() {
		setShowForm(false);
		setEditingEntry(null);
		setFormError("");
	}
	async function handleFormSubmit(event) {
		event.preventDefault();
		if (!selectedSection || selectedSection === "about" || selectedSection === "likes") return;
		const cleanTitle = title.trim();
		const cleanDesc = description.trim();
		if (!cleanTitle) {
			setFormError("Enter a title before saving.");
			return;
		}
		if (cleanTitle.length > 120) {
			setFormError("Title must be 120 characters or fewer.");
			return;
		}
		if (cleanDesc.length > 1500) {
			setFormError("Details must be 1,500 characters or fewer.");
			return;
		}
		let payload = {
			title: cleanTitle,
			description: cleanDesc
		};
		if (selectedSection === "dates") {
			if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
				setFormError("Choose a valid date (YYYY-MM-DD).");
				return;
			}
			payload = {
				...payload,
				category,
				date: dateValue,
				annual,
				reminder
			};
		} else if (selectedSection === "memories") payload = {
			...payload,
			date: dateValue,
			location: location.trim().slice(0, 120)
		};
		else if (selectedSection === "wishlist") payload = {
			...payload,
			category,
			priority,
			price: price.trim().slice(0, 40),
			date: dateValue,
			completed: editingEntry ? Boolean(editingEntry.completed) : false,
			image: ""
		};
		else if (selectedSection === "goals") {
			const derived = deriveGoalState(progress, editingEntry?.completedDate || "");
			if (!derived) {
				setFormError("Progress must be an integer between 0 and 100.");
				return;
			}
			payload = {
				...payload,
				category,
				startDate: editingEntry?.startDate || dateText(),
				date: dateValue,
				progress: derived.progress,
				status: derived.status,
				milestones: milestones.trim().slice(0, 500),
				completedDate: derived.completedDate
			};
		} else if (selectedSection === "notes") payload = {
			...payload,
			background: noteBg,
			replyTo: ""
		};
		setSaving(true);
		setFormError("");
		try {
			if (editingEntry && selectedSection !== "notes") await onUpdateEntry(selectedSection, editingEntry.id, editingEntry.updatedAtMs, payload);
			else await onCreateEntry(selectedSection, payload);
			closeForm();
		} catch (cause) {
			setFormError(cause instanceof Error ? cause.message : "Could not save item. Please try again.");
		} finally {
			setSaving(false);
		}
	}
	function tileMeta(tileId) {
		if (tileId === "reminders") return remindersCount === 0 ? "Owner-only · Open" : `${remindersCount} private`;
		if (tileId === "about") return partnerProfile?.shared ? "Shared profile" : "Private by default";
		if (tileId === "likes") {
			const count = partnerProfile?.shared ? parsePreferences(partnerProfile.preferences).length : 0;
			return count > 0 ? `${count} shared` : "Preferences";
		}
		const count = entriesBySection[tileId].length;
		return count === 0 ? "Tap to add" : `${count} ${count === 1 ? "saved" : "saved"}`;
	}
	const favoriteIds = new Set(favorites.map((item) => item.noteId));
	const partnerName = partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : "Your Partner";
	if (pairing.status === "connected" && selectedSection && !isPartnerFacilityLocked(selectedSection, hasPremium)) {
		const activeMeta = COUPLE_SECTIONS.find((s) => s.id === selectedSection);
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "px-4 sm:px-6 pt-3.5 pb-6 space-y-3.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "tablist",
				"aria-label": "Couple Space sections",
				className: "flex flex-wrap gap-1.5",
				children: COUPLE_SECTIONS.map((section) => {
					const selected = selectedSection === section.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "tab",
						"aria-selected": selected,
						onClick: () => {
							setSelectedSection(section.id);
							closeForm();
						},
						className: `min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${selected ? "bg-[#E30076] text-white shadow-sm" : "bg-white border border-pink-100 text-[#6A7282] hover:text-[#101828]"}`,
						children: section.label
					}, section.id);
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"data-testid": "couple-space-sections",
				className: "rounded-[26px] border border-pink-100 bg-white shadow-[0_6px_24px_-4px_rgba(227,0,118,0.08)] overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-4 py-3 border-b border-pink-100 bg-gradient-to-r from-[#FFF0F7] to-white sm:px-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								setSelectedSection(null);
								closeForm();
							},
							"aria-label": "Back to Partner Hub",
							className: "grid size-10 place-items-center justify-self-start rounded-full text-[#C4005C] hover:bg-pink-50 transition-colors cursor-pointer",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-center text-[16px] sm:text-lg font-black text-[#101828] truncate",
							children: activeMeta?.label ?? "Couple Space"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "justify-self-end",
							children: selectedSection !== "about" && selectedSection !== "likes" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => openNewForm(selectedSection),
								className: "min-h-[36px] px-3.5 py-1.5 rounded-full jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "h-3.5 w-3.5",
									"aria-hidden": "true"
								}), "Add"]
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 sm:p-5 space-y-4",
					children: [
						showForm && selectedSection !== "about" && selectedSection !== "likes" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleFormSubmit,
							className: "rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 space-y-3.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-sm font-extrabold text-[#1D1520]",
										children: editingEntry ? "Edit entry" : "New entry"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: closeForm,
										"aria-label": "Close entry form",
										className: "h-8 w-8 rounded-full hover:bg-white text-[#6B6270] flex items-center justify-center cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "sm:col-span-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												htmlFor: "entry-title",
												className: "block text-xs font-semibold text-[#1D1520] mb-1",
												children: "Title"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												id: "entry-title",
												type: "text",
												required: true,
												maxLength: 120,
												value: title,
												onChange: (e) => setTitle(e.target.value),
												placeholder: selectedSection === "dates" ? "e.g., First Anniversary" : selectedSection === "memories" ? "e.g., Late-night chai by the lake" : selectedSection === "wishlist" ? "e.g., Weekend trip to the mountains" : selectedSection === "goals" ? "e.g., Save for our autumn trip" : "e.g., Thinking of you today",
												className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
											})]
										}),
										(selectedSection === "dates" || selectedSection === "memories" || selectedSection === "wishlist" || selectedSection === "goals") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "entry-date",
											className: "block text-xs font-semibold text-[#1D1520] mb-1",
											children: selectedSection === "goals" ? "Target date" : "Date"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "entry-date",
											type: "date",
											value: dateValue,
											onChange: (e) => setDateValue(e.target.value),
											className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520] tabular-nums"
										})] }),
										selectedSection === "dates" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "entry-category",
											className: "block text-xs font-semibold text-[#1D1520] mb-1",
											children: "Category"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											id: "entry-category",
											value: category,
											onChange: (e) => setCategory(e.target.value),
											className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Anniversary",
													children: "Anniversary"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Birthday",
													children: "Birthday"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Trip",
													children: "Trip"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Milestone",
													children: "Milestone"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Other",
													children: "Other"
												})
											]
										})] }),
										selectedSection === "dates" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "sm:col-span-2 inline-flex items-center gap-2.5 text-sm text-[#1D1520] cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: annual,
												onChange: (e) => setAnnual(e.target.checked),
												className: "h-4 w-4 accent-[#E00078]"
											}), "Repeat annually"]
										}),
										selectedSection === "memories" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "entry-location",
											className: "block text-xs font-semibold text-[#1D1520] mb-1",
											children: "Location"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "entry-location",
											type: "text",
											maxLength: 120,
											value: location,
											onChange: (e) => setLocation(e.target.value),
											placeholder: "City or favourite place",
											className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
										})] }),
										selectedSection === "wishlist" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "entry-priority",
											className: "block text-xs font-semibold text-[#1D1520] mb-1",
											children: "Priority"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											id: "entry-priority",
											value: priority,
											onChange: (e) => setPriority(e.target.value),
											className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "High",
													children: "High"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Normal",
													children: "Normal"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "Low",
													children: "Low"
												})
											]
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "sm:col-span-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												htmlFor: "entry-price",
												className: "block text-xs font-semibold text-[#1D1520] mb-1",
												children: "Estimated budget (optional)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												id: "entry-price",
												type: "text",
												maxLength: 40,
												value: price,
												onChange: (e) => setPrice(e.target.value),
												placeholder: "e.g., $120",
												className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
											})]
										})] }),
										selectedSection === "goals" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											htmlFor: "entry-progress",
											className: "block text-xs font-semibold text-[#1D1520] mb-1",
											children: ["Progress · ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "tabular-nums",
												children: [progress, "%"]
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "entry-progress",
											type: "range",
											min: 0,
											max: 100,
											step: 5,
											value: progress,
											onChange: (e) => setProgress(Number(e.target.value)),
											className: "w-full min-h-[44px] accent-[#E00078]"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "sm:col-span-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												htmlFor: "entry-milestones",
												className: "block text-xs font-semibold text-[#1D1520] mb-1",
												children: "Milestones (optional)"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												id: "entry-milestones",
												type: "text",
												maxLength: 500,
												value: milestones,
												onChange: (e) => setMilestones(e.target.value),
												placeholder: "Next milestone or step",
												className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2 text-sm text-[#1D1520]"
											})]
										})] }),
										selectedSection === "notes" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "sm:col-span-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "block text-xs font-semibold text-[#1D1520] mb-1.5",
												children: "Card tone"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex gap-2",
												children: [
													"Blush",
													"Rose",
													"Lavender"
												].map((tone) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => setNoteBg(tone),
													className: `min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer ${noteBg === tone ? "border-[#E00078] bg-[#FCE7F3] text-[#B4005B]" : "border-[#F0C8DF] bg-white text-[#6B6270]"}`,
													children: tone
												}, tone))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "sm:col-span-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												htmlFor: "entry-desc",
												className: "block text-xs font-semibold text-[#1D1520] mb-1",
												children: selectedSection === "notes" ? "Message" : "Details"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
												id: "entry-desc",
												rows: 3,
												maxLength: 1500,
												value: description,
												onChange: (e) => setDescription(e.target.value),
												placeholder: "Write details for both of you…",
												className: "w-full rounded-xl border border-[#F0C8DF] bg-white px-3.5 py-2.5 text-sm text-[#1D1520]"
											})]
										})
									]
								}),
								formError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									role: "alert",
									className: "text-xs font-semibold text-[#9F1239]",
									children: formError
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "submit",
										disabled: saving,
										className: "min-h-[44px] px-5 py-2 rounded-full jaanify-pink-btn text-white text-sm font-bold disabled:opacity-50 cursor-pointer",
										children: saving ? "Saving…" : editingEntry ? "Save changes" : "Save entry"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: closeForm,
										className: "min-h-[44px] px-4 py-2 rounded-full border border-[#F0C8DF] bg-white text-[#1D1520] text-sm font-semibold cursor-pointer",
										children: "Cancel"
									})]
								})
							]
						}),
						selectedSection === "about" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [partnerProfile?.shared ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-5 space-y-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
										className: "text-base font-extrabold text-[#1D1520]",
										children: [partnerProfile.name || "Your Partner", partnerProfile.nickname ? ` (${partnerProfile.nickname})` : ""]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#6B6270] mt-0.5",
										children: [partnerProfile.occupation, partnerProfile.birthday].filter(Boolean).join(" · ") || "Shared partner profile"
									})] }),
									partnerProfile.bio && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-[#1D1520] leading-relaxed",
										children: partnerProfile.bio
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-[#F5D2E4] text-sm",
										children: [
											["Favourite food", partnerProfile.food],
											["Favourite colour", partnerProfile.color],
											["Music", partnerProfile.music],
											["Favourite places", partnerProfile.places],
											["Hobbies", partnerProfile.hobbies],
											["Interests", partnerProfile.interests]
										].filter(([, value]) => Boolean(value)).map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
											className: "text-xs font-medium text-[#6B6270]",
											children: label
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
											className: "text-sm font-semibold text-[#1D1520] mt-0.5",
											children: value
										})] }, label))
									})
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-5 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-bold text-[#1D1520]",
									children: "Your partner has not shared their profile yet"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-[#6B6270] leading-relaxed",
									children: "Profiles stay private by default until your partner turns on profile sharing."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onOpenProfile("profile"),
								className: "min-h-[44px] px-5 py-2 rounded-full border border-[#F0C8DF] bg-white hover:bg-[#FFF5FA] text-sm font-bold text-[#C40066] cursor-pointer",
								children: "Manage your own profile sharing"
							})]
						}),
						selectedSection === "likes" && (() => {
							const partnerPrefs = partnerProfile?.shared ? parsePreferences(partnerProfile.preferences) : [];
							const likes = partnerPrefs.filter((p) => p.kind === "Like");
							const dislikes = partnerPrefs.filter((p) => p.kind === "Dislike");
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-4",
								children: [partnerProfile?.shared && partnerPrefs.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-3.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
											className: "text-sm font-bold text-[#1D1520]",
											children: [
												partnerName,
												"’s Likes (",
												likes.length,
												")"
											]
										}), likes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[#6B6270]",
											children: "No likes listed yet."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "space-y-1.5",
											children: likes.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "text-sm text-[#1D1520]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold",
													children: item.text
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs text-[#6B6270]",
													children: [" · ", item.category]
												})]
											}, `${item.category}-${idx}`))
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 space-y-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", {
											className: "text-sm font-bold text-[#1D1520]",
											children: [
												partnerName,
												"’s Dislikes (",
												dislikes.length,
												")"
											]
										}), dislikes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[#6B6270]",
											children: "No dislikes listed yet."
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
											className: "space-y-1.5",
											children: dislikes.map((item, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
												className: "text-sm text-[#1D1520]",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold",
													children: item.text
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs text-[#6B6270]",
													children: [" · ", item.category]
												})]
											}, `${item.category}-${idx}`))
										})]
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-5 space-y-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-bold text-[#1D1520]",
										children: "No shared preferences yet"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#6B6270]",
										children: "Add Likes & Dislikes in your profile and turn on sharing so both of you can remember the little details."
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => onOpenProfile("preferences"),
									className: "min-h-[44px] px-5 py-2 rounded-full border border-[#F0C8DF] bg-white hover:bg-[#FFF5FA] text-sm font-bold text-[#C40066] cursor-pointer",
									children: "Edit your Likes & Dislikes"
								})]
							});
						})(),
						selectedSection === "dates" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: entriesBySection.dates.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-[#6B6270] py-6 text-center",
								children: "No important dates saved yet. Add your anniversary, birthdays, or trips."
							}) : entriesBySection.dates.map((item) => {
								const countdown = item.date ? daysUntil(item.date, Boolean(item.annual)) : null;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									className: "rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 flex items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B6270]",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarHeart, {
														className: "h-3.5 w-3.5 text-[#E00078] shrink-0",
														"aria-hidden": "true"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "whitespace-nowrap",
														children: item.category || "Date"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														children: "·"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "tabular-nums whitespace-nowrap",
														children: item.date
													}),
													countdown !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														children: "·"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-bold text-[#E00078] tabular-nums whitespace-nowrap",
														children: countdown === 0 ? "Today" : `${countdown} days away`
													})] })
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: "text-sm font-bold text-[#1D1520]",
												children: item.title
											}),
											item.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-[#6B6270] leading-relaxed",
												children: item.description
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-1 shrink-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => openEditForm(item),
											"aria-label": `Edit date '${item.title}'`,
											className: "h-9 w-9 rounded-full hover:bg-white text-[#6B6270] hover:text-[#1D1520] flex items-center justify-center cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
												className: "h-4 w-4",
												"aria-hidden": "true"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => void onDeleteEntry("dates", item.id),
											"aria-label": `Delete date '${item.title}'`,
											className: "h-9 w-9 rounded-full hover:bg-[#FFF0F3] text-[#6B6270] hover:text-[#9F1239] flex items-center justify-center cursor-pointer",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
												className: "h-4 w-4",
												"aria-hidden": "true"
											})
										})]
									})]
								}, item.id);
							})
						}),
						selectedSection === "memories" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: entriesBySection.memories.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-[#6B6270] py-6 text-center",
								children: "No shared memories yet. Save a favorite moment together."
							}) : entriesBySection.memories.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap items-center gap-2 text-xs text-[#6B6270]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
													className: "h-3.5 w-3.5 text-[#E00078] shrink-0",
													"aria-hidden": "true"
												}),
												item.date && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "tabular-nums",
													children: item.date
												}),
												item.location && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													"aria-hidden": "true",
													children: "·"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "inline-flex items-center gap-1",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
														className: "h-3 w-3",
														"aria-hidden": "true"
													}), item.location]
												})] })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
											className: "text-sm font-bold text-[#1D1520]",
											children: item.title
										}),
										item.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-[#6B6270] leading-relaxed",
											children: item.description
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => openEditForm(item),
										"aria-label": `Edit memory '${item.title}'`,
										className: "h-9 w-9 rounded-full hover:bg-white text-[#6B6270] hover:text-[#1D1520] flex items-center justify-center cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void onDeleteEntry("memories", item.id),
										"aria-label": `Delete memory '${item.title}'`,
										className: "h-9 w-9 rounded-full hover:bg-[#FFF0F3] text-[#6B6270] hover:text-[#9F1239] flex items-center justify-center cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										})
									})]
								})]
							}, item.id))
						}),
						selectedSection === "wishlist" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: entriesBySection.wishlist.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-[#6B6270] py-6 text-center",
								children: "Your shared wishlist is empty. Add gifts, dates, or trips."
							}) : entriesBySection.wishlist.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 flex items-start justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void onUpdateEntry("wishlist", item.id, item.updatedAtMs, { completed: !item.completed }),
										"aria-label": item.completed ? `Mark '${item.title}' as not completed` : `Mark '${item.title}' as completed`,
										className: `mt-0.5 h-7 w-7 rounded-full border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${item.completed ? "bg-[#E00078] border-[#E00078] text-white" : "bg-white border-[#F0C8DF] text-transparent hover:border-[#E00078]"}`,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
											className: "h-3.5 w-3.5",
											"aria-hidden": "true"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0 space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center gap-2 text-xs text-[#6B6270]",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, {
														className: "h-3.5 w-3.5 text-[#E00078] shrink-0",
														"aria-hidden": "true"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [item.priority || "Normal", " priority"] }),
													item.price && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														children: "·"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "tabular-nums",
														children: item.price
													})] })
												]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
												className: `text-sm font-bold ${item.completed ? "line-through text-[#6B6270]" : "text-[#1D1520]"}`,
												children: item.title
											}),
											item.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-[#6B6270] leading-relaxed",
												children: item.description
											})
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => openEditForm(item),
										"aria-label": `Edit wish '${item.title}'`,
										className: "h-9 w-9 rounded-full hover:bg-white text-[#6B6270] hover:text-[#1D1520] flex items-center justify-center cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => void onDeleteEntry("wishlist", item.id),
										"aria-label": `Delete wish '${item.title}'`,
										className: "h-9 w-9 rounded-full hover:bg-[#FFF0F3] text-[#6B6270] hover:text-[#9F1239] flex items-center justify-center cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										})
									})]
								})]
							}, item.id))
						}),
						selectedSection === "goals" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "space-y-3",
							children: entriesBySection.goals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-[#6B6270] py-6 text-center",
								children: "No shared goals yet. Track milestones you are building together."
							}) : entriesBySection.goals.map((item) => {
								const pct = Number(item.progress ?? 0);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									className: "rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-4 space-y-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-start justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 space-y-1",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "flex flex-wrap items-center gap-2 text-xs text-[#6B6270]",
													children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, {
															className: "h-3.5 w-3.5 text-[#E00078] shrink-0",
															"aria-hidden": "true"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.status || "Pending" }),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															"aria-hidden": "true",
															children: "·"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "font-bold text-[#1D1520] tabular-nums",
															children: [pct, "%"]
														}),
														item.date && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
															"aria-hidden": "true",
															children: "·"
														}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
															className: "tabular-nums",
															children: ["Target ", item.date]
														})] })
													]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "text-sm font-bold text-[#1D1520]",
													children: item.title
												}),
												item.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-xs text-[#6B6270]",
													children: item.description
												}),
												item.milestones && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "text-xs text-[#6B6270]",
													children: ["Milestone: ", item.milestones]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1 shrink-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => openEditForm(item),
												"aria-label": `Edit goal '${item.title}'`,
												className: "h-9 w-9 rounded-full hover:bg-white text-[#6B6270] hover:text-[#1D1520] flex items-center justify-center cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
													className: "h-4 w-4",
													"aria-hidden": "true"
												})
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => void onDeleteEntry("goals", item.id),
												"aria-label": `Delete goal '${item.title}'`,
												className: "h-9 w-9 rounded-full hover:bg-[#FFF0F3] text-[#6B6270] hover:text-[#9F1239] flex items-center justify-center cursor-pointer",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
													className: "h-4 w-4",
													"aria-hidden": "true"
												})
											})]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-2 rounded-full bg-[#F5D2E4] overflow-hidden",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-full rounded-full bg-[#E00078] transition-all",
											style: { width: `${pct}%` }
										})
									})]
								}, item.id);
							})
						}),
						selectedSection === "notes" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3.5",
							children: entriesBySection.notes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "sm:col-span-2 text-sm text-[#6B6270] py-6 text-center",
								children: "No love notes yet. Leave a note your partner can keep close."
							}) : entriesBySection.notes.map((item) => {
								const isFav = favoriteIds.has(item.id);
								const toneClass = NOTE_BACKGROUNDS[item.background || "Blush"];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									className: `rounded-2xl border p-4 space-y-2 ${toneClass}`,
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[11px] font-medium text-[#6B6270]",
													children: item.author === currentUid ? "From you" : `From ${partnerName}`
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
													className: "text-sm font-bold text-[#1D1520] mt-0.5",
													children: item.title
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => void onToggleFavoriteNote(item.id, isFav),
												"aria-label": isFav ? `Unfavorite note '${item.title}'` : `Favorite note '${item.title}'`,
												"aria-pressed": isFav,
												className: `h-9 w-9 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${isFav ? "text-[#E00078] bg-white/80" : "text-[#6B6270] hover:bg-white/60"}`,
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
													className: `h-4 w-4 ${isFav ? "fill-current" : ""}`,
													"aria-hidden": "true"
												})
											})]
										}),
										item.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-[#1D1520] leading-relaxed whitespace-pre-wrap",
											children: item.description
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "pt-1 flex items-center gap-1 text-[11px] text-[#6B6270]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
												className: "h-3 w-3 text-[#E00078]",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Kept in Couple Space" })]
										})
									]
								}, item.id);
							})
						})
					]
				})]
			})]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 sm:px-6 pt-3.5 pb-6 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "relative flex items-center justify-center py-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-center px-12",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "text-[22px] font-black tracking-tight text-[#101828] inline-flex items-center justify-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Partner Hub" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[#E30076]",
							"aria-hidden": "true",
							children: "♥"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11.5px] text-[#6A7282] mt-0.5",
						children: "Your private couple space."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": pairing.status === "connected" ? "Separation request" : "Partner privacy and safety",
					onClick: () => {
						if (pairing.status === "connected") onOpenSeparation();
						else onOpenProfile("privacy");
					},
					className: "absolute right-0 top-1/2 -translate-y-1/2 h-11 w-11 rounded-[16px] bg-gradient-to-br from-[#FF3B9A] to-[#D9006E] shadow-[0_6px_18px_rgba(227,0,118,0.34)] text-white flex items-center justify-center cursor-pointer transition-transform active:scale-95",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
						className: "h-5 w-5",
						"aria-hidden": "true"
					})
				})]
			}),
			pairing.status === "connected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: () => {
					if (!hasPremium) {
						onOpenPremium();
						return;
					}
					setSelectedSection("dates");
					closeForm();
				},
				className: "flex min-h-[46px] w-full items-center justify-between rounded-2xl border border-pink-100/80 bg-white px-4 py-2.5 text-[14px] font-bold text-[#C4005C] shadow-[0_4px_16px_-4px_rgba(227,0,118,0.07)] hover:bg-[#FFF9FC] transition-colors cursor-pointer",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-2",
					children: [!hasPremium && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
						className: "h-4 w-4 text-[#E30076]",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: hasPremium ? "Open Couple Space" : "Unlock Couple Space" })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
					className: "h-4 w-4 text-[#C4005C]",
					"aria-hidden": "true"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PairingStatesCard, {
				currentUid,
				pairing,
				ownProfile,
				partnerProfile,
				dates: entriesBySection.dates,
				goals: entriesBySection.goals,
				busy,
				onSendInvite,
				onCancelInvite,
				onAcceptInvite,
				onDeclineInvite,
				onSearchUsers,
				onOpenEditProfile: () => onOpenProfile("profile")
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "rounded-2xl bg-[#FFF1F5] border border-[#FECDD3] px-4 py-3 text-sm text-[#9F1239]",
				children: error
			}),
			!hasPremium && pairing.status !== "checking" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"data-testid": "partner-premium-banner",
				className: "rounded-[20px] bg-gradient-to-r from-[#E91E63] via-[#D81B60] to-[#B80054] px-4 py-3 text-white shadow-[0_8px_22px_-6px_rgba(227,0,118,0.36)] flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-[13.5px] font-black leading-tight flex items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
							className: "h-3.5 w-3.5 shrink-0",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: "Partner Premium"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-white/90 mt-0.5 truncate",
						children: "Upgrade to unlock couple space."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenPremium,
					className: "shrink-0 min-h-[36px] px-3.5 py-1.5 rounded-full bg-white text-[#D81B60] hover:bg-[#FFF5FA] text-[11.5px] font-extrabold inline-flex items-center justify-center gap-1 shadow-sm cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
						className: "h-3 w-3",
						"aria-hidden": "true"
					}), "Get Premium"]
				})]
			}),
			pairing.status !== "connected" && pairing.status !== "checking" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"data-testid": "couple-space-empty-locked",
				className: "jaanify-card rounded-[26px] p-4 sm:p-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-[17px] font-black text-[#101828]",
						children: ["What You’ll Unlock ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[#E30076]",
							children: "Together?"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "shrink-0 rounded-full bg-[#FFEAF4] px-3 py-1 text-[10px] font-extrabold text-[#C4005C]",
						children: hasPremium ? "COUPLE HUB" : "PREMIUM"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3",
					children: HUB_TILES.map((tile) => {
						const Icon = tile.icon;
						const lockedByPremium = isPartnerFacilityLocked(tile.id, hasPremium);
						const isReminders = tile.id === "reminders";
						const isAbout = tile.id === "about";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								if (lockedByPremium) {
									onOpenPremium();
									return;
								}
								if (isReminders) onOpenReminders();
								else if (isAbout) onOpenProfile("profile");
							},
							className: "relative min-h-[112px] rounded-2xl border border-pink-100/80 bg-gradient-to-br from-[#FFF2F8] to-white p-3.5 text-center flex flex-col items-center justify-center gap-1.5 shadow-[0_3px_12px_-4px_rgba(227,0,118,0.08)] hover:border-pink-300 transition-all cursor-pointer",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									className: "absolute top-2.5 right-2.5 h-6 w-6 rounded-full bg-[#E30076] text-white flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-3 w-3" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "h-6 w-6 text-[#E30076] mb-0.5",
									"aria-hidden": "true"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[12px] font-extrabold text-[#101828] leading-tight",
									children: tile.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10.5px] font-bold text-[#C4005C]",
									children: lockedByPremium ? "Premium Plan" : isReminders ? "Available now" : isAbout ? "Edit profile" : "Unlocks when paired"
								})
							]
						}, tile.id);
					})
				})]
			}),
			pairing.status === "connected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"data-testid": "couple-space-sections",
				className: "space-y-3.5 pt-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2 px-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-[19px] font-black text-[#101828]",
						children: "Your Couple Space"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#6A7282] mt-0.5",
						children: hasPremium ? "All partner features unlocked." : "Upgrade to unlock couple space."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onOpenPremium,
						className: `shrink-0 rounded-full px-3 py-1 text-[10px] font-extrabold inline-flex items-center gap-1 cursor-pointer ${hasPremium ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FFEAF4] text-[#C4005C] hover:bg-[#FCE7F3]"}`,
						children: hasPremium ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
							className: "h-3 w-3",
							"aria-hidden": "true"
						}), "PREMIUM"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
							className: "h-3 w-3",
							"aria-hidden": "true"
						}), "LOCKED"] })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-3",
					children: HUB_TILES.map((tile) => {
						const Icon = tile.icon;
						const locked = isPartnerFacilityLocked(tile.id, hasPremium);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"data-testid": `partner-facility-${tile.id}`,
							onClick: () => {
								if (locked) {
									onOpenPremium();
									return;
								}
								if (tile.id === "reminders") onOpenReminders();
								else {
									setSelectedSection(tile.id);
									closeForm();
								}
							},
							className: `relative jaanify-card rounded-[22px] p-4 text-left hover:shadow-[0_8px_26px_-4px_rgba(227,0,118,0.14)] active:scale-[0.98] transition-all flex flex-col gap-3 cursor-pointer ${locked ? "opacity-95" : ""}`,
							children: [
								locked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									title: "Requires Jaanify Premium Plan",
									className: "absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#FCE7F3] border border-[#F5B7D6] px-2 py-0.5 text-[10px] font-extrabold text-[#C4005C]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
										className: "h-2.5 w-2.5",
										"aria-hidden": "true"
									}), "Premium"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: `h-11 w-11 rounded-xl flex items-center justify-center ${locked ? "bg-[#F9EBF2] text-[#B84C7E]" : "bg-[#FCE7F3] text-[#E30076]"}`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
										className: "h-5 w-5",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
										className: "text-[14px] font-extrabold text-[#101828] leading-tight truncate",
										children: tile.title
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-bold text-[#C4005C] mt-1 truncate",
										children: locked ? "Tap to unlock" : tileMeta(tile.id)
									})]
								})
							]
						}, tile.id);
					})
				})]
			})
		]
	});
}
export { CoupleSpaceView };
