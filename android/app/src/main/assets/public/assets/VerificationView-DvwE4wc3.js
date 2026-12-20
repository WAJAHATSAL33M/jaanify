import { G as Lock, O as RefreshCw, U as Mail, dt as CircleAlert, gt as Check, j as Phone, jt as require_react, mt as ChevronLeft, st as Clock, u as Upload, ut as CircleCheck, vt as Camera, x as ShieldCheck } from "./icons-lSAGSWWR.js";
import { C as normalizePhoneNumber, D as validateEmailAddress, O as validateOtpCode, k as validatePhoneNumber, o as compressImageFileToDataUrl, p as COUNTRY_DIAL_CODES } from "./index-zITB2iHV.js";
import { t as require_jsx_runtime } from "./react-DeHfJAZv.js";
// src/components/VerificationView.tsx
var import_react = require_react();
var import_jsx_runtime = require_jsx_runtime();
var LINK_RECAPTCHA_ID = "jaanify-link-phone-recaptcha";
var EMPTY_OTP = [
	"",
	"",
	"",
	"",
	"",
	""
];
function VerificationView({ user, verification, onGetCustomVerificationConfig, onSendEmailVerification, onSendEmailOtp, onConfirmEmailOtp, onSendCustomPhoneOtp, onConfirmCustomPhoneOtp, onRefreshAuthUser, onLinkEmailPassword, onLinkGoogle, onStartLinkPhone, onConfirmLinkPhone, onSubmitVerification, onBack }) {
	const [customConfig, setCustomConfig] = (0, import_react.useState)(null);
	const [showCustomEmailOtp, setShowCustomEmailOtp] = (0, import_react.useState)(false);
	const [customEmailInput, setCustomEmailInput] = (0, import_react.useState)("");
	const [showLinkPasswordForm, setShowLinkPasswordForm] = (0, import_react.useState)(false);
	const [linkEmail, setLinkEmail] = (0, import_react.useState)("");
	const [linkPassword, setLinkPassword] = (0, import_react.useState)("");
	const [emailOtpSent, setEmailOtpSent] = (0, import_react.useState)(false);
	const [emailOtpTarget, setEmailOtpTarget] = (0, import_react.useState)("");
	const [emailOtpDigits, setEmailOtpDigits] = (0, import_react.useState)([...EMPTY_OTP]);
	const [emailResendSeconds, setEmailResendSeconds] = (0, import_react.useState)(0);
	const [emailBusy, setEmailBusy] = (0, import_react.useState)(false);
	const [emailNotice, setEmailNotice] = (0, import_react.useState)("");
	const [emailError, setEmailError] = (0, import_react.useState)("");
	const emailOtpRefs = (0, import_react.useRef)([]);
	const [phoneMethod, setPhoneMethod] = (0, import_react.useState)("custom");
	const [selectedIso, setSelectedIso] = (0, import_react.useState)("PK");
	const [localPhone, setLocalPhone] = (0, import_react.useState)("");
	const [customPhoneSentTo, setCustomPhoneSentTo] = (0, import_react.useState)("");
	const [customPhoneDigits, setCustomPhoneDigits] = (0, import_react.useState)([...EMPTY_OTP]);
	const [phoneResendSeconds, setPhoneResendSeconds] = (0, import_react.useState)(0);
	const [phoneVerificationId, setPhoneVerificationId] = (0, import_react.useState)("");
	const [phoneOtp, setPhoneOtp] = (0, import_react.useState)("");
	const [phoneBusy, setPhoneBusy] = (0, import_react.useState)(false);
	const [phoneNotice, setPhoneNotice] = (0, import_react.useState)("");
	const [phoneError, setPhoneError] = (0, import_react.useState)("");
	const phoneOtpRefs = (0, import_react.useRef)([]);
	const [step, setStep] = (0, import_react.useState)(1);
	const [resubmitMode, setResubmitMode] = (0, import_react.useState)(false);
	const [idDocType, setIdDocType] = (0, import_react.useState)(verification?.idDocType || "CNIC / National ID");
	const [idDocPreview, setIdDocPreview] = (0, import_react.useState)(verification?.idDocPreview || "");
	const [selfiePreview, setSelfiePreview] = (0, import_react.useState)(verification?.selfiePreview || "");
	const [kycBusy, setKycBusy] = (0, import_react.useState)(false);
	const [kycError, setKycError] = (0, import_react.useState)("");
	const idInputRef = (0, import_react.useRef)(null);
	const selfieInputRef = (0, import_react.useRef)(null);
	const dialCode = (COUNTRY_DIAL_CODES.find((c) => c.iso === selectedIso) ?? COUNTRY_DIAL_CODES[0]).dial;
	const isEmailVerified = Boolean(user.email && user.emailVerified);
	const isPhoneVerified = Boolean(user.phoneNumber);
	const kycStatus = verification?.status ?? "unverified";
	const showWizard = resubmitMode || kycStatus === "unverified";
	(0, import_react.useEffect)(() => {
		if (!onGetCustomVerificationConfig) return;
		let cancelled = false;
		onGetCustomVerificationConfig().then((cfg) => {
			if (!cancelled) setCustomConfig(cfg);
		}).catch(() => {});
		return () => {
			cancelled = true;
		};
	}, [onGetCustomVerificationConfig]);
	(0, import_react.useEffect)(() => {
		if (emailResendSeconds <= 0) return;
		const timer = window.setTimeout(() => setEmailResendSeconds((s) => Math.max(0, s - 1)), 1e3);
		return () => window.clearTimeout(timer);
	}, [emailResendSeconds]);
	(0, import_react.useEffect)(() => {
		if (phoneResendSeconds <= 0) return;
		const timer = window.setTimeout(() => setPhoneResendSeconds((s) => Math.max(0, s - 1)), 1e3);
		return () => window.clearTimeout(timer);
	}, [phoneResendSeconds]);
	async function handleSendEmailOtp(explicitEmail) {
		const targetEmail = (user.email || explicitEmail || customEmailInput).trim();
		if (!targetEmail) {
			setEmailError("Enter an email address to verify.");
			return;
		}
		if (!user.email) {
			const emailErr = validateEmailAddress(targetEmail);
			if (emailErr) {
				setEmailError(emailErr);
				return;
			}
		}
		setEmailBusy(true);
		setEmailError("");
		setEmailNotice("");
		try {
			const result = await onSendEmailOtp(user.email ? void 0 : targetEmail);
			if (result.alreadyVerified) {
				setEmailNotice("Email address is already verified.");
				setEmailOtpSent(false);
				return;
			}
			const sentTo = result.email || targetEmail;
			setEmailOtpTarget(sentTo);
			setEmailOtpSent(true);
			setEmailOtpDigits([...EMPTY_OTP]);
			setEmailResendSeconds(result.resendCooldownSec ?? 60);
			setEmailNotice(result.testPreviewCode ? `6-digit code sent to ${sentTo}. (Preview code: ${result.testPreviewCode})` : `6-digit verification code sent to ${sentTo}. Check your inbox or spam folder.`);
			window.setTimeout(() => emailOtpRefs.current[0]?.focus(), 50);
		} catch (cause) {
			setEmailError(cause instanceof Error ? cause.message : "Could not send 6-digit email verification code.");
		} finally {
			setEmailBusy(false);
		}
	}
	function handleEmailOtpChange(index, raw) {
		const clean = raw.replace(/\D/g, "");
		if (!clean) {
			setEmailOtpDigits((prev) => {
				const next = [...prev];
				next[index] = "";
				return next;
			});
			return;
		}
		if (clean.length > 1) {
			const chars = clean.slice(0, 6).split("");
			setEmailOtpDigits((prev) => {
				const next = [...prev];
				chars.forEach((digit, offset) => {
					if (index + offset < 6) next[index + offset] = digit;
				});
				return next;
			});
			emailOtpRefs.current[Math.min(5, index + chars.length)]?.focus();
			return;
		}
		setEmailOtpDigits((prev) => {
			const next = [...prev];
			next[index] = clean;
			return next;
		});
		if (index < 5) emailOtpRefs.current[index + 1]?.focus();
	}
	function handleEmailOtpKeyDown(index, event) {
		if (event.key === "Backspace" && !emailOtpDigits[index] && index > 0) emailOtpRefs.current[index - 1]?.focus();
	}
	function handleEmailOtpPaste(event) {
		const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
		if (!pasted) return;
		event.preventDefault();
		const next = [
			"",
			"",
			"",
			"",
			"",
			""
		];
		pasted.split("").forEach((digit, idx) => {
			next[idx] = digit;
		});
		setEmailOtpDigits(next);
		emailOtpRefs.current[Math.min(5, pasted.length - 1)]?.focus();
	}
	async function handleVerifyEmailOtp(event) {
		event.preventDefault();
		setEmailError("");
		setEmailNotice("");
		const code = emailOtpDigits.join("");
		const otpErr = validateOtpCode(code);
		if (otpErr) {
			setEmailError(otpErr);
			return;
		}
		const targetEmail = (user.email || emailOtpTarget || customEmailInput).trim();
		setEmailBusy(true);
		try {
			const res = await onConfirmEmailOtp(code, user.email ? void 0 : targetEmail);
			setEmailOtpSent(false);
			setEmailOtpDigits([...EMPTY_OTP]);
			if (!user.email) setCustomEmailInput("");
			if (res.firebaseAuthSynced) setEmailNotice("");
			else setEmailNotice("6-digit email code verified! Add FIREBASE_SERVICE_ACCOUNT_JSON in server settings to sync the Verified badge directly into Firebase Auth.");
		} catch (cause) {
			setEmailError(cause instanceof Error ? cause.message : "Incorrect 6-digit email code.");
		} finally {
			setEmailBusy(false);
		}
	}
	async function handleSendEmailLink() {
		setEmailBusy(true);
		setEmailError("");
		setEmailNotice("");
		try {
			await onSendEmailVerification();
			setEmailNotice(`Verification link sent to ${user.email}. Open your inbox, confirm the link, then tap Refresh Status.`);
		} catch (cause) {
			setEmailError(cause instanceof Error ? cause.message : "Could not send verification email.");
		} finally {
			setEmailBusy(false);
		}
	}
	async function handleRefreshEmailStatus() {
		setEmailBusy(true);
		setEmailError("");
		setEmailNotice("");
		try {
			if ((await onRefreshAuthUser())?.emailVerified) setEmailNotice("Email address verified and synced to your profile.");
			else setEmailNotice("Still waiting for email confirmation. Check spam or resend the link.");
		} catch (cause) {
			setEmailError(cause instanceof Error ? cause.message : "Could not refresh account status.");
		} finally {
			setEmailBusy(false);
		}
	}
	async function handleLinkEmailSubmit(event) {
		event.preventDefault();
		setEmailError("");
		setEmailNotice("");
		const emailErr = validateEmailAddress(linkEmail);
		if (emailErr) {
			setEmailError(emailErr);
			return;
		}
		if (linkPassword.length < 6) {
			setEmailError("Password must be at least 6 characters.");
			return;
		}
		setEmailBusy(true);
		try {
			await onLinkEmailPassword(linkEmail.trim(), linkPassword);
			setLinkEmail("");
			setLinkPassword("");
			setEmailNotice("Email linked and verification email sent. Check your inbox and tap Refresh.");
		} catch (cause) {
			setEmailError(cause instanceof Error ? cause.message : "Could not link email & password.");
		} finally {
			setEmailBusy(false);
		}
	}
	async function handleLinkGoogle() {
		setEmailBusy(true);
		setEmailError("");
		setEmailNotice("");
		try {
			await onLinkGoogle();
			setEmailNotice("");
		} catch (cause) {
			setEmailError(cause instanceof Error ? cause.message : "Could not link Google account.");
		} finally {
			setEmailBusy(false);
		}
	}
	function handleCustomPhoneOtpChange(index, raw) {
		const clean = raw.replace(/\D/g, "");
		if (!clean) {
			setCustomPhoneDigits((prev) => {
				const next = [...prev];
				next[index] = "";
				return next;
			});
			return;
		}
		if (clean.length > 1) {
			const chars = clean.slice(0, 6).split("");
			setCustomPhoneDigits((prev) => {
				const next = [...prev];
				chars.forEach((digit, offset) => {
					if (index + offset < 6) next[index + offset] = digit;
				});
				return next;
			});
			phoneOtpRefs.current[Math.min(5, index + chars.length)]?.focus();
			return;
		}
		setCustomPhoneDigits((prev) => {
			const next = [...prev];
			next[index] = clean;
			return next;
		});
		if (index < 5) phoneOtpRefs.current[index + 1]?.focus();
	}
	function handleCustomPhoneOtpKeyDown(index, event) {
		if (event.key === "Backspace" && !customPhoneDigits[index] && index > 0) phoneOtpRefs.current[index - 1]?.focus();
	}
	function handleCustomPhoneOtpPaste(event) {
		const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
		if (!pasted) return;
		event.preventDefault();
		const next = [...EMPTY_OTP];
		pasted.split("").forEach((digit, idx) => {
			next[idx] = digit;
		});
		setCustomPhoneDigits(next);
		phoneOtpRefs.current[Math.min(5, pasted.length - 1)]?.focus();
	}
	async function handleSendCustomPhoneCode(explicitPhone) {
		setPhoneError("");
		setPhoneNotice("");
		const fullPhone = explicitPhone || normalizePhoneNumber(dialCode, localPhone);
		const err = validatePhoneNumber(fullPhone);
		if (err) {
			setPhoneError(err);
			return;
		}
		setPhoneBusy(true);
		try {
			const result = await onSendCustomPhoneOtp(fullPhone);
			const sentTo = result.phone || fullPhone;
			setCustomPhoneSentTo(sentTo);
			setCustomPhoneDigits([...EMPTY_OTP]);
			setPhoneResendSeconds(result.resendCooldownSec ?? 60);
			setPhoneNotice(result.testPreviewCode ? `6-digit SMS code sent to ${sentTo}. (Preview code: ${result.testPreviewCode})` : `6-digit SMS code sent to ${sentTo}. Enter the code below.`);
			window.setTimeout(() => phoneOtpRefs.current[0]?.focus(), 50);
		} catch (cause) {
			setPhoneError(cause instanceof Error ? cause.message : "Could not send 6-digit SMS code.");
		} finally {
			setPhoneBusy(false);
		}
	}
	async function handleSendCustomPhoneSubmit(event) {
		event.preventDefault();
		await handleSendCustomPhoneCode();
	}
	async function handleVerifyCustomPhoneCode(event) {
		event.preventDefault();
		setPhoneError("");
		setPhoneNotice("");
		const code = customPhoneDigits.join("");
		const err = validateOtpCode(code);
		if (err) {
			setPhoneError(err);
			return;
		}
		setPhoneBusy(true);
		try {
			const res = await onConfirmCustomPhoneOtp(customPhoneSentTo, code);
			const verifiedNumber = res.phone || customPhoneSentTo;
			setCustomPhoneSentTo("");
			setCustomPhoneDigits([...EMPTY_OTP]);
			setLocalPhone("");
			setPhoneResendSeconds(0);
			if (res.firebaseAuthSynced) setPhoneNotice("");
			else setPhoneNotice(`6-digit SMS code verified for ${verifiedNumber}! Add FIREBASE_SERVICE_ACCOUNT_JSON in server settings to sync it directly into Firebase Auth.`);
		} catch (cause) {
			setPhoneError(cause instanceof Error ? cause.message : "Incorrect 6-digit SMS verification code.");
		} finally {
			setPhoneBusy(false);
		}
	}
	async function handleSendPhoneOtp(event) {
		event.preventDefault();
		setPhoneError("");
		setPhoneNotice("");
		const fullPhone = normalizePhoneNumber(dialCode, localPhone);
		const err = validatePhoneNumber(fullPhone);
		if (err) {
			setPhoneError(err);
			return;
		}
		setPhoneBusy(true);
		try {
			const vid = await onStartLinkPhone(fullPhone, LINK_RECAPTCHA_ID);
			setPhoneVerificationId(vid);
			setPhoneNotice(`6-digit SMS code sent to ${fullPhone}.`);
		} catch (cause) {
			setPhoneError(cause instanceof Error ? cause.message : "Could not send SMS verification code.");
		} finally {
			setPhoneBusy(false);
		}
	}
	async function handleConfirmPhoneOtp(event) {
		event.preventDefault();
		setPhoneError("");
		setPhoneNotice("");
		const err = validateOtpCode(phoneOtp);
		if (err) {
			setPhoneError(err);
			return;
		}
		setPhoneBusy(true);
		try {
			await onConfirmLinkPhone(phoneVerificationId, phoneOtp);
			setPhoneVerificationId("");
			setPhoneOtp("");
			setLocalPhone("");
			setPhoneNotice("Phone number verified via SMS and linked to your profile.");
		} catch (cause) {
			setPhoneError(cause instanceof Error ? cause.message : "Incorrect SMS verification code.");
		} finally {
			setPhoneBusy(false);
		}
	}
	async function handleFileSelect(event, target) {
		const file = event.target.files?.[0];
		if (!file) return;
		setKycError("");
		setKycBusy(true);
		try {
			const dataUrl = await compressImageFileToDataUrl(file, {
				maxWidth: 720,
				maxHeight: 540,
				quality: .78,
				maxChars: 19e4
			});
			if (target === "id") setIdDocPreview(dataUrl);
			else setSelfiePreview(dataUrl);
		} catch (cause) {
			setKycError(cause instanceof Error ? cause.message : "Could not load selected image.");
		} finally {
			setKycBusy(false);
			event.target.value = "";
		}
	}
	async function handleSubmitKyc() {
		if (!idDocPreview || !selfiePreview) {
			setKycError("Please upload both your ID document and selfie first.");
			return;
		}
		setKycBusy(true);
		setKycError("");
		try {
			await onSubmitVerification(idDocType, idDocPreview, selfiePreview);
			setResubmitMode(false);
		} catch (cause) {
			setKycError(cause instanceof Error ? cause.message : "Could not submit KYC verification.");
		} finally {
			setKycBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-[100dvh] jaanify-canvas px-4 sm:px-6 pt-3.5 pb-8 flex flex-col",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-md space-y-4 flex-1 flex flex-col",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "relative flex items-center justify-center py-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: onBack,
						"aria-label": "Back",
						className: "absolute left-0 h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.08)] text-[#374151] hover:text-[#E30076] flex items-center justify-center transition-colors cursor-pointer",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
							className: "h-5 w-5",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center px-12",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
								className: "h-5 w-5 text-[#E30076]",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-[20px] font-black text-[#101828]",
								children: "Trust & Verification"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[12px] text-[#6A7282] mt-0.5",
							children: "Email · Phone SMS · Admin-reviewed KYC"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"data-testid": "email-verification-card",
					className: "jaanify-card rounded-[24px] p-4 sm:p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-9 w-9 rounded-xl bg-[#FFF0F7] text-[#E30076] flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-[14px] font-extrabold text-[#101828]",
										children: "Email Verification"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#6A7282] truncate",
										children: user.email || "No email linked yet"
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${isEmailVerified ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FEF3C7] text-[#92400E]"}`,
								children: isEmailVerified ? "Verified" : user.email ? "Unverified" : "Not Linked"
							})]
						}),
						!user.email ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 pt-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: emailBusy,
									onClick: () => void handleLinkGoogle(),
									"data-testid": "verify-link-google-btn",
									className: "w-full min-h-[46px] rounded-2xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#101828] font-bold text-[13.5px] inline-flex items-center justify-center gap-2.5 shadow-[0_2px_8px_rgba(16,24,40,0.06)] transition-colors disabled:opacity-50 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
										className: "h-4 w-4 shrink-0",
										viewBox: "0 0 24 24",
										"aria-hidden": "true",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fill: "#4285F4",
												d: "M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fill: "#34A853",
												d: "M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fill: "#FBBC05",
												d: "M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fill: "#EA4335",
												d: "M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: emailBusy ? "Connecting Google…" : "Verify & Link with Google" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11.5px] text-[#6A7282] text-center",
									children: "Recommended · Instant verification with Google Authentication"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-center gap-4 pt-1 text-[11.5px]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setShowCustomEmailOtp((prev) => !prev);
												setShowLinkPasswordForm(false);
											},
											className: "font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer",
											children: showCustomEmailOtp ? "Hide 6-digit code" : "Use 6-digit email code"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-gray-300",
											"aria-hidden": "true",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setShowLinkPasswordForm((prev) => !prev);
												setShowCustomEmailOtp(false);
											},
											className: "font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer",
											children: showLinkPasswordForm ? "Hide password setup" : "Link with password"
										})
									]
								}),
								showCustomEmailOtp && (!emailOtpSent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: (e) => {
										e.preventDefault();
										handleSendEmailOtp();
									},
									noValidate: true,
									className: "space-y-2.5 pt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											id: "custom-verify-email",
											type: "email",
											value: customEmailInput,
											onChange: (e) => setCustomEmailInput(e.target.value),
											placeholder: "you@example.com",
											className: "w-full min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											disabled: emailBusy,
											className: "w-full min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer",
											children: emailBusy ? "Sending 6-digit code…" : "Send 6-Digit Email Code"
										}),
										customConfig && !customConfig.emailConfigured && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-[#6A7282] bg-[#FFF8FB] border border-pink-100 rounded-xl px-3 py-2 leading-relaxed",
											children: [
												"Optional setup: add",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold text-[#374151]",
													children: "RESEND_API_KEY"
												}),
												" and",
												" ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-semibold text-[#374151]",
													children: "EMAIL_FROM"
												}),
												" in server secrets to send live 6-digit codes."
											]
										})
									]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handleVerifyEmailOtp,
									noValidate: true,
									className: "space-y-3 pt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
											className: "block text-[11.5px] font-bold text-[#374151] mb-2 text-center",
											children: ["Enter 6-Digit Code for ", emailOtpTarget]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-6 gap-2",
											children: emailOtpDigits.map((digit, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												ref: (el) => {
													emailOtpRefs.current[index] = el;
												},
												type: "text",
												inputMode: "numeric",
												autoComplete: index === 0 ? "one-time-code" : "off",
												maxLength: 6,
												"aria-label": `Email verification code digit ${index + 1}`,
												value: digit,
												onChange: (e) => handleEmailOtpChange(index, e.target.value),
												onKeyDown: (e) => handleEmailOtpKeyDown(index, e),
												onPaste: handleEmailOtpPaste,
												className: "min-h-[46px] w-full rounded-xl jaanify-input text-center font-mono text-lg font-bold"
											}, index))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											disabled: emailBusy,
											className: "w-full min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer",
											children: emailBusy ? "Verifying…" : "Verify 6-Digit Code"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 text-[11.5px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: emailBusy || emailResendSeconds > 0,
												onClick: () => void handleSendEmailOtp(emailOtpTarget),
												className: "font-bold text-[#E30076] hover:underline disabled:text-[#9CA3AF] disabled:no-underline cursor-pointer tabular-nums",
												children: emailResendSeconds > 0 ? `Resend code in ${emailResendSeconds}s` : "Resend 6-digit code"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: emailBusy,
												onClick: () => {
													setEmailOtpSent(false);
													setEmailOtpDigits([...EMPTY_OTP]);
													setEmailError("");
												},
												className: "font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer",
												children: "Change email"
											})]
										})
									]
								})),
								showLinkPasswordForm && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handleLinkEmailSubmit,
									className: "space-y-2.5 pt-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "email",
											value: linkEmail,
											onChange: (e) => setLinkEmail(e.target.value),
											placeholder: "you@example.com",
											className: "w-full min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "password",
											value: linkPassword,
											onChange: (e) => setLinkPassword(e.target.value),
											placeholder: "Set password (min 6 characters)",
											className: "w-full min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828]"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											disabled: emailBusy,
											className: "w-full min-h-[42px] rounded-2xl border border-pink-200 bg-[#FFF8FB] text-[#C4005C] text-xs font-bold disabled:opacity-50 cursor-pointer",
											children: emailBusy ? "Linking…" : "Link Email & Send Link"
										})
									]
								})
							]
						}) : !isEmailVerified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: emailBusy,
									onClick: () => void handleLinkGoogle(),
									"data-testid": "verify-with-google-btn",
									className: "w-full min-h-[46px] rounded-2xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#101828] font-bold text-[13.5px] inline-flex items-center justify-center gap-2.5 shadow-[0_2px_8px_rgba(16,24,40,0.06)] transition-colors disabled:opacity-50 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
										className: "h-4 w-4 shrink-0",
										viewBox: "0 0 24 24",
										"aria-hidden": "true",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fill: "#4285F4",
												d: "M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fill: "#34A853",
												d: "M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fill: "#FBBC05",
												d: "M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fill: "#EA4335",
												d: "M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: emailBusy ? "Connecting Google…" : "Verify Instantly with Google" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex items-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 border-t border-gray-200" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "px-2 text-[10.5px] font-semibold uppercase tracking-wide text-[#9CA3AF]",
											children: "or"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex-1 border-t border-gray-200" })
									]
								}),
								!emailOtpSent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: emailBusy,
											onClick: () => void handleSendEmailLink(),
											className: "flex-1 min-w-[130px] min-h-[40px] rounded-xl jaanify-pink-btn text-white text-[12px] font-bold disabled:opacity-50 cursor-pointer",
											children: "Send Verification Link"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											disabled: emailBusy,
											onClick: () => void handleRefreshEmailStatus(),
											className: "min-h-[40px] px-3.5 rounded-xl border border-pink-200 bg-[#FFF8FB] text-[#C4005C] text-[11.5px] font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
												className: "h-3.5 w-3.5",
												"aria-hidden": "true"
											}), "Refresh"]
										})]
									}), customConfig?.emailConfigured && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: emailBusy,
										onClick: () => void handleSendEmailOtp(),
										className: "w-full min-h-[38px] rounded-xl border border-gray-200 bg-white text-[#374151] text-[11.5px] font-semibold hover:bg-gray-50 disabled:opacity-50 cursor-pointer",
										children: "Send 6-Digit Email Code Instead"
									})]
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
									onSubmit: handleVerifyEmailOtp,
									noValidate: true,
									className: "space-y-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
											className: "block text-[11.5px] font-bold text-[#374151] mb-2 text-center",
											children: "Enter 6-Digit Email Code"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-6 gap-2",
											children: emailOtpDigits.map((digit, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												ref: (el) => {
													emailOtpRefs.current[index] = el;
												},
												type: "text",
												inputMode: "numeric",
												autoComplete: index === 0 ? "one-time-code" : "off",
												maxLength: 6,
												"aria-label": `Email verification code digit ${index + 1}`,
												value: digit,
												onChange: (e) => handleEmailOtpChange(index, e.target.value),
												onKeyDown: (e) => handleEmailOtpKeyDown(index, e),
												onPaste: handleEmailOtpPaste,
												className: "min-h-[46px] w-full rounded-xl jaanify-input text-center font-mono text-lg font-bold"
											}, index))
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "submit",
											disabled: emailBusy,
											className: "w-full min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer",
											children: emailBusy ? "Verifying…" : "Verify 6-Digit Code"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2 text-[11.5px]",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: emailBusy || emailResendSeconds > 0,
												onClick: () => void handleSendEmailOtp(),
												className: "font-bold text-[#E30076] hover:underline disabled:text-[#9CA3AF] disabled:no-underline cursor-pointer tabular-nums",
												children: emailResendSeconds > 0 ? `Resend code in ${emailResendSeconds}s` : "Resend 6-digit code"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: emailBusy,
												onClick: () => void handleSendEmailLink(),
												className: "font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer",
												children: "Send link instead"
											})]
										})
									]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-[#15803D] flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
								className: "h-4 w-4 shrink-0",
								"aria-hidden": "true"
							}), "Email ownership confirmed on your account."]
						}),
						emailError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "text-xs font-semibold text-[#9F1239]",
							children: emailError
						}),
						emailNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "text-xs font-semibold text-[#166534]",
							children: emailNotice
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"data-testid": "phone-verification-card",
					className: "jaanify-card rounded-[24px] p-4 sm:p-5 space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-9 w-9 rounded-xl bg-[#FFF0F7] text-[#E30076] flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, {
										className: "h-4 w-4",
										"aria-hidden": "true"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-[14px] font-extrabold text-[#101828]",
										children: "Phone SMS Verification"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-[#6A7282] tabular-nums truncate",
										children: user.phoneNumber || "Verify your mobile number"
									})]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${isPhoneVerified ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#F3F4F6] text-[#4B5563]"}`,
								children: isPhoneVerified ? "Verified" : "Unverified"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { id: LINK_RECAPTCHA_ID }),
						isPhoneVerified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-[#15803D] flex items-center gap-1.5 tabular-nums",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
									className: "h-4 w-4 shrink-0",
									"aria-hidden": "true"
								}),
								"Phone number ",
								user.phoneNumber,
								" verified by SMS."
							]
						}) : phoneMethod === "custom" ? !customPhoneSentTo ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSendCustomPhoneSubmit,
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										"aria-label": "Country dial code",
										value: selectedIso,
										onChange: (e) => setSelectedIso(e.target.value),
										className: "min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-2.5 text-xs font-bold text-[#101828]",
										children: COUNTRY_DIAL_CODES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: c.iso,
											children: [
												c.iso,
												" ",
												c.dial
											]
										}, c.iso))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "tel",
										inputMode: "tel",
										"aria-label": "Mobile phone number",
										value: localPhone,
										onChange: (e) => setLocalPhone(e.target.value),
										placeholder: "300 1234567",
										className: "flex-1 min-w-0 min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828] tabular-nums"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: phoneBusy,
									className: "w-full min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer",
									children: phoneBusy ? "Sending 6-digit SMS…" : "Send 6-Digit SMS Code"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 text-[11.5px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[#6A7282]",
										children: "Direct SMS OTP · no reCAPTCHA"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: phoneBusy,
										onClick: () => {
											setPhoneMethod("firebase");
											setPhoneError("");
											setPhoneNotice("");
										},
										className: "font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer",
										children: "Use Firebase SMS"
									})]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleVerifyCustomPhoneCode,
							noValidate: true,
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
									className: "block text-[11.5px] font-bold text-[#374151] mb-2 text-center tabular-nums",
									children: ["Enter 6-Digit SMS Code for ", customPhoneSentTo]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-6 gap-2",
									children: customPhoneDigits.map((digit, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										ref: (el) => {
											phoneOtpRefs.current[index] = el;
										},
										type: "text",
										inputMode: "numeric",
										autoComplete: index === 0 ? "one-time-code" : "off",
										maxLength: 6,
										"aria-label": `SMS verification code digit ${index + 1}`,
										value: digit,
										onChange: (e) => handleCustomPhoneOtpChange(index, e.target.value),
										onKeyDown: (e) => handleCustomPhoneOtpKeyDown(index, e),
										onPaste: handleCustomPhoneOtpPaste,
										className: "min-h-[46px] w-full rounded-xl jaanify-input text-center font-mono text-lg font-bold"
									}, index))
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: phoneBusy,
									className: "w-full min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer",
									children: phoneBusy ? "Verifying…" : "Verify 6-Digit SMS Code"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2 text-[11.5px]",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: phoneBusy || phoneResendSeconds > 0,
										onClick: () => void handleSendCustomPhoneCode(customPhoneSentTo),
										className: "font-bold text-[#E30076] hover:underline disabled:text-[#9CA3AF] disabled:no-underline cursor-pointer tabular-nums",
										children: phoneResendSeconds > 0 ? `Resend code in ${phoneResendSeconds}s` : "Resend 6-digit SMS"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: phoneBusy,
										onClick: () => {
											setCustomPhoneSentTo("");
											setCustomPhoneDigits([...EMPTY_OTP]);
											setPhoneResendSeconds(0);
											setPhoneError("");
										},
										className: "font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer",
										children: "Change Number"
									})]
								})
							]
						}) : !phoneVerificationId ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleSendPhoneOtp,
							className: "space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										"aria-label": "Country dial code",
										value: selectedIso,
										onChange: (e) => setSelectedIso(e.target.value),
										className: "min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-2.5 text-xs font-bold text-[#101828]",
										children: COUNTRY_DIAL_CODES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: c.iso,
											children: [
												c.iso,
												" ",
												c.dial
											]
										}, c.iso))
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "tel",
										inputMode: "tel",
										"aria-label": "Mobile phone number",
										value: localPhone,
										onChange: (e) => setLocalPhone(e.target.value),
										placeholder: "300 1234567",
										className: "flex-1 min-w-0 min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828] tabular-nums"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: phoneBusy,
									className: "w-full min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer",
									children: phoneBusy ? "Sending SMS…" : "Send Firebase SMS Code"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex justify-end",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: phoneBusy,
										onClick: () => {
											setPhoneMethod("custom");
											setPhoneError("");
											setPhoneNotice("");
										},
										className: "text-[11.5px] font-semibold text-[#E30076] hover:underline cursor-pointer",
										children: "Use custom SMS code instead"
									})
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: handleConfirmPhoneOtp,
							className: "space-y-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								inputMode: "numeric",
								maxLength: 6,
								"aria-label": "6-digit SMS OTP code",
								value: phoneOtp,
								onChange: (e) => setPhoneOtp(e.target.value.replace(/\D/g, "").slice(0, 6)),
								placeholder: "Enter 6-digit SMS code",
								className: "w-full min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm font-bold tracking-widest text-center text-[#101828] tabular-nums"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: phoneBusy,
									onClick: () => {
										setPhoneVerificationId("");
										setPhoneOtp("");
										setPhoneError("");
									},
									className: "min-h-[44px] px-4 rounded-2xl border border-gray-200 bg-white text-xs font-bold text-[#374151] cursor-pointer",
									children: "Change Number"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: phoneBusy,
									className: "flex-1 min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer",
									children: phoneBusy ? "Confirming…" : "Verify & Link Phone"
								})]
							})]
						}),
						!isPhoneVerified && phoneMethod === "custom" && customConfig && !customConfig.phoneConfigured && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-[#6A7282] bg-[#FFF8FB] border border-pink-100 rounded-xl px-3 py-2 leading-relaxed",
							children: [
								"SMS delivery setup needed: add Twilio (",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-[#374151]",
									children: "TWILIO_ACCOUNT_SID"
								}),
								", ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-[#374151]",
									children: "TWILIO_AUTH_TOKEN"
								}),
								", ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-[#374151]",
									children: "TWILIO_FROM_NUMBER"
								}),
								") or ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold text-[#374151]",
									children: "SMS_GATEWAY_URL"
								}),
								" in server secrets."
							]
						}),
						phoneError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "alert",
							className: "text-xs font-semibold text-[#9F1239]",
							children: phoneError
						}),
						phoneNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "text-xs font-semibold text-[#166534]",
							children: phoneNotice
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "jaanify-card rounded-[28px] p-5 sm:p-6 space-y-5 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-left gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-[15px] font-black text-[#101828]",
								children: "KYC Identity Verification"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-[#6A7282]",
								children: "Reviewed manually by Jaanify Admin before badge activation"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, {
								className: "h-4 w-4 text-[#F472B6] shrink-0",
								"aria-hidden": "true"
							})]
						}),
						!showWizard && kycStatus === "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 py-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mx-auto h-14 w-14 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
										className: "h-8 w-8",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-[20px] font-black text-[#101828]",
											children: "Identity Verified"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[13px] text-[#6A7282] leading-relaxed",
											children: "Approved by Admin. Your verified KYC badge is active on your Jaanify profile."
										}),
										verification?.reviewNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-semibold text-[#15803D]",
											children: ["Note: ", verification.reviewNote]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: onBack,
									className: "w-full min-h-[48px] rounded-2xl jaanify-pink-btn text-white text-sm font-bold cursor-pointer",
									children: "Return to Profile"
								})
							]
						}),
						!showWizard && kycStatus === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 py-2",
							"data-testid": "kyc-pending-state",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mx-auto h-14 w-14 rounded-full bg-[#FEF3C7] text-[#92400E] flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
										className: "h-8 w-8",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "text-[20px] font-black text-[#101828]",
										children: "Pending Admin Review"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[13px] text-[#6A7282] leading-relaxed",
										children: [
											"Your ",
											verification?.idDocType || "ID document",
											" and live selfie have been submitted. An admin will review and activate your verified badge shortly."
										]
									})]
								}),
								verification?.idDocPreview && verification?.selfiePreview && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3 text-left",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2 space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: verification.idDocPreview,
											alt: "Submitted ID document",
											className: "h-24 w-full rounded-xl object-cover"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold text-[#374151]",
											children: verification.idDocType
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2 space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: verification.selfiePreview,
											alt: "Submitted selfie",
											className: "h-24 w-full rounded-xl object-cover"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold text-[#374151]",
											children: "Live Selfie"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setStep(1);
										setResubmitMode(true);
									},
									className: "w-full min-h-[44px] rounded-2xl border border-pink-200 bg-[#FFF8FB] text-[#C4005C] text-xs font-bold cursor-pointer",
									children: "Replace Documents"
								})
							]
						}),
						!showWizard && kycStatus === "rejected" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4 py-2",
							"data-testid": "kyc-rejected-state",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mx-auto h-14 w-14 rounded-full bg-[#FFE4E6] text-[#9F1239] flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, {
										className: "h-8 w-8",
										"aria-hidden": "true"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-1.5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-[20px] font-black text-[#101828]",
											children: "Resubmission Needed"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[13px] text-[#6A7282]",
											children: "Admin reviewed your previous submission and asked for clearer photos."
										}),
										verification?.reviewNote && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "rounded-2xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs font-semibold text-[#9F1239]",
											children: ["Admin Note: ", verification.reviewNote]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setStep(1);
										setResubmitMode(true);
									},
									className: "w-full min-h-[48px] rounded-2xl jaanify-pink-btn text-white text-sm font-bold cursor-pointer",
									children: "Upload New Photos & Resubmit"
								})
							]
						}),
						showWizard && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex items-start justify-between px-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								"aria-hidden": "true",
								className: "absolute left-10 right-10 top-5 h-[2px] bg-[#E5E7EB]"
							}), [
								{
									num: 1,
									label: "ID Document"
								},
								{
									num: 2,
									label: "Selfie"
								},
								{
									num: 3,
									label: "Admin Review"
								}
							].map((s) => {
								const active = step === s.num;
								const done = step > s.num;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										if (s.num === 1 || s.num === 2 && idDocPreview || s.num === 3 && idDocPreview && selfiePreview) setStep(s.num);
									},
									className: "relative z-10 flex flex-col items-center gap-1.5 cursor-pointer",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `h-9 w-9 rounded-full flex items-center justify-center text-[13px] font-extrabold transition-colors ${done || active ? "bg-[#E30076] text-white shadow-[0_4px_12px_rgba(227,0,118,0.3)]" : "bg-[#F3F4F6] text-[#9CA3AF] border border-[#E5E7EB]"}`,
										children: done ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
											className: "h-4 w-4 stroke-[2.6]",
											"aria-hidden": "true"
										}) : s.num
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-[11px] font-bold whitespace-nowrap ${active || done ? "text-[#E30076]" : "text-[#9CA3AF]"}`,
										children: s.label
									})]
								}, s.num);
							})]
						}), step === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-left",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "kyc-doc-type",
										className: "block text-xs font-bold text-[#374151] mb-1",
										children: "Document Type"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										id: "kyc-doc-type",
										value: idDocType,
										onChange: (e) => setIdDocType(e.target.value),
										className: "w-full min-h-[44px] rounded-xl border border-gray-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828]",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "CNIC / National ID",
												children: "CNIC / National ID"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Passport",
												children: "Passport"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Driver's License",
												children: "Driver’s License"
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: idInputRef,
									type: "file",
									accept: "image/*",
									capture: "environment",
									onChange: (e) => void handleFileSelect(e, "id"),
									className: "hidden"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: kycBusy,
									onClick: () => idInputRef.current?.click(),
									className: "w-full rounded-[24px] border-2 border-dashed border-[#F472B6] bg-[#FFF8FB] hover:bg-[#FFF0F7] px-5 py-7 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer",
									children: idDocPreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: idDocPreview,
										alt: "Uploaded ID document preview",
										className: "max-h-36 rounded-xl object-contain shadow-sm"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-[#E30076]",
										children: "Tap to replace ID photo"
									})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "h-14 w-14 rounded-full bg-white shadow-[0_6px_18px_rgba(227,0,118,0.14)] text-[#E30076] flex items-center justify-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {
												className: "h-6 w-6",
												"aria-hidden": "true"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[16px] font-extrabold text-[#E30076]",
											children: "Upload ID Photo"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[12px] text-[#6A7282]",
											children: "Live camera or clear gallery photo"
										})
									] })
								}),
								kycError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									role: "alert",
									className: "text-xs font-semibold text-[#9F1239]",
									children: kycError
								}),
								idDocPreview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setStep(2),
									className: "w-full min-h-[48px] rounded-2xl jaanify-pink-btn text-white text-sm font-bold cursor-pointer",
									children: "Continue to Selfie"
								})
							]
						}) : step === 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									ref: selfieInputRef,
									type: "file",
									accept: "image/*",
									capture: "user",
									onChange: (e) => void handleFileSelect(e, "selfie"),
									className: "hidden"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: kycBusy,
									onClick: () => selfieInputRef.current?.click(),
									className: "w-full rounded-[24px] border-2 border-dashed border-[#F472B6] bg-[#FFF8FB] hover:bg-[#FFF0F7] px-5 py-7 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer",
									children: selfiePreview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: selfiePreview,
										alt: "Uploaded selfie preview",
										className: "h-32 w-32 rounded-full object-cover shadow-md border-4 border-white"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-[#E30076]",
										children: "Tap to retake selfie"
									})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "h-14 w-14 rounded-full bg-white shadow-[0_6px_18px_rgba(227,0,118,0.14)] text-[#E30076] flex items-center justify-center",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, {
												className: "h-6 w-6",
												"aria-hidden": "true"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[16px] font-extrabold text-[#E30076]",
											children: "Capture Selfie"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-[12px] text-[#6A7282]",
											children: "Front camera or clear face photo"
										})
									] })
								}),
								kycError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									role: "alert",
									className: "text-xs font-semibold text-[#9F1239]",
									children: kycError
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => setStep(1),
										className: "flex-1 min-h-[46px] rounded-2xl border border-gray-200 bg-white text-sm font-bold text-[#374151] cursor-pointer",
										children: "Back"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: !selfiePreview,
										onClick: () => setStep(3),
										className: "flex-1 min-h-[46px] rounded-2xl jaanify-pink-btn text-white text-sm font-bold disabled:opacity-40 cursor-pointer",
										children: "Review Match"
									})]
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3 text-left",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2.5 space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: idDocPreview,
											alt: "ID preview",
											className: "h-28 w-full rounded-xl object-cover"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold text-[#374151]",
											children: idDocType
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2.5 space-y-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: selfiePreview,
											alt: "Selfie preview",
											className: "h-28 w-full rounded-xl object-cover"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] font-bold text-[#374151]",
											children: "Live Selfie"
										})]
									})]
								}),
								kycError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									role: "alert",
									className: "text-xs font-semibold text-[#9F1239]",
									children: kycError
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2.5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: kycBusy,
										onClick: () => setStep(2),
										className: "flex-1 min-h-[48px] rounded-2xl border border-gray-200 bg-white text-sm font-bold text-[#374151] cursor-pointer",
										children: "Back"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: kycBusy,
										onClick: () => void handleSubmitKyc(),
										className: "flex-1 min-h-[48px] rounded-2xl jaanify-pink-btn text-white text-sm font-bold disabled:opacity-50 cursor-pointer",
										children: kycBusy ? "Submitting…" : "Submit for Admin Review"
									})]
								})
							]
						})] })
					]
				})
			]
		})
	});
}
export { VerificationView };
