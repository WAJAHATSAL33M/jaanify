import { $ as Eye, C as Settings, F as Pencil, H as MapPin, J as Heart, U as Mail, Y as Globe, _ as Sparkles, at as Crown, bt as Cake, c as User, f as Trash2, gt as Check, j as Phone, jt as require_react, k as Plus, lt as CircleQuestionMark, mt as ChevronLeft, ot as Copy, pt as ChevronRight, q as ImagePlus, s as Users, vt as Camera, x as ShieldCheck, xt as Briefcase } from "./icons-lSAGSWWR.js";
import { A as validateProfile, E as serializePreferences, T as parsePreferences, g as PROFILE_DEFAULTS, h as PREFERENCE_CATEGORIES, j as validateSupportTicket, l as UserAvatar, o as compressImageFileToDataUrl } from "./index-zITB2iHV.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/components/ProfileSettingsView.tsx
var import_react = require_react();
var import_jsx_runtime = require_jsx_runtime();
function ProfileSettingsView({ user, profile, partnerProfile, pairing, verification, privacySettings, hasPremium, contactsCount, remindersCount, initialSubTab = "profile", onBack, onOpenSettings, onOpenPartnerHub, onOpenVerification, onOpenPremium, onSaveProfile, onSubmitSupport, onLogout }) {
	const [subTab, setSubTab] = (0, import_react.useState)(initialSubTab);
	const [form, setForm] = (0, import_react.useState)(profile ?? {
		...PROFILE_DEFAULTS,
		name: user.displayName
	});
	const [uploadingPhoto, setUploadingPhoto] = (0, import_react.useState)(null);
	const [photoNotice, setPhotoNotice] = (0, import_react.useState)("");
	const [photoError, setPhotoError] = (0, import_react.useState)("");
	const [copiedHandle, setCopiedHandle] = (0, import_react.useState)(false);
	const avatarInputRef = (0, import_react.useRef)(null);
	const coverInputRef = (0, import_react.useRef)(null);
	const [prefKind, setPrefKind] = (0, import_react.useState)("Like");
	const [prefCategory, setPrefCategory] = (0, import_react.useState)(PREFERENCE_CATEGORIES[0]);
	const [prefText, setPrefText] = (0, import_react.useState)("");
	const [prefSaving, setPrefSaving] = (0, import_react.useState)(false);
	const [prefError, setPrefError] = (0, import_react.useState)("");
	const [ticketCategory, setTicketCategory] = (0, import_react.useState)("Account");
	const [ticketSubject, setTicketSubject] = (0, import_react.useState)("");
	const [ticketMessage, setTicketMessage] = (0, import_react.useState)("");
	const [ticketSending, setTicketSending] = (0, import_react.useState)(false);
	const [ticketError, setTicketError] = (0, import_react.useState)("");
	const [ticketNotice, setTicketNotice] = (0, import_react.useState)("");
	const hasPhoneProvider = user.providers.includes("phone") || Boolean(user.phoneNumber);
	(0, import_react.useEffect)(() => {
		setSubTab(initialSubTab);
	}, [initialSubTab]);
	(0, import_react.useEffect)(() => {
		if (profile) setForm(profile);
		else setForm({
			...PROFILE_DEFAULTS,
			name: user.displayName
		});
	}, [profile, user.displayName]);
	async function handlePhotoUpload(event, target) {
		const file = event.target.files?.[0];
		if (!file) return;
		setPhotoError("");
		setPhotoNotice("");
		setUploadingPhoto(target);
		const previousForm = form;
		try {
			const dataUrl = await compressImageFileToDataUrl(file, target === "avatar" ? {
				maxWidth: 360,
				maxHeight: 360,
				quality: .8,
				maxChars: 14e4
			} : {
				maxWidth: 960,
				maxHeight: 440,
				quality: .78,
				maxChars: 22e4
			});
			const updated = target === "avatar" ? {
				...form,
				photo: dataUrl
			} : {
				...form,
				coverPhoto: dataUrl
			};
			setForm(updated);
			await onSaveProfile(updated);
			setPhotoNotice(target === "avatar" ? "Profile photo updated." : "Background cover image updated.");
		} catch (cause) {
			setForm(previousForm);
			setPhotoError(cause instanceof Error ? cause.message : "Could not upload image.");
		} finally {
			setUploadingPhoto(null);
			event.target.value = "";
		}
	}
	async function copyHandleOrId() {
		const textToCopy = form.username ? `@${form.username}` : user.uid;
		try {
			await navigator.clipboard.writeText(textToCopy);
			setCopiedHandle(true);
			setTimeout(() => setCopiedHandle(false), 2e3);
		} catch {
			setCopiedHandle(false);
		}
	}
	const preferences = parsePreferences(form.preferences);
	async function handleAddPreference(event) {
		event.preventDefault();
		const clean = prefText.trim();
		if (!clean) {
			setPrefError("Enter something you like or dislike.");
			return;
		}
		const next = [...preferences, {
			kind: prefKind,
			category: prefCategory,
			text: clean.slice(0, 180)
		}];
		const updatedProfile = {
			...form,
			preferences: serializePreferences(next)
		};
		const err = validateProfile(updatedProfile);
		if (err) {
			setPrefError(err);
			return;
		}
		setPrefSaving(true);
		setPrefError("");
		try {
			await onSaveProfile(updatedProfile);
			setForm(updatedProfile);
			setPrefText("");
		} catch (cause) {
			setPrefError(cause instanceof Error ? cause.message : "Could not save preference.");
		} finally {
			setPrefSaving(false);
		}
	}
	async function handleRemovePreference(index) {
		const next = preferences.filter((_, idx) => idx !== index);
		const updatedProfile = {
			...form,
			preferences: serializePreferences(next)
		};
		setPrefSaving(true);
		setPrefError("");
		try {
			await onSaveProfile(updatedProfile);
			setForm(updatedProfile);
		} catch (cause) {
			setPrefError(cause instanceof Error ? cause.message : "Could not update preferences.");
		} finally {
			setPrefSaving(false);
		}
	}
	async function handleSupportSubmit(event) {
		event.preventDefault();
		setTicketError("");
		setTicketNotice("");
		const err = validateSupportTicket(ticketSubject, ticketMessage, ticketCategory);
		if (err) {
			setTicketError(err);
			return;
		}
		setTicketSending(true);
		try {
			await onSubmitSupport(ticketCategory, ticketSubject, ticketMessage);
			setTicketSubject("");
			setTicketMessage("");
			setTicketNotice("Your support request has been received.");
		} catch (cause) {
			setTicketError(cause instanceof Error ? cause.message : "Could not submit support request.");
		} finally {
			setTicketSending(false);
		}
	}
	const displayName = form.name || user.displayName;
	const partnerName = partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : "Your Partner";
	const isKycVerified = verification?.status === "verified";
	const resolvedPhone = form.phone?.trim() || user.phoneNumber || "";
	const resolvedEmail = form.email?.trim() || user.email || "";
	const visibleInfoRows = [];
	if (privacySettings.showPhoneOnProfile && resolvedPhone) visibleInfoRows.push({
		id: "phone",
		label: "Phone",
		value: resolvedPhone,
		icon: Phone
	});
	if (privacySettings.showEmailOnProfile && resolvedEmail) visibleInfoRows.push({
		id: "email",
		label: "Email",
		value: resolvedEmail,
		icon: Mail
	});
	if (privacySettings.showCityOnProfile && form.city?.trim()) visibleInfoRows.push({
		id: "city",
		label: "Location",
		value: form.city.trim(),
		icon: MapPin
	});
	if (privacySettings.showOccupationOnProfile && form.occupation?.trim()) visibleInfoRows.push({
		id: "occupation",
		label: "Work",
		value: form.occupation.trim(),
		icon: Briefcase
	});
	if (privacySettings.showBirthdayOnProfile && form.birthday?.trim()) visibleInfoRows.push({
		id: "birthday",
		label: "Birthday",
		value: form.birthday.trim(),
		icon: Cake
	});
	if (form.website?.trim()) visibleInfoRows.push({
		id: "website",
		label: "Website",
		value: form.website.trim(),
		icon: Globe
	});
	const favoriteChips = privacySettings.showFavoritesOnProfile ? [
		form.food ? `Food: ${form.food}` : "",
		form.color ? `Color: ${form.color}` : "",
		form.music ? `Music: ${form.music}` : "",
		form.places ? `Places: ${form.places}` : "",
		form.hobbies ? `Hobbies: ${form.hobbies}` : ""
	].filter(Boolean) : [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 sm:px-6 pt-3 pb-6 space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: avatarInputRef,
				type: "file",
				accept: "image/*",
				onChange: (e) => void handlePhotoUpload(e, "avatar"),
				className: "hidden"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: coverInputRef,
				type: "file",
				accept: "image/*",
				onChange: (e) => void handlePhotoUpload(e, "cover"),
				className: "hidden"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							if (subTab !== "profile") setSubTab("profile");
							else if (onBack) onBack();
						},
						"aria-label": subTab !== "profile" ? "Back to profile" : "Back to chats",
						className: "h-10 w-10 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#101828] hover:text-[#E30076] flex items-center justify-center transition-colors cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
							className: "h-5 w-5",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-[20px] font-black tracking-tight text-[#101828]",
						children: subTab === "preferences" ? "Likes & Dislikes" : subTab === "privacy" ? "Privacy Policy" : subTab === "support" ? "Help & Support" : "My Profile"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onOpenSettings ? onOpenSettings("root") : void onLogout(),
						"aria-label": "Open settings",
						className: "h-10 w-10 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#101828] hover:text-[#E30076] flex items-center justify-center transition-colors cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, {
							className: "h-5 w-5",
							"aria-hidden": "true"
						})
					})
				]
			}),
			subTab === "profile" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "jaanify-card rounded-[28px] overflow-hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative h-36 w-full",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: form.coverPhoto || "/jaanify/couple-cover.jpg",
									alt: "Profile background cover",
									className: "h-full w-full object-cover"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-b from-[#E30076]/10 to-[#FCE7F3]/35 pointer-events-none" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: uploadingPhoto !== null,
									onClick: () => coverInputRef.current?.click(),
									"aria-label": "Change background cover image",
									className: "absolute top-3 right-3 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-sm text-white px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {
										className: "h-3.5 w-3.5",
										"aria-hidden": "true"
									}), uploadingPhoto === "cover" ? "Uploading…" : "Edit Cover"]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-5 pb-5 text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative -mt-14 inline-flex",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
										name: displayName,
										photoUrl: form.photo,
										size: "xl"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: uploadingPhoto !== null,
										"aria-label": "Upload profile photo",
										onClick: () => avatarInputRef.current?.click(),
										className: "absolute bottom-0.5 right-0.5 h-8 w-8 rounded-full bg-[#C4005C] hover:bg-[#9D174D] border-2 border-white text-white shadow-sm flex items-center justify-center transition-colors cursor-pointer",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 flex items-center justify-center gap-1.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-[22px] font-black text-[#101828]",
										children: displayName
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
										className: `h-5 w-5 shrink-0 ${isKycVerified ? "text-[#E30076]" : "text-[#D1D5DB]"}`,
										"aria-hidden": "true"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-1 flex items-center justify-center gap-2 flex-wrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm font-medium text-[#6A7282] select-all",
										children: form.username ? `@${form.username}` : user.uid
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: copyHandleOrId,
										className: "rounded-md bg-[#FFE4F1] hover:bg-[#FBCFE8] px-2.5 py-0.5 text-[11px] font-bold text-[#C4005C] inline-flex items-center gap-1 transition-colors cursor-pointer",
										children: [copiedHandle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
											className: "h-3 w-3",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
											className: "h-3 w-3",
											"aria-hidden": "true"
										}), copiedHandle ? "Copied" : "Copy"]
									})]
								}),
								privacySettings.showBioOnProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F7] px-4 py-1.5 text-xs font-bold text-[#E00078]",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: form.bio?.trim() || "Life is better together" })
								}),
								(photoError || photoNotice) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									role: photoError ? "alert" : "status",
									className: `mt-2 text-xs font-semibold ${photoError ? "text-[#9F1239]" : "text-[#166534]"}`,
									children: photoError || photoNotice
								}),
								onOpenSettings && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-4 flex items-center justify-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onOpenSettings("edit_profile"),
										className: "min-h-[38px] px-4 rounded-full jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {
											className: "h-3.5 w-3.5",
											"aria-hidden": "true"
										}), "Edit Profile"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onOpenSettings("visibility"),
										className: "min-h-[38px] px-3.5 rounded-full border border-pink-200 bg-[#FFF5FA] hover:bg-[#FCE7F3] text-[#C4005C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
											className: "h-3.5 w-3.5",
											"aria-hidden": "true"
										}), "Visibility"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 pt-4 border-t border-[#F7DFEC] grid grid-cols-3 divide-x divide-[#F7DFEC]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "px-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
													className: "h-4 w-4 text-[#E00078] mx-auto",
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 text-sm font-extrabold text-[#1D1520] tabular-nums",
													children: privacySettings.showContactsCount ? contactsCount : "Hidden"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-bold uppercase tracking-wider text-[#7A7180]",
													children: "CONTACTS"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "px-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
													className: "h-4 w-4 text-[#E00078] mx-auto",
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 text-sm font-extrabold text-[#1D1520]",
													children: pairing.status === "connected" ? "Paired" : pairing.status === "invitation_pending" ? "Pending" : "Solo"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-bold uppercase tracking-wider text-[#7A7180]",
													children: "PARTNER"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "px-2",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
													className: "h-4 w-4 text-[#E00078] mx-auto",
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 text-sm font-extrabold text-[#1D1520]",
													children: isKycVerified ? "Verified" : hasPhoneProvider ? "Phone" : "Active"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-bold uppercase tracking-wider text-[#7A7180]",
													children: "STATUS"
												})
											]
										})
									]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"data-testid": "profile-about-card",
						className: "jaanify-card rounded-[24px] p-4 sm:p-5 space-y-3.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-[14px] font-extrabold text-[#101828]",
								children: "About & Details"
							}), onOpenSettings && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onOpenSettings("visibility"),
								className: "text-[11px] font-bold text-[#E30076] hover:underline cursor-pointer",
								children: "Choose what’s visible"
							})]
						}), visibleInfoRows.length === 0 && favoriteChips.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-[#6A7282] py-2",
							children: "All profile details are currently hidden. Open Settings → Profile Visibility to show your information."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [visibleInfoRows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
							children: visibleInfoRows.map((row) => {
								const Icon = row.icon;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl bg-[#FFF8FB] border border-pink-100/80 px-3.5 py-2.5 flex items-center gap-3 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-8 w-8 rounded-xl bg-[#FFEAF4] text-[#E30076] flex items-center justify-center shrink-0",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
											className: "h-4 w-4",
											"aria-hidden": "true"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
											className: "text-[10.5px] font-bold uppercase tracking-wider text-[#8C6A7B]",
											children: row.label
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
											className: "text-[13px] font-bold text-[#101828] truncate",
											children: row.value
										})]
									})]
								}, row.id);
							})
						}), favoriteChips.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-1 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#8C6A7B]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
									className: "h-3.5 w-3.5 text-[#E30076]",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Favorites & Interests" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-1.5",
								children: favoriteChips.map((chip) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-[#FFF0F7] border border-pink-100 px-3 py-1 text-xs font-semibold text-[#4A3B45]",
									children: chip
								}, chip))
							})]
						})] })]
					}),
					privacySettings.showPartnerOnProfile && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onOpenPartnerHub,
						className: "w-full jaanify-card rounded-[24px] p-4 flex items-center justify-between gap-3 text-left hover:border-[#F0A4CD] transition-colors cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3.5 min-w-0",
							children: [pairing.status === "connected" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
								name: partnerName,
								photoUrl: partnerProfile?.shared ? partnerProfile.photo : "",
								size: "md",
								tone: "rose",
								ring: false
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-12 w-12 rounded-full bg-[#FCE7F3] text-[#E00078] flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-extrabold uppercase tracking-wide text-[#E00078]",
										children: "MY PARTNER ♥"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[15px] font-extrabold text-[#1D1520] truncate",
										children: pairing.status === "connected" ? partnerName : pairing.status === "invitation_pending" ? "Invitation pending" : "Not connected yet"
									}),
									pairing.status === "connected" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-1 inline-flex rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]",
										children: "Verified Couple"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-[#6B6270]",
										children: "Invite partner to connect"
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
							className: "h-5 w-5 text-[#9A90A0] shrink-0",
							"aria-hidden": "true"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onOpenPremium,
						className: "w-full jaanify-card rounded-[24px] p-4 flex items-center justify-between gap-3 text-left hover:border-[#F0A4CD] transition-colors cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3.5 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-12 w-12 rounded-2xl bg-gradient-to-br from-[#FCE7F3] to-[#F5C2DC] text-[#C4005C] flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crown, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[14px] font-extrabold text-[#101828]",
										children: "Jaanify Premium Plan"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `rounded-full px-2 py-0.5 text-[10px] font-extrabold ${hasPremium ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FFEAF4] text-[#C4005C]"}`,
										children: hasPremium ? "Active" : "Locked"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-[#6A7282] mt-0.5 truncate",
									children: hasPremium ? "Partner features unlocked · Manage" : "Upgrade to unlock couple space"
								})]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
							className: "h-5 w-5 text-[#9A90A0] shrink-0",
							"aria-hidden": "true"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: onOpenVerification,
						className: "w-full jaanify-card rounded-[24px] p-4 sm:p-5 space-y-3 text-left hover:border-[#F0A4CD] transition-colors cursor-pointer",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
										className: "h-4 w-4 text-[#E30076]",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-[14px] font-extrabold text-[#101828]",
										children: "Trust & KYC Verification"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: `rounded-full px-2.5 py-0.5 text-[11px] font-bold ${verification?.status === "verified" ? "bg-[#DCFCE7] text-[#008138]" : verification?.status === "pending" ? "bg-[#FEF3C7] text-[#92400E]" : verification?.status === "rejected" ? "bg-[#FFE4E6] text-[#9F1239]" : "bg-[#F3F4F6] text-[#4B5563]"}`,
									children: verification?.status === "verified" ? "Verified" : verification?.status === "pending" ? "Pending Review" : verification?.status === "rejected" ? "Action Required" : "Not Verified"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex-1 grid grid-cols-3 gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-[#FFF6FA] p-2.5 text-center",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, {
													className: "h-4 w-4 text-[#E30076] mx-auto",
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 text-[11px] font-bold text-[#101828]",
													children: "Identity"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-semibold text-[#6A7282]",
													children: verification?.status === "verified" ? "Verified" : verification?.status === "pending" ? "Pending" : verification?.status === "rejected" ? "Resubmit" : "Unverified"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-[#FFF6FA] p-2.5 text-center",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
													className: "h-4 w-4 text-[#E30076] mx-auto",
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 text-[11px] font-bold text-[#101828]",
													children: "Phone"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-semibold text-[#6A7282]",
													children: user.phoneNumber ? "Verified" : "Verify SMS"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-[#FFF6FA] p-2.5 text-center",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
													className: "h-4 w-4 text-[#E30076] mx-auto",
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-1 text-[11px] font-bold text-[#101828]",
													children: "Email"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "text-[10px] font-semibold text-[#6A7282]",
													children: user.email && user.emailVerified ? "Verified" : user.email ? "Confirm" : "Link"
												})
											]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
									className: "h-4 w-4 text-[#9CA3AF] shrink-0",
									"aria-hidden": "true"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#6A7282]",
								children: verification?.status === "verified" ? `Identity verified · ${remindersCount} active reminder${remindersCount === 1 ? "" : "s"}` : verification?.status === "pending" ? "Documents submitted · Awaiting admin approval." : verification?.status === "rejected" ? "Admin requested clearer photos · Tap to resubmit." : "Tap to verify email, phone SMS, and KYC identity."
							})
						]
					})
				]
			}),
			subTab === "preferences" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "jaanify-card rounded-[26px] p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-base font-extrabold text-[#1D1520]",
						children: "Your Likes & Dislikes"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#6B6270] mt-0.5",
						children: "Saved on your profile and shared with your partner when profile sharing is on."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleAddPreference,
						className: "grid grid-cols-1 sm:grid-cols-12 gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								"aria-label": "Preference kind",
								value: prefKind,
								onChange: (e) => setPrefKind(e.target.value),
								className: "sm:col-span-3 min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3 py-2 text-sm text-[#1D1520]",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Like",
									children: "Like"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Dislike",
									children: "Dislike"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								"aria-label": "Preference category",
								value: prefCategory,
								onChange: (e) => setPrefCategory(e.target.value),
								className: "sm:col-span-3 min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3 py-2 text-sm text-[#1D1520]",
								children: PREFERENCE_CATEGORIES.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: cat,
									children: cat
								}, cat))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								maxLength: 180,
								value: prefText,
								onChange: (e) => setPrefText(e.target.value),
								placeholder: "e.g., Cardamom chai or loud alarms",
								className: "sm:col-span-4 min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "submit",
								disabled: prefSaving,
								className: "sm:col-span-2 min-h-[44px] rounded-full jaanify-pink-btn text-white text-sm font-bold inline-flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								}), "Add"]
							})
						]
					}),
					prefError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-xs font-semibold text-[#9F1239]",
						children: prefError
					}),
					preferences.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-[#6B6270] py-4 text-center",
						children: "No likes or dislikes saved yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: preferences.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-2xl bg-[#FFF8FC] border border-[#F5D2E4] px-4 py-3 flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs font-bold text-[#E00078]",
									children: [
										item.kind,
										" · ",
										item.category
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm font-semibold text-[#1D1520] mt-0.5",
									children: item.text
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: prefSaving,
								onClick: () => void handleRemovePreference(index),
								"aria-label": `Remove preference '${item.text}'`,
								className: "h-9 w-9 rounded-full hover:bg-[#FFF0F3] text-[#6B6270] hover:text-[#9F1239] flex items-center justify-center shrink-0 cursor-pointer",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
									className: "h-4 w-4",
									"aria-hidden": "true"
								})
							})]
						}, `${item.kind}-${item.category}-${index}`))
					})
				]
			}),
			subTab === "privacy" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				"data-testid": "privacy-policy-view",
				className: "jaanify-card rounded-[26px] p-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
						className: "h-5 w-5 text-[#E00078]",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-base font-extrabold text-[#1D1520]",
						children: "Jaanify Privacy Policy"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 text-sm text-[#4C3F4D] leading-relaxed",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "1. Adults 18+ & verified accounts:" }), " Jaanify is strictly for adults 18 and older and uses Firebase Authentication via phone SMS, email verification, or Google Sign-In."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "2. Strict messaging & group boundaries:" }), " Direct chats and group chats are accessible strictly to listed participants and members."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "3. Mutual consent Partner Hub:" }), " Both partners must consent to connect, and shared Couple Space data stays strictly between both partners."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "4. Full visibility & deletion control:" }), " Adjust profile visibility in Settings, or delete your account anytime (30-day deletion window; backups rotate out within 90 days)."] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-3 pt-1 text-xs font-bold",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "/privacy-policy",
									className: "text-[#E00078] underline",
									children: "Full Privacy Policy (v1.0)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "/terms-of-service",
									className: "text-[#E00078] underline",
									children: "Terms of Service (v1.0)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: "/delete-account",
									className: "text-[#E00078] underline",
									children: "Account Deletion"
								})
							]
						})
					]
				})]
			}),
			subTab === "support" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleSupportSubmit,
				"data-testid": "support-view",
				className: "jaanify-card rounded-[26px] p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleQuestionMark, {
							className: "h-5 w-5 text-[#E00078]",
							"aria-hidden": "true"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-extrabold text-[#1D1520]",
							children: "Help & Support"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-[#6B6270] leading-relaxed",
						children: [
							"Submit a support request directly to our team, or email",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "mailto:info@jaanify.com",
								className: "font-bold text-[#E00078] underline",
								children: "info@jaanify.com"
							}),
							" ",
							"(alternate:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "mailto:linksay01@yahoo.com",
								className: "font-semibold text-[#E00078] underline",
								children: "linksay01@yahoo.com"
							}),
							")."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "sup-cat",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Topic"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "sup-cat",
								value: ticketCategory,
								onChange: (e) => setTicketCategory(e.target.value),
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Account",
										children: "Account & Sign-in"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Pairing",
										children: "Partner Pairing"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Privacy",
										children: "Privacy & Safety"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Bug",
										children: "Bug Report"
									})
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "sup-subj",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Subject"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "sup-subj",
								type: "text",
								maxLength: 120,
								value: ticketSubject,
								onChange: (e) => setTicketSubject(e.target.value),
								placeholder: "Brief summary of your question",
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "sup-msg",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Message"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								id: "sup-msg",
								rows: 4,
								maxLength: 2e3,
								value: ticketMessage,
								onChange: (e) => setTicketMessage(e.target.value),
								placeholder: "Describe how we can help…",
								className: "w-full rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2.5 text-sm text-[#1D1520]"
							})] })
						]
					}),
					ticketError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-xs font-semibold text-[#9F1239]",
						children: ticketError
					}),
					ticketNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "text-xs font-semibold text-[#166534]",
						children: ticketNotice
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: ticketSending,
						className: "min-h-[44px] px-5 py-2 rounded-full jaanify-pink-btn text-white text-sm font-bold disabled:opacity-50 cursor-pointer",
						children: ticketSending ? "Sending…" : "Submit request"
					})
				]
			})
		]
	});
}
export { ProfileSettingsView };
