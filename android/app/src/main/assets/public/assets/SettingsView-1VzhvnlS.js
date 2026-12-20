import { $ as Eye, Dt as ArrowLeft, F as Pencil, G as Lock, Q as FileText, St as Bell, W as LogOut, at as Crown, b as SlidersHorizontal, f as Trash2, h as Star, it as Download, jt as require_react, lt as CircleQuestionMark, pt as ChevronRight, q as ImagePlus, vt as Camera, x as ShieldCheck, y as Smartphone } from "./icons-lSAGSWWR.js";
import { A as validateProfile, g as PROFILE_DEFAULTS, l as UserAvatar, o as compressImageFileToDataUrl, r as requestBrowserNotificationPermission, t as getBrowserNotificationPermission } from "./index-zITB2iHV.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/hooks/usePWAInstall.ts
var import_react = require_react();
function usePWAInstall() {
	const [deferredPrompt, setDeferredPrompt] = (0, import_react.useState)(null);
	const [isInstalled, setIsInstalled] = (0, import_react.useState)(false);
	const [isIOS, setIsIOS] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true || document.referrer.startsWith("android-app://");
		setIsInstalled(isStandalone);
		const userAgent = window.navigator.userAgent.toLowerCase();
		setIsIOS(/iphone|ipad|ipod/.test(userAgent));
		const handleBeforeInstallPrompt = (e) => {
			e.preventDefault();
			setDeferredPrompt(e);
		};
		const handleAppInstalled = () => {
			setIsInstalled(true);
			setDeferredPrompt(null);
		};
		window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
		window.addEventListener("appinstalled", handleAppInstalled);
		return () => {
			window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
			window.removeEventListener("appinstalled", handleAppInstalled);
		};
	}, []);
	const install = async () => {
		if (!deferredPrompt) return false;
		await deferredPrompt.prompt();
		const { outcome } = await deferredPrompt.userChoice;
		if (outcome === "accepted") {
			setIsInstalled(true);
			setDeferredPrompt(null);
			return true;
		}
		return false;
	};
	return {
		isInstallable: Boolean(deferredPrompt),
		isInstalled,
		isIOS,
		install
	};
}
// src/components/PWAInstallButton.tsx
var import_jsx_runtime = require_jsx_runtime();
function PWAInstallButton({ variant = "row" }) {
	const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
	const [showIOSGuide, setShowIOSGuide] = (0, import_react.useState)(false);
	if (isInstalled) return null;
	if (isInstallable) {
		if (variant === "chip") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => void install(),
			className: "inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F7] border border-[#F5C2DC] px-3 py-1.5 text-xs font-bold text-[#C4005C] hover:bg-[#FCE7F3] transition-colors cursor-pointer",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
				className: "h-3.5 w-3.5",
				"aria-hidden": "true"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Install Jaanify" })]
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => void install(),
			className: "w-full px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[#FFF9FC] transition-colors cursor-pointer",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "h-11 w-11 rounded-xl bg-[#FFF0F7] text-[#E30076] flex items-center justify-center shrink-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
						className: "h-5 w-5",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-[14px] font-bold text-[#101828] leading-snug",
							children: "Install App"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full px-2 py-0.5 text-[10px] font-extrabold bg-[#FFEAF4] text-[#C4005C]",
							children: "App"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[12px] text-[#6A7282] mt-0.5 leading-snug",
						children: "Add Jaanify to your home screen for full-screen access"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
					className: "h-4 w-4 text-[#E30076] shrink-0",
					"aria-hidden": "true"
				})
			]
		});
	}
	if (isIOS) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [variant === "chip" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => setShowIOSGuide(true),
		className: "inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F7] border border-[#F5C2DC] px-3 py-1.5 text-xs font-bold text-[#C4005C] hover:bg-[#FCE7F3] transition-colors cursor-pointer",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, {
			className: "h-3.5 w-3.5",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Install on iOS" })]
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: () => setShowIOSGuide(true),
		className: "w-full px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[#FFF9FC] transition-colors cursor-pointer",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "h-11 w-11 rounded-xl bg-[#FFF0F7] text-[#E30076] flex items-center justify-center shrink-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, {
					className: "h-5 w-5",
					"aria-hidden": "true"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-[14px] font-bold text-[#101828] leading-snug",
					children: "Add to iPhone Home Screen"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[12px] text-[#6A7282] mt-0.5 leading-snug",
					children: "Install Jaanify from Safari in two quick taps"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
				className: "h-4 w-4 text-[#E30076] shrink-0",
				"aria-hidden": "true"
			})
		]
	}), showIOSGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Install Jaanify on iPhone or iPad",
		className: "fixed inset-0 z-50 bg-[#101828]/45 backdrop-blur-xs flex items-center justify-center p-4",
		onClick: () => setShowIOSGuide(false),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm rounded-[24px] bg-white p-5 shadow-xl space-y-3",
			onClick: (e) => e.stopPropagation(),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-extrabold text-[#101828]",
					children: "Install Jaanify on iPhone / iPad"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
					className: "space-y-1.5 text-xs text-[#4B5563] list-decimal list-inside leading-relaxed",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						"Tap the ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-[#101828]",
							children: "Share"
						}),
						" button in the Safari toolbar."
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						"Scroll down and tap ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-[#101828]",
							children: "Add to Home Screen"
						}),
						"."
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setShowIOSGuide(false),
					className: "w-full min-h-[42px] rounded-xl jaanify-pink-btn text-white text-xs font-bold cursor-pointer",
					children: "Got it"
				})
			]
		})
	})] });
	return null;
}
// src/components/SettingsView.tsx
function SettingsView({ user, profile, activeCoupleId, hasPremium, privacySettings, isAdmin = false, adminNeedsEmailVerification = false, pendingKycCount = 0, initialPanel = "root", onSaveProfile, onSavePrivacySettings, onLinkEmailPassword, onDeleteAccount, onBack, onOpenPrivacyPolicy, onOpenReminders, onOpenPreferences, onOpenVerification, onOpenAdminVerification, onOpenHelpCenter, onOpenPremium, onOpenPaymentPolicy, onOpenTermsOfService, onOpenFullPrivacyPolicy, onOpenStarredMessages, onTestNotification, onLogout }) {
	const [panel, setPanel] = (0, import_react.useState)(initialPanel);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [notifPermission, setNotifPermission] = (0, import_react.useState)(() => getBrowserNotificationPermission());
	const [form, setForm] = (0, import_react.useState)(profile ?? {
		...PROFILE_DEFAULTS,
		name: user.displayName
	});
	const [savingProfile, setSavingProfile] = (0, import_react.useState)(false);
	const [uploadingPhoto, setUploadingPhoto] = (0, import_react.useState)(null);
	const [profileNotice, setProfileNotice] = (0, import_react.useState)("");
	const [profileError, setProfileError] = (0, import_react.useState)("");
	const avatarInputRef = (0, import_react.useRef)(null);
	const coverInputRef = (0, import_react.useRef)(null);
	const [pinDraft, setPinDraft] = (0, import_react.useState)(privacySettings.chatLockPin || "");
	const [pinNotice, setPinNotice] = (0, import_react.useState)("");
	const [linkEmail, setLinkEmail] = (0, import_react.useState)("");
	const [linkPassword, setLinkPassword] = (0, import_react.useState)("");
	const [linkingEmail, setLinkingEmail] = (0, import_react.useState)(false);
	const [linkError, setLinkError] = (0, import_react.useState)("");
	const [linkNotice, setLinkNotice] = (0, import_react.useState)("");
	const [showDeleteConfirm, setShowDeleteConfirm] = (0, import_react.useState)(false);
	const [deletePassword, setDeletePassword] = (0, import_react.useState)("");
	const [deleteAck, setDeleteAck] = (0, import_react.useState)(false);
	const [deleting, setDeleting] = (0, import_react.useState)(false);
	const [deleteError, setDeleteError] = (0, import_react.useState)("");
	const hasPasswordProvider = user.providers.includes("password");
	(0, import_react.useEffect)(() => {
		setPanel(initialPanel);
	}, [initialPanel]);
	(0, import_react.useEffect)(() => {
		if (profile) setForm(profile);
		else setForm({
			...PROFILE_DEFAULTS,
			name: user.displayName
		});
	}, [profile, user.displayName]);
	(0, import_react.useEffect)(() => {
		setPinDraft(privacySettings.chatLockPin || "");
	}, [privacySettings.chatLockPin]);
	async function toggleSetting(key) {
		setSaving(true);
		try {
			await onSavePrivacySettings({
				...privacySettings,
				[key]: !privacySettings[key]
			});
		} finally {
			setSaving(false);
		}
	}
	async function enableShowAllProfileFields() {
		setSaving(true);
		try {
			await onSavePrivacySettings({
				...privacySettings,
				showPhoneOnProfile: true,
				showEmailOnProfile: true,
				showBioOnProfile: true,
				showBirthdayOnProfile: true,
				showOccupationOnProfile: true,
				showCityOnProfile: true,
				showFavoritesOnProfile: true,
				showPartnerOnProfile: true,
				showContactsCount: true
			});
		} finally {
			setSaving(false);
		}
	}
	async function handleSavePin() {
		const clean = pinDraft.replace(/\D/g, "").slice(0, 4);
		if (clean && clean.length !== 4) {
			setPinNotice("Enter a 4-digit PIN or leave blank to disable.");
			return;
		}
		setSaving(true);
		setPinNotice("");
		try {
			await onSavePrivacySettings({
				...privacySettings,
				chatLockPin: clean
			});
			setPinNotice(clean ? "4-digit Chat Lock PIN saved." : "Chat Lock PIN removed.");
		} finally {
			setSaving(false);
		}
	}
	async function handlePhotoUpload(event, target) {
		const file = event.target.files?.[0];
		if (!file) return;
		setProfileError("");
		setProfileNotice("");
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
			setProfileNotice(target === "avatar" ? "Profile photo updated." : "Background cover updated.");
		} catch (cause) {
			setForm(previousForm);
			setProfileError(cause instanceof Error ? cause.message : "Could not upload image.");
		} finally {
			setUploadingPhoto(null);
			event.target.value = "";
		}
	}
	async function handleProfileSubmit(event) {
		event.preventDefault();
		setProfileError("");
		setProfileNotice("");
		const err = validateProfile(form);
		if (err) {
			setProfileError(err);
			return;
		}
		setSavingProfile(true);
		try {
			await onSaveProfile(form);
			setProfileNotice("Profile saved and updated live.");
		} catch (cause) {
			setProfileError(cause instanceof Error ? cause.message : "Could not save profile.");
		} finally {
			setSavingProfile(false);
		}
	}
	async function handleLinkEmailSubmit(event) {
		event.preventDefault();
		setLinkError("");
		setLinkNotice("");
		if (!linkEmail.trim()) {
			setLinkError("Enter your email address.");
			return;
		}
		if (linkPassword.length < 6) {
			setLinkError("Use a password with at least 6 characters.");
			return;
		}
		setLinkingEmail(true);
		try {
			await onLinkEmailPassword(linkEmail.trim(), linkPassword);
			setLinkEmail("");
			setLinkPassword("");
			setLinkNotice("Email & password added to your account.");
		} catch (cause) {
			setLinkError(cause instanceof Error ? cause.message : "Could not link email & password.");
		} finally {
			setLinkingEmail(false);
		}
	}
	async function handleDeleteSubmit(event) {
		event.preventDefault();
		setDeleteError("");
		if (!deleteAck) {
			setDeleteError("Confirm that you understand permanent account deletion.");
			return;
		}
		if (hasPasswordProvider && !deletePassword) {
			setDeleteError("Enter your current password to confirm deletion.");
			return;
		}
		setDeleting(true);
		try {
			await onDeleteAccount(deletePassword);
		} catch (cause) {
			setDeleteError(cause instanceof Error ? cause.message : "Could not delete your account.");
			setDeleting(false);
		}
	}
	if (panel === "edit_profile") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 sm:px-6 pt-3.5 pb-6 space-y-4",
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
				className: "flex items-center gap-3.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setPanel("root"),
					"aria-label": "Back to settings",
					className: "h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
						className: "h-5 w-5",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-[22px] font-extrabold tracking-tight text-[#101828]",
					children: "Edit Profile"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-[#6A7282]",
					children: "Update your details, photos & bio"
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleProfileSubmit,
				className: "jaanify-card rounded-[26px] p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3.5 rounded-2xl bg-[#FFF8FB] border border-pink-100/80 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserAvatar, {
							name: form.name || user.displayName,
							photoUrl: form.photo,
							size: "lg"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: uploadingPhoto !== null,
									onClick: () => avatarInputRef.current?.click(),
									className: "min-h-[40px] px-3.5 rounded-xl border border-[#F0C8DF] bg-[#FFF5FA] hover:bg-[#FCE7F3] text-xs font-bold text-[#C4005C] inline-flex items-center gap-1.5 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
										className: "h-3.5 w-3.5",
										"aria-hidden": "true"
									}), uploadingPhoto === "avatar" ? "Uploading…" : "Change Profile Photo"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: uploadingPhoto !== null,
									onClick: () => coverInputRef.current?.click(),
									className: "min-h-[40px] px-3.5 rounded-xl border border-[#F0C8DF] bg-[#FFF5FA] hover:bg-[#FCE7F3] text-xs font-bold text-[#C4005C] inline-flex items-center gap-1.5 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {
										className: "h-3.5 w-3.5",
										"aria-hidden": "true"
									}), uploadingPhoto === "cover" ? "Uploading…" : "Change Cover Photo"]
								})]
							}), form.coverPhoto && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-10 w-full max-w-[200px] rounded-lg overflow-hidden border border-pink-100",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: form.coverPhoto,
									alt: "Current profile cover",
									className: "h-full w-full object-cover"
								})
							})]
						})]
					}),
					profileError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2 text-xs font-semibold text-[#9F1239]",
						children: profileError
					}),
					profileNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-3.5 py-2 text-xs font-semibold text-[#166534]",
						children: profileNotice
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-start gap-3 rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-3.5 cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: form.shared,
							onChange: (e) => setForm((prev) => ({
								...prev,
								shared: e.target.checked
							})),
							className: "mt-1 h-4 w-4 accent-[#E00078] shrink-0"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm font-bold text-[#1D1520]",
							children: "Share profile with connected partner"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-[#6B6270] mt-0.5",
							children: "Allow your paired partner to view your details inside Couple Space."
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "set-prof-name",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Full name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "set-prof-name",
								type: "text",
								maxLength: 100,
								value: form.name,
								onChange: (e) => setForm((p) => ({
									...p,
									name: e.target.value
								})),
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "set-prof-user",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Username (@handle)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "set-prof-user",
								type: "text",
								maxLength: 30,
								value: form.username || "",
								onChange: (e) => setForm((p) => ({
									...p,
									username: e.target.value
								})),
								placeholder: "your_username",
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "set-prof-phone",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Phone number"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "set-prof-phone",
								type: "tel",
								maxLength: 32,
								value: form.phone || "",
								onChange: (e) => setForm((p) => ({
									...p,
									phone: e.target.value
								})),
								placeholder: "+92 300 1234567",
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "set-prof-email",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Contact email"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "set-prof-email",
								type: "email",
								maxLength: 160,
								value: form.email || "",
								onChange: (e) => setForm((p) => ({
									...p,
									email: e.target.value
								})),
								placeholder: "you@example.com",
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "set-prof-city",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "City / Location"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "set-prof-city",
								type: "text",
								maxLength: 120,
								value: form.city || "",
								onChange: (e) => setForm((p) => ({
									...p,
									city: e.target.value
								})),
								placeholder: "Lahore, Pakistan",
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "set-prof-occ",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Occupation / Work"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "set-prof-occ",
								type: "text",
								maxLength: 120,
								value: form.occupation,
								onChange: (e) => setForm((p) => ({
									...p,
									occupation: e.target.value
								})),
								placeholder: "Product Designer",
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "set-prof-bday",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Birthday"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "set-prof-bday",
								type: "date",
								value: form.birthday,
								onChange: (e) => setForm((p) => ({
									...p,
									birthday: e.target.value
								})),
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520] tabular-nums"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "set-prof-web",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Website"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "set-prof-web",
								type: "url",
								maxLength: 200,
								value: form.website || "",
								onChange: (e) => setForm((p) => ({
									...p,
									website: e.target.value
								})),
								placeholder: "https://yourwebsite.com",
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "set-prof-food",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Favourite food"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "set-prof-food",
								type: "text",
								maxLength: 240,
								value: form.food,
								onChange: (e) => setForm((p) => ({
									...p,
									food: e.target.value
								})),
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "set-prof-music",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Favourite music"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "set-prof-music",
								type: "text",
								maxLength: 240,
								value: form.music,
								onChange: (e) => setForm((p) => ({
									...p,
									music: e.target.value
								})),
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "set-prof-places",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Favourite places"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "set-prof-places",
								type: "text",
								maxLength: 400,
								value: form.places,
								onChange: (e) => setForm((p) => ({
									...p,
									places: e.target.value
								})),
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "set-prof-hobbies",
								className: "block text-xs font-semibold text-[#1D1520] mb-1",
								children: "Hobbies"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "set-prof-hobbies",
								type: "text",
								maxLength: 400,
								value: form.hobbies,
								onChange: (e) => setForm((p) => ({
									...p,
									hobbies: e.target.value
								})),
								className: "w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sm:col-span-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									htmlFor: "set-prof-bio",
									className: "block text-xs font-semibold text-[#1D1520] mb-1",
									children: "Bio tagline"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									id: "set-prof-bio",
									rows: 2,
									maxLength: 800,
									value: form.bio,
									onChange: (e) => setForm((p) => ({
										...p,
										bio: e.target.value
									})),
									placeholder: "Write a short bio about yourself...",
									className: "w-full rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
								})]
							})
						]
					}),
					profileError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-xs font-semibold text-[#9F1239]",
						children: profileError
					}),
					profileNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "text-xs font-semibold text-[#166534]",
						children: profileNotice
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: savingProfile,
						className: "min-h-[46px] px-6 py-2.5 rounded-full jaanify-pink-btn text-white text-sm font-bold disabled:opacity-50 cursor-pointer",
						children: savingProfile ? "Saving…" : "Save Profile"
					})
				]
			}),
			!hasPasswordProvider && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleLinkEmailSubmit,
				className: "jaanify-card rounded-[26px] p-5 space-y-3.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-extrabold text-[#1D1520]",
						children: "Add Email & Password (Optional)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#6B6270] mt-0.5",
						children: "Add a backup email and password sign-in method to your phone account."
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "email",
							value: linkEmail,
							onChange: (e) => setLinkEmail(e.target.value),
							placeholder: "you@example.com",
							className: "w-full min-h-[42px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 text-sm text-[#1D1520]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							value: linkPassword,
							onChange: (e) => setLinkPassword(e.target.value),
							placeholder: "Password (min 6 chars)",
							className: "w-full min-h-[42px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 text-sm text-[#1D1520]"
						})]
					}),
					linkError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-xs font-semibold text-[#9F1239]",
						children: linkError
					}),
					linkNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "text-xs font-semibold text-[#166534]",
						children: linkNotice
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: linkingEmail,
						className: "min-h-[42px] px-5 rounded-full border border-[#F0C8DF] bg-[#FFF5FA] text-xs font-bold text-[#C40066] cursor-pointer",
						children: linkingEmail ? "Linking…" : "Link Email & Password"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-[24px] bg-white border border-[#FECDD3] p-5 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm font-extrabold text-[#881337]",
					children: "Delete Account"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-[#6B6270] mt-0.5",
					children: ["Permanently deletes your login, profile, and private records.", activeCoupleId ? " Active Partner Space will also be disconnected." : ""]
				})] }), !showDeleteConfirm ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setShowDeleteConfirm(true),
					className: "min-h-[40px] px-4 rounded-full border border-[#FECDD3] bg-[#FFF0F3] text-xs font-bold text-[#9F1239] inline-flex items-center gap-1.5 cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
						className: "h-3.5 w-3.5",
						"aria-hidden": "true"
					}), "Delete my account"]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleDeleteSubmit,
					className: "space-y-3 pt-2 border-t border-[#FFE4E6]",
					children: [
						hasPasswordProvider && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							value: deletePassword,
							onChange: (e) => setDeletePassword(e.target.value),
							placeholder: "Re-enter your current password",
							className: "w-full min-h-[42px] rounded-xl border border-[#FECDD3] bg-[#FFFAFC] px-3.5 text-sm text-[#1D1520]"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "inline-flex items-start gap-2 text-xs text-[#881337] cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: deleteAck,
								onChange: (e) => setDeleteAck(e.target.checked),
								className: "mt-0.5 h-4 w-4 accent-[#BE123C]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "I understand this permanently deletes my account." })]
						}),
						deleteError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "text-xs font-semibold text-[#9F1239]",
							children: deleteError
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: deleting,
								className: "min-h-[40px] px-4 rounded-full bg-[#BE123C] text-white text-xs font-bold cursor-pointer",
								children: deleting ? "Deleting…" : "Confirm Delete"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setShowDeleteConfirm(false),
								className: "min-h-[40px] px-4 rounded-full border border-pink-200 bg-white text-xs font-bold text-[#101828] cursor-pointer",
								children: "Cancel"
							})]
						})
					]
				})]
			})
		]
	});
	if (panel === "visibility") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 sm:px-6 pt-3.5 pb-6 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setPanel("root"),
					"aria-label": "Back to settings",
					className: "h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
						className: "h-5 w-5",
						"aria-hidden": "true"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-[20px] sm:text-[22px] font-extrabold tracking-tight text-[#101828]",
					children: "Profile Visibility"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-[#6A7282]",
					children: "Enable or hide details shown on your profile"
				})] })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: saving,
				onClick: () => void enableShowAllProfileFields(),
				className: "min-h-[36px] px-3.5 rounded-full jaanify-pink-btn text-white text-xs font-bold shrink-0 cursor-pointer",
				children: "Show All"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "rounded-[24px] bg-white border border-pink-100/70 shadow-[0_6px_24px_-4px_rgba(227,0,118,0.07)] divide-y divide-pink-100/70 overflow-hidden",
			children: [
				{
					key: "showPhoneOnProfile",
					label: "Show Phone Number",
					desc: "Display your phone number on your profile card"
				},
				{
					key: "showEmailOnProfile",
					label: "Show Email Address",
					desc: "Display your email address under About & Details"
				},
				{
					key: "showBioOnProfile",
					label: "Show Bio Tagline",
					desc: "Display your bio badge below your name"
				},
				{
					key: "showCityOnProfile",
					label: "Show City / Location",
					desc: "Display your city on your profile"
				},
				{
					key: "showOccupationOnProfile",
					label: "Show Occupation / Work",
					desc: "Display your work or profession"
				},
				{
					key: "showBirthdayOnProfile",
					label: "Show Birthday",
					desc: "Display your birthday on your profile"
				},
				{
					key: "showFavoritesOnProfile",
					label: "Show Favorites & Hobbies",
					desc: "Display your food, music, places & hobbies chips"
				},
				{
					key: "showPartnerOnProfile",
					label: "Show My Partner Card",
					desc: "Display your connected Partner card on your profile"
				},
				{
					key: "showContactsCount",
					label: "Show Contacts Count",
					desc: "Display your contact count in the profile stats row"
				}
			].map((item) => {
				const checked = Boolean(privacySettings[item.key]);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-3.5 flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[14px] font-bold text-[#101828]",
							children: item.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[12px] text-[#6A7282] mt-0.5",
							children: item.desc
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						role: "switch",
						"aria-checked": checked,
						"aria-label": item.label,
						disabled: saving,
						onClick: () => void toggleSetting(item.key),
						className: `relative h-7 w-12 rounded-full transition-colors shrink-0 cursor-pointer ${checked ? "bg-[#E30076]" : "bg-gray-200"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${checked ? "translate-x-6" : "translate-x-1"}` })
					})]
				}, item.key);
			})
		})]
	});
	if (panel === "privacy") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 sm:px-6 pt-3.5 pb-6 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex items-center gap-3.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setPanel("root"),
				"aria-label": "Back to settings",
				className: "h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
					className: "h-5 w-5",
					"aria-hidden": "true"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-[22px] font-extrabold tracking-tight text-[#101828]",
				children: "Privacy & Security"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-[24px] bg-white border border-pink-100/70 shadow-[0_6px_24px_-4px_rgba(227,0,118,0.07)] divide-y divide-pink-100/70 overflow-hidden",
			children: [
				[
					{
						key: "onlineStatus",
						label: "Show Online Status",
						desc: "Let contacts see when you are online"
					},
					{
						key: "lastSeen",
						label: "Show Last Seen",
						desc: "Display your last active timestamp in chats"
					},
					{
						key: "readReceipts",
						label: "Read Receipts",
						desc: "Show blue double ticks when messages are seen"
					},
					{
						key: "hidePhoneNumber",
						label: "Hide Phone from Strangers",
						desc: "Keep your phone number hidden from non-partner contacts"
					}
				].map((item) => {
					const checked = Boolean(privacySettings[item.key]);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-4 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[14px] font-bold text-[#101828]",
								children: item.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[12px] text-[#6A7282] mt-0.5",
								children: item.desc
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "switch",
							"aria-checked": checked,
							"aria-label": item.label,
							disabled: saving,
							onClick: () => void toggleSetting(item.key),
							className: `relative h-7 w-12 rounded-full transition-colors shrink-0 cursor-pointer ${checked ? "bg-[#E30076]" : "bg-gray-200"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${checked ? "translate-x-6" : "translate-x-1"}` })
						})]
					}, item.key);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-4 space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
								className: "h-4 w-4 text-[#E30076]",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[14px] font-bold text-[#101828]",
								children: "Hidden Chats Secret PIN"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[12px] text-[#6A7282]",
							children: "Set an optional 4-digit PIN required to open your Hidden / Locked chats and groups."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "password",
								inputMode: "numeric",
								maxLength: 4,
								"aria-label": "4-digit Chat Lock PIN",
								value: pinDraft,
								onChange: (e) => setPinDraft(e.target.value.replace(/\D/g, "").slice(0, 4)),
								placeholder: "4-digit PIN (optional)",
								className: "flex-1 min-h-[40px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3 text-sm font-bold tracking-widest text-[#101828]"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: saving,
								onClick: () => void handleSavePin(),
								className: "min-h-[40px] px-4 rounded-xl jaanify-pink-btn text-white text-xs font-bold cursor-pointer",
								children: "Save PIN"
							})]
						}),
						pinNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "text-xs font-semibold text-[#166534]",
							children: pinNotice
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenVerification,
					className: "w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#FFF9FC] cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[14px] font-bold text-[#101828]",
						children: "Identity / KYC Verification"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[12px] text-[#6A7282] mt-0.5",
						children: "Verify your ID document and selfie for a trusted badge"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
						className: "h-4 w-4 text-[#E30076] shrink-0",
						"aria-hidden": "true"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenPrivacyPolicy,
					className: "w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#FFF9FC] cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[14px] font-bold text-[#101828]",
						children: "Read Privacy Policy"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[12px] text-[#6A7282] mt-0.5",
						children: "How Jaanify protects your chats, calls, and partner space"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
						className: "h-4 w-4 text-[#E30076] shrink-0",
						"aria-hidden": "true"
					})]
				})
			]
		})]
	});
	if (panel === "notifications") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 sm:px-6 pt-3.5 pb-6 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex items-center gap-3.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setPanel("root"),
				"aria-label": "Back to settings",
				className: "h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
					className: "h-5 w-5",
					"aria-hidden": "true"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-[22px] font-extrabold tracking-tight text-[#101828]",
				children: "Notification Settings"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-[24px] bg-white border border-pink-100/70 shadow-[0_6px_24px_-4px_rgba(227,0,118,0.07)] divide-y divide-pink-100/70 overflow-hidden",
			children: [
				[
					{
						key: "chatAlerts",
						label: "Message Notifications",
						desc: "Alerts for new direct, group, and partner messages"
					},
					{
						key: "callAlerts",
						label: "Incoming Call Alerts",
						desc: "Ring notifications for audio and video calls"
					},
					{
						key: "partnerAlerts",
						label: "Partner Hub Activity",
						desc: "Updates for dates, memories, notes, and separation requests"
					}
				].map((item) => {
					const checked = Boolean(privacySettings[item.key]);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-4 flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[14px] font-bold text-[#101828]",
								children: item.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[12px] text-[#6A7282] mt-0.5",
								children: item.desc
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							role: "switch",
							"aria-checked": checked,
							"aria-label": item.label,
							disabled: saving,
							onClick: () => void toggleSetting(item.key),
							className: `relative h-7 w-12 rounded-full transition-colors shrink-0 cursor-pointer ${checked ? "bg-[#E30076]" : "bg-gray-200"}`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${checked ? "translate-x-6" : "translate-x-1"}` })
						})]
					}, item.key);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-4 py-4 space-y-3 bg-[#FFF9FC]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[14px] font-bold text-[#101828]",
								children: "Device & Browser Popups"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[12px] text-[#6A7282] mt-0.5 leading-relaxed",
								children: notifPermission === "granted" ? "Call and message popups are enabled for this device." : notifPermission === "denied" ? "Blocked in browser settings. Allow notifications for Jaanify in your browser or phone settings." : notifPermission === "unsupported" ? "In-app call and message popups stay active while Jaanify is open." : "Allow notifications so incoming calls and messages pop up even when Jaanify is in the background."
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap shrink-0 ${notifPermission === "granted" ? "bg-[#ECFDF5] text-[#059669]" : notifPermission === "denied" ? "bg-[#FEF2F2] text-[#DC2626]" : "bg-[#FFEAF4] text-[#C4005C]"}`,
							children: notifPermission === "granted" ? "Enabled" : notifPermission === "denied" ? "Blocked" : notifPermission === "unsupported" ? "In-app" : "Off"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [notifPermission === "default" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: async () => {
								const nextPerm = await requestBrowserNotificationPermission();
								setNotifPermission(nextPerm);
							},
							className: "min-h-[40px] px-4 rounded-xl jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, {
								className: "h-3.5 w-3.5",
								"aria-hidden": "true"
							}), "Enable Call & Message Popups"]
						}), onTestNotification && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onTestNotification,
							className: "min-h-[40px] px-4 rounded-xl border border-pink-200 bg-white hover:bg-[#FFF0F7] text-[#C4005C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer",
							children: "Send Test Popup"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onOpenReminders,
					className: "w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#FFF9FC] cursor-pointer",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[14px] font-bold text-[#101828]",
						children: "Private Reminders"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[12px] text-[#6A7282] mt-0.5",
						children: "View and manage your scheduled personal reminders"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
						className: "h-4 w-4 text-[#E30076] shrink-0",
						"aria-hidden": "true"
					})]
				})
			]
		})]
	});
	if (panel === "delete_account") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 sm:px-6 pt-3.5 pb-6 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex items-center gap-3.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => setPanel("root"),
				"aria-label": "Back to settings",
				className: "h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
					className: "h-5 w-5",
					"aria-hidden": "true"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-[22px] font-extrabold tracking-tight text-[#101828]",
				children: "Delete Account"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-[#6A7282]",
				children: "Permanently remove your Jaanify account & data"
			})] })]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-[24px] bg-white border border-[#FECDD3] p-5 space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-extrabold text-[#881337]",
						children: "Permanent Account & Data Deletion"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-[#6B6270] leading-relaxed",
						children: ["This permanently removes your sign-in credentials, profile, photos, private reminders, and Couple Space link.", activeCoupleId ? " Your active Partner Space will be disconnected immediately." : ""]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-[#6B6270] leading-relaxed",
						children: "If you have an active Google Play subscription, remember to cancel renewal in Google Play → Payments & subscriptions."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleDeleteSubmit,
				className: "space-y-3 pt-2 border-t border-[#FFE4E6]",
				children: [
					hasPasswordProvider && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "password",
						value: deletePassword,
						onChange: (e) => setDeletePassword(e.target.value),
						placeholder: "Re-enter your current password",
						className: "w-full min-h-[42px] rounded-xl border border-[#FECDD3] bg-[#FFFAFC] px-3.5 text-sm text-[#1D1520]"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "inline-flex items-start gap-2 text-xs text-[#881337] cursor-pointer",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: deleteAck,
							onChange: (e) => setDeleteAck(e.target.checked),
							className: "mt-0.5 h-4 w-4 accent-[#BE123C]"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "I understand this permanently deletes my Jaanify account and data." })]
					}),
					deleteError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-xs font-semibold text-[#9F1239]",
						children: deleteError
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: deleting,
							className: "min-h-[42px] px-5 rounded-full bg-[#BE123C] text-white text-xs font-bold cursor-pointer",
							children: deleting ? "Deleting…" : "Confirm Permanent Delete"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setPanel("root"),
							className: "min-h-[42px] px-4 rounded-full border border-pink-200 bg-white text-xs font-bold text-[#101828] cursor-pointer",
							children: "Cancel"
						})]
					})
				]
			})]
		})]
	});
	const rows = [
		{
			id: "edit_profile",
			title: "Edit Profile",
			description: "Update name, @username, bio, phone, email, city, photos & account",
			icon: Pencil,
			badge: null,
			onClick: () => setPanel("edit_profile")
		},
		{
			id: "visibility",
			title: "Profile Visibility (Show All Info)",
			description: "Enable or hide phone, email, city, birthday, favorites & stats on Profile",
			icon: Eye,
			badge: null,
			onClick: () => setPanel("visibility")
		},
		{
			id: "premium",
			title: "Jaanify Premium Plan",
			description: hasPremium ? "Partner features unlocked · Manage" : "Upgrade to unlock couple space",
			icon: Crown,
			badge: hasPremium ? "Active" : "Upgrade",
			onClick: onOpenPremium
		},
		...onOpenPaymentPolicy ? [{
			id: "payment_policy",
			title: "Payment & Billing Policy",
			description: "Google Play Billing, renewals & refunds",
			icon: FileText,
			badge: "Play Store",
			onClick: onOpenPaymentPolicy
		}] : [],
		...onOpenTermsOfService ? [{
			id: "terms_of_service",
			title: "Terms of Service",
			description: "Rules, 18+ eligibility, Partner consent & legal terms (v1.0)",
			icon: FileText,
			badge: "v1.0",
			onClick: onOpenTermsOfService
		}] : [],
		...onOpenFullPrivacyPolicy ? [{
			id: "privacy_policy_full",
			title: "Privacy Policy & Data Safety",
			description: "Data collection, retention periods, KYC & downloadable PDF",
			icon: ShieldCheck,
			badge: "v1.0",
			onClick: onOpenFullPrivacyPolicy
		}] : [],
		{
			id: "starred",
			title: "Starred Messages",
			description: "Quickly view all messages you bookmarked across chats & groups",
			icon: Star,
			badge: null,
			onClick: onOpenStarredMessages
		},
		...isAdmin && onOpenAdminVerification ? [{
			id: "admin_kyc",
			title: "Admin Verification Console",
			description: "Review pending KYC documents, selfies & email/phone trust checks",
			icon: ShieldCheck,
			badge: pendingKycCount > 0 ? `${pendingKycCount} pending` : "Admin",
			onClick: onOpenAdminVerification
		}] : adminNeedsEmailVerification ? [{
			id: "admin_verify_email",
			title: "Verify Admin Email to Unlock Console",
			description: "Confirm your admin email in Verification Hub to review user KYC",
			icon: ShieldCheck,
			badge: "Action",
			onClick: onOpenVerification
		}] : [],
		{
			id: "privacy",
			title: "Privacy & Security",
			description: "Online status, last seen, read receipts, Hidden Chat PIN & KYC",
			icon: ShieldCheck,
			badge: null,
			onClick: () => setPanel("privacy")
		},
		{
			id: "notifications",
			title: "Notification Settings",
			description: "Choose which chat, group, call, and reminder alerts you receive",
			icon: Bell,
			badge: null,
			onClick: () => setPanel("notifications")
		},
		{
			id: "preferences",
			title: "App & Partner Preferences",
			description: "Manage your Likes, Dislikes, and shared Couple Space preferences",
			icon: SlidersHorizontal,
			badge: null,
			onClick: onOpenPreferences
		},
		{
			id: "help",
			title: "Help Center",
			description: "Answers, support requests, and policies",
			icon: CircleQuestionMark,
			badge: null,
			onClick: onOpenHelpCenter
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "px-4 sm:px-6 pt-3.5 pb-6 space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex items-center gap-3.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: onBack,
				"aria-label": "Back",
				className: "h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 transition-colors cursor-pointer",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
					className: "h-5 w-5",
					"aria-hidden": "true"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-[22px] font-extrabold tracking-tight text-[#101828]",
				children: "Settings"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "rounded-[24px] bg-white border border-pink-100/70 shadow-[0_6px_24px_-4px_rgba(227,0,118,0.07)] divide-y divide-pink-100/70 overflow-hidden",
			children: [
				rows.map((row) => {
					const Icon = row.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: row.onClick,
						className: "w-full px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[#FFF9FC] transition-colors cursor-pointer",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "h-11 w-11 rounded-xl bg-[#FFF0F7] text-[#E30076] flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "h-5 w-5",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-[14px] font-bold text-[#101828] leading-snug",
										children: row.title
									}), row.badge && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `whitespace-nowrap shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${row.badge === "Active" ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FFEAF4] text-[#C4005C]"}`,
										children: row.badge
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[12px] text-[#6A7282] mt-0.5 leading-snug",
									children: row.description
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
								className: "h-4 w-4 text-[#E30076] shrink-0",
								"aria-hidden": "true"
							})
						]
					}, row.id);
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PWAInstallButton, { variant: "row" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => setPanel("delete_account"),
					className: "w-full px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[#FFF1F5] transition-colors cursor-pointer",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "h-11 w-11 rounded-xl bg-[#FFF1F5] text-[#9F1239] flex items-center justify-center shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-[14px] font-bold text-[#9F1239] leading-snug",
								children: "Delete Account"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[12px] text-[#6A7282] mt-0.5 leading-snug",
								children: "Permanently delete your account & personal records"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
							className: "h-4 w-4 text-[#9F1239] shrink-0",
							"aria-hidden": "true"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => void onLogout(),
					className: "w-full px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[#FFF1F5] transition-colors cursor-pointer",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "h-11 w-11 rounded-xl bg-[#FFF1F5] text-[#BE123C] flex items-center justify-center shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
								className: "h-5 w-5",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-[14px] font-bold text-[#BE123C] leading-snug",
								children: "Log Out"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[12px] text-[#6A7282] mt-0.5 leading-snug",
								children: "Sign out of Jaanify on this device"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
							className: "h-4 w-4 text-[#BE123C] shrink-0",
							"aria-hidden": "true"
						})
					]
				})
			]
		})]
	});
}
export { SettingsView };
