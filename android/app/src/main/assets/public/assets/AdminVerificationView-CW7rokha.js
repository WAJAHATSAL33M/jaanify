import { Dt as ArrowLeft, Q as FileText, U as Mail, ct as CircleX, gt as Check, j as Phone, jt as require_react, st as Clock, t as X, ut as CircleCheck, x as ShieldCheck } from "./icons-lSAGSWWR.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/components/AdminVerificationView.tsx
var import_react = require_react();
var import_jsx_runtime = require_jsx_runtime();
function formatTimestamp(ms) {
	if (!ms) return "Just now";
	return new Date(ms).toLocaleDateString(void 0, {
		month: "short",
		day: "numeric",
		hour: "2-digit",
		minute: "2-digit"
	});
}
function StatusLabel({ status }) {
	if (status === "verified") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
			className: "h-3 w-3",
			"aria-hidden": "true"
		}), "Verified"]
	});
	if (status === "rejected") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-[#FFE4E6] px-2.5 py-0.5 text-[11px] font-bold text-[#9F1239]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, {
			className: "h-3 w-3",
			"aria-hidden": "true"
		}), "Rejected"]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
			className: "h-3 w-3",
			"aria-hidden": "true"
		}), "Pending"]
	});
}
function AdminVerificationView({ records, error = "", reviewerEmail, onReview, onBack }) {
	const [filter, setFilter] = (0, import_react.useState)("pending");
	const [notesByUid, setNotesByUid] = (0, import_react.useState)({});
	const [busyUid, setBusyUid] = (0, import_react.useState)(null);
	const [actionErrorByUid, setActionErrorByUid] = (0, import_react.useState)({});
	const [actionNotice, setActionNotice] = (0, import_react.useState)("");
	const [previewImage, setPreviewImage] = (0, import_react.useState)(null);
	const counts = (0, import_react.useMemo)(() => {
		let pending = 0;
		let verified = 0;
		let rejected = 0;
		for (const r of records) if (r.status === "pending") pending += 1;
		else if (r.status === "verified") verified += 1;
		else if (r.status === "rejected") rejected += 1;
		return {
			pending,
			verified,
			rejected,
			all: records.length
		};
	}, [records]);
	const filteredRecords = (0, import_react.useMemo)(() => {
		if (filter === "all") return records;
		return records.filter((r) => r.status === filter);
	}, [filter, records]);
	async function handleDecision(record, decision) {
		const uid = record.uid || "";
		if (!uid) return;
		const note = (notesByUid[uid] ?? record.reviewNote ?? "").trim();
		if (decision === "rejected" && note.length < 3) {
			setActionErrorByUid((prev) => ({
				...prev,
				[uid]: "Enter a brief reason (at least 3 characters) before rejecting."
			}));
			return;
		}
		setBusyUid(uid);
		setActionNotice("");
		setActionErrorByUid((prev) => ({
			...prev,
			[uid]: ""
		}));
		try {
			await onReview(uid, decision, note);
			setActionNotice(decision === "verified" ? `Approved KYC verification for ${record.applicantName || uid}.` : `Rejected KYC verification for ${record.applicantName || uid}.`);
		} catch (cause) {
			setActionErrorByUid((prev) => ({
				...prev,
				[uid]: cause instanceof Error ? cause.message : "Could not save review decision."
			}));
		} finally {
			setBusyUid(null);
		}
	}
	const tabs = [
		{
			id: "pending",
			label: "Pending",
			count: counts.pending
		},
		{
			id: "verified",
			label: "Verified",
			count: counts.verified
		},
		{
			id: "rejected",
			label: "Rejected",
			count: counts.rejected
		},
		{
			id: "all",
			label: "All",
			count: counts.all
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-[100dvh] jaanify-canvas px-4 sm:px-6 pt-3.5 pb-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-2xl space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center gap-3.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onBack,
						"aria-label": "Back to settings",
						className: "h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
							className: "h-5 w-5",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
								className: "h-5 w-5 text-[#E30076] shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-[20px] sm:text-[22px] font-black tracking-tight text-[#101828] truncate",
								children: "Admin KYC Console"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-[#6A7282] break-all",
							children: [
								"Reviewer: ",
								reviewerEmail,
								" · ",
								counts.pending,
								" awaiting decision"
							]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "jaanify-card rounded-[22px] p-3 grid grid-cols-3 divide-x divide-pink-100 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-black text-[#101828] tabular-nums",
							children: counts.pending
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-bold text-[#92400E]",
							children: "Pending"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-black text-[#101828] tabular-nums",
							children: counts.verified
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-bold text-[#15803D]",
							children: "Verified"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-black text-[#101828] tabular-nums",
							children: counts.rejected
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-bold text-[#9F1239]",
							children: "Rejected"
						})] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-4 gap-1.5",
					children: tabs.map((tab) => {
						const active = filter === tab.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setFilter(tab.id),
							className: `min-h-[40px] px-2 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${active ? "jaanify-pink-btn text-white" : "bg-white border border-pink-100 text-[#4B5563] hover:text-[#101828]"}`,
							children: [
								tab.label,
								" (",
								tab.count,
								")"
							]
						}, tab.id);
					})
				}),
				error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "alert",
					className: "rounded-2xl border border-[#FECDD3] bg-[#FFF1F5] px-4 py-3 text-xs font-semibold text-[#9F1239] leading-relaxed",
					children: error
				}),
				actionNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "status",
					className: "rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-xs font-semibold text-[#15803D]",
					children: actionNotice
				}),
				filteredRecords.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "jaanify-card rounded-[24px] p-8 text-center space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
							className: "h-8 w-8 text-[#E30076] mx-auto",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm font-extrabold text-[#101828]",
							children: [
								"No ",
								filter === "all" ? "" : `${filter} `,
								"KYC submissions"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#6A7282]",
							children: "New user identity documents and selfies appear here automatically for review."
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "space-y-4",
					children: filteredRecords.map((record) => {
						const uid = record.uid || "unknown";
						const isBusy = busyUid === uid;
						const noteValue = notesByUid[uid] ?? record.reviewNote ?? "";
						const rowError = actionErrorByUid[uid];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							"data-testid": `admin-kyc-card-${uid}`,
							className: "jaanify-card rounded-[24px] p-4 sm:p-5 space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex items-start justify-between gap-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 flex-wrap",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
												className: "text-[15px] font-extrabold text-[#101828] truncate",
												children: record.applicantName || "Jaanify Member"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusLabel, { status: record.status })]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] font-medium text-[#6A7282] mt-0.5 tabular-nums truncate",
											children: [
												"UID: ",
												uid,
												" · Submitted ",
												formatTimestamp(record.submittedAtMs)
											]
										})]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-[#FFF8FB] border border-pink-100/80 px-3.5 py-2.5 space-y-1.5 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-[#374151] flex-wrap",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
													className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold truncate",
													children: record.applicantEmail || "No email linked"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[#6A7282]",
													children: ["· ", record.emailVerified ? "Email Verified" : "Email Unverified"]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-[#374151] flex-wrap",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
													className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold tabular-nums",
													children: record.applicantPhone || "No phone linked"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-[#6A7282]",
													children: ["· ", record.phoneVerified ? "Phone Verified" : "Phone Unverified"]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2 text-[#374151]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, {
												className: "h-3.5 w-3.5 text-[#E30076] shrink-0",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "font-semibold",
												children: record.idDocType || "CNIC / National ID"
											})]
										})
									]
								}),
								(record.idDocPreview || record.selfiePreview) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => record.idDocPreview && setPreviewImage({
											src: record.idDocPreview,
											title: `${record.applicantName || uid} — ${record.idDocType}`
										}),
										className: "rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2 text-left hover:border-[#E30076] transition-colors cursor-pointer",
										children: [record.idDocPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: record.idDocPreview,
											alt: `${record.applicantName || uid} ID document`,
											className: "h-28 w-full rounded-xl object-cover bg-white"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-28 w-full rounded-xl bg-gray-100 flex items-center justify-center text-xs text-[#6A7282]",
											children: "No ID image"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1.5 text-[11px] font-bold text-[#374151]",
											children: "ID Document · Tap to inspect"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => record.selfiePreview && setPreviewImage({
											src: record.selfiePreview,
											title: `${record.applicantName || uid} — Live Selfie`
										}),
										className: "rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2 text-left hover:border-[#E30076] transition-colors cursor-pointer",
										children: [record.selfiePreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: record.selfiePreview,
											alt: `${record.applicantName || uid} selfie`,
											className: "h-28 w-full rounded-xl object-cover bg-white"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-28 w-full rounded-xl bg-gray-100 flex items-center justify-center text-xs text-[#6A7282]",
											children: "No selfie image"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1.5 text-[11px] font-bold text-[#374151]",
											children: "Live Selfie · Tap to inspect"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2.5 pt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: `note-${uid}`,
											className: "block text-xs font-bold text-[#374151] mb-1",
											children: "Admin Review Note (required if rejecting)"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: `note-${uid}`,
											type: "text",
											maxLength: 400,
											value: noteValue,
											onChange: (e) => setNotesByUid((prev) => ({
												...prev,
												[uid]: e.target.value
											})),
											placeholder: "e.g., ID & selfie verified cleanly, or ID photo blurry",
											className: "w-full min-h-[42px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828]"
										})] }),
										rowError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											role: "alert",
											className: "text-xs font-semibold text-[#9F1239]",
											children: rowError
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-2.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: isBusy,
												onClick: () => void handleDecision(record, "verified"),
												className: "flex-1 min-w-[130px] min-h-[44px] rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
													className: "h-4 w-4",
													"aria-hidden": "true"
												}), isBusy ? "Saving…" : "Approve KYC"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												disabled: isBusy,
												onClick: () => void handleDecision(record, "rejected"),
												className: "flex-1 min-w-[130px] min-h-[44px] rounded-2xl border border-[#FECDD3] bg-[#FFF1F5] hover:bg-[#FFE4E6] text-[#9F1239] text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
													className: "h-4 w-4",
													"aria-hidden": "true"
												}), "Reject"]
											})]
										}),
										record.reviewedBy && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-[#6A7282]",
											children: [
												"Last reviewed by ",
												record.reviewedBy,
												record.reviewedAtMs ? ` · ${formatTimestamp(record.reviewedAtMs)}` : ""
											]
										})
									]
								})
							]
						}, uid);
					})
				})
			]
		}), previewImage && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-label": previewImage.title,
			className: "fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4",
			onClick: () => setPreviewImage(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-lg rounded-[24px] bg-white p-4 space-y-3 shadow-2xl",
				onClick: (e) => e.stopPropagation(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-extrabold text-[#101828] truncate",
						children: previewImage.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setPreviewImage(null),
						"aria-label": "Close image preview",
						className: "h-9 w-9 rounded-full bg-gray-100 hover:bg-gray-200 text-[#101828] flex items-center justify-center shrink-0 cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
							className: "h-4 w-4",
							"aria-hidden": "true"
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: previewImage.src,
					alt: previewImage.title,
					className: "max-h-[70dvh] w-full rounded-2xl object-contain bg-[#FFF8FB]"
				})]
			})
		})]
	});
}
export { AdminVerificationView };
