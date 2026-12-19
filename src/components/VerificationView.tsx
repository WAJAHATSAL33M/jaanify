import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  AlertCircle,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  Upload,
} from "lucide-react";
import type { AuthUser, CustomVerificationConfig } from "../couple/backend";
import {
  COUNTRY_DIAL_CODES,
  normalizePhoneNumber,
  validateEmailAddress,
  validateOtpCode,
  validatePhoneNumber,
  type VerificationRecord,
} from "../couple/model";
import { compressImageFileToDataUrl } from "../utils/imageUpload";

interface VerificationViewProps {
  user: AuthUser;
  verification: VerificationRecord | null;
  onGetCustomVerificationConfig?: () => Promise<CustomVerificationConfig>;
  onSendEmailVerification: () => Promise<void>;
  onSendEmailOtp: (email?: string) => Promise<{
    sent: boolean;
    alreadyVerified?: boolean;
    email?: string;
    resendCooldownSec?: number;
    testPreviewCode?: string;
  }>;
  onConfirmEmailOtp: (
    code: string,
    email?: string
  ) => Promise<{
    verified: boolean;
    email?: string;
    firebaseAuthSynced: boolean;
  }>;
  onSendCustomPhoneOtp: (e164Phone: string) => Promise<{
    sent: boolean;
    phone?: string;
    resendCooldownSec?: number;
    testPreviewCode?: string;
  }>;
  onConfirmCustomPhoneOtp: (
    e164Phone: string,
    code: string
  ) => Promise<{
    verified: boolean;
    phone?: string;
    firebaseAuthSynced: boolean;
  }>;
  onRefreshAuthUser: () => Promise<AuthUser | null>;
  onLinkEmailPassword: (email: string, password: string) => Promise<void>;
  onLinkGoogle: () => Promise<void>;
  onStartLinkPhone: (e164Phone: string, recaptchaContainerId: string) => Promise<string>;
  onConfirmLinkPhone: (verificationId: string, code: string) => Promise<void>;
  onSubmitVerification: (
    idDocType: string,
    idDocPreview: string,
    selfiePreview: string
  ) => Promise<void>;
  onBack: () => void;
}

const LINK_RECAPTCHA_ID = "jaanify-link-phone-recaptcha";
const EMPTY_OTP = ["", "", "", "", "", ""];

export function VerificationView({
  user,
  verification,
  onGetCustomVerificationConfig,
  onSendEmailVerification,
  onSendEmailOtp,
  onConfirmEmailOtp,
  onSendCustomPhoneOtp,
  onConfirmCustomPhoneOtp,
  onRefreshAuthUser,
  onLinkEmailPassword,
  onLinkGoogle,
  onStartLinkPhone,
  onConfirmLinkPhone,
  onSubmitVerification,
  onBack,
}: VerificationViewProps) {
  // Custom verification readiness (no secrets exposed)
  const [customConfig, setCustomConfig] = useState<CustomVerificationConfig | null>(null);

  // Email verification / Google Auth (primary) / optional 6-digit OTP & link state
  const [showCustomEmailOtp, setShowCustomEmailOtp] = useState(false);
  const [customEmailInput, setCustomEmailInput] = useState("");
  const [showLinkPasswordForm, setShowLinkPasswordForm] = useState(false);
  const [linkEmail, setLinkEmail] = useState("");
  const [linkPassword, setLinkPassword] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpTarget, setEmailOtpTarget] = useState("");
  const [emailOtpDigits, setEmailOtpDigits] = useState<string[]>([...EMPTY_OTP]);
  const [emailResendSeconds, setEmailResendSeconds] = useState(0);
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailNotice, setEmailNotice] = useState("");
  const [emailError, setEmailError] = useState("");
  const emailOtpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Phone verification / custom 6-digit SMS OTP (primary, no reCAPTCHA) + optional Firebase SMS fallback
  const [phoneMethod, setPhoneMethod] = useState<"custom" | "firebase">("custom");
  const [selectedIso, setSelectedIso] = useState("PK");
  const [localPhone, setLocalPhone] = useState("");
  const [customPhoneSentTo, setCustomPhoneSentTo] = useState("");
  const [customPhoneDigits, setCustomPhoneDigits] = useState<string[]>([...EMPTY_OTP]);
  const [phoneResendSeconds, setPhoneResendSeconds] = useState(0);
  const [phoneVerificationId, setPhoneVerificationId] = useState("");
  const [phoneOtp, setPhoneOtp] = useState("");
  const [phoneBusy, setPhoneBusy] = useState(false);
  const [phoneNotice, setPhoneNotice] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const phoneOtpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // KYC Document + Selfie wizard state
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [resubmitMode, setResubmitMode] = useState(false);
  const [idDocType, setIdDocType] = useState(verification?.idDocType || "CNIC / National ID");
  const [idDocPreview, setIdDocPreview] = useState(verification?.idDocPreview || "");
  const [selfiePreview, setSelfiePreview] = useState(verification?.selfiePreview || "");
  const [kycBusy, setKycBusy] = useState(false);
  const [kycError, setKycError] = useState("");

  const idInputRef = useRef<HTMLInputElement | null>(null);
  const selfieInputRef = useRef<HTMLInputElement | null>(null);

  const selectedCountry =
    COUNTRY_DIAL_CODES.find((c) => c.iso === selectedIso) ?? COUNTRY_DIAL_CODES[0];
  const dialCode = selectedCountry.dial;

  const isEmailVerified = Boolean(user.email && user.emailVerified);
  const isPhoneVerified = Boolean(user.phoneNumber);
  const kycStatus = verification?.status ?? "unverified";
  const showWizard = resubmitMode || kycStatus === "unverified";

  useEffect(() => {
    if (!onGetCustomVerificationConfig) return;
    let cancelled = false;
    onGetCustomVerificationConfig()
      .then((cfg) => {
        if (!cancelled) setCustomConfig(cfg);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [onGetCustomVerificationConfig]);

  useEffect(() => {
    if (emailResendSeconds <= 0) return;
    const timer = window.setTimeout(
      () => setEmailResendSeconds((s) => Math.max(0, s - 1)),
      1000
    );
    return () => window.clearTimeout(timer);
  }, [emailResendSeconds]);

  useEffect(() => {
    if (phoneResendSeconds <= 0) return;
    const timer = window.setTimeout(
      () => setPhoneResendSeconds((s) => Math.max(0, s - 1)),
      1000
    );
    return () => window.clearTimeout(timer);
  }, [phoneResendSeconds]);

  async function handleSendEmailOtp(explicitEmail?: string) {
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
      const result = await onSendEmailOtp(user.email ? undefined : targetEmail);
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
      setEmailNotice(
        result.testPreviewCode
          ? `6-digit code sent to ${sentTo}. (Preview code: ${result.testPreviewCode})`
          : `6-digit verification code sent to ${sentTo}. Check your inbox or spam folder.`
      );
      window.setTimeout(() => emailOtpRefs.current[0]?.focus(), 50);
    } catch (cause) {
      setEmailError(
        cause instanceof Error ? cause.message : "Could not send 6-digit email verification code."
      );
    } finally {
      setEmailBusy(false);
    }
  }

  function handleEmailOtpChange(index: number, raw: string) {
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

  function handleEmailOtpKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !emailOtpDigits[index] && index > 0) {
      emailOtpRefs.current[index - 1]?.focus();
    }
  }

  function handleEmailOtpPaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((digit, idx) => {
      next[idx] = digit;
    });
    setEmailOtpDigits(next);
    emailOtpRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  }

  async function handleVerifyEmailOtp(event: FormEvent) {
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
      const res = await onConfirmEmailOtp(code, user.email ? undefined : targetEmail);
      setEmailOtpSent(false);
      setEmailOtpDigits([...EMPTY_OTP]);
      if (!user.email) {
        setCustomEmailInput("");
      }
      if (res.firebaseAuthSynced) {
        setEmailNotice("");
      } else {
        setEmailNotice(
          "6-digit email code verified! Add FIREBASE_SERVICE_ACCOUNT_JSON in server settings to sync the Verified badge directly into Firebase Auth."
        );
      }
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
      setEmailNotice(
        `Verification link sent to ${user.email}. Open your inbox, confirm the link, then tap Refresh Status.`
      );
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
      const updated = await onRefreshAuthUser();
      if (updated?.emailVerified) {
        setEmailNotice("Email address verified and synced to your profile.");
      } else {
        setEmailNotice("Still waiting for email confirmation. Check spam or resend the link.");
      }
    } catch (cause) {
      setEmailError(cause instanceof Error ? cause.message : "Could not refresh account status.");
    } finally {
      setEmailBusy(false);
    }
  }

  async function handleLinkEmailSubmit(event: FormEvent) {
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

  function handleCustomPhoneOtpChange(index: number, raw: string) {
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

  function handleCustomPhoneOtpKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !customPhoneDigits[index] && index > 0) {
      phoneOtpRefs.current[index - 1]?.focus();
    }
  }

  function handleCustomPhoneOtpPaste(event: ClipboardEvent<HTMLInputElement>) {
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

  async function handleSendCustomPhoneCode(explicitPhone?: string) {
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
      setPhoneNotice(
        result.testPreviewCode
          ? `6-digit SMS code sent to ${sentTo}. (Preview code: ${result.testPreviewCode})`
          : `6-digit SMS code sent to ${sentTo}. Enter the code below.`
      );
      window.setTimeout(() => phoneOtpRefs.current[0]?.focus(), 50);
    } catch (cause) {
      setPhoneError(
        cause instanceof Error ? cause.message : "Could not send 6-digit SMS code."
      );
    } finally {
      setPhoneBusy(false);
    }
  }

  async function handleSendCustomPhoneSubmit(event: FormEvent) {
    event.preventDefault();
    await handleSendCustomPhoneCode();
  }

  async function handleVerifyCustomPhoneCode(event: FormEvent) {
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
      if (res.firebaseAuthSynced) {
        setPhoneNotice("");
      } else {
        setPhoneNotice(
          `6-digit SMS code verified for ${verifiedNumber}! Add FIREBASE_SERVICE_ACCOUNT_JSON in server settings to sync it directly into Firebase Auth.`
        );
      }
    } catch (cause) {
      setPhoneError(
        cause instanceof Error ? cause.message : "Incorrect 6-digit SMS verification code."
      );
    } finally {
      setPhoneBusy(false);
    }
  }

  async function handleSendPhoneOtp(event: FormEvent) {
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

  async function handleConfirmPhoneOtp(event: FormEvent) {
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

  async function handleFileSelect(
    event: ChangeEvent<HTMLInputElement>,
    target: "id" | "selfie"
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    setKycError("");
    setKycBusy(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, {
        maxWidth: 720,
        maxHeight: 540,
        quality: 0.78,
        maxChars: 190_000,
      });
      if (target === "id") {
        setIdDocPreview(dataUrl);
      } else {
        setSelfiePreview(dataUrl);
      }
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

  const steps = [
    { num: 1 as const, label: "ID Document" },
    { num: 2 as const, label: "Selfie" },
    { num: 3 as const, label: "Admin Review" },
  ];

  return (
    <div className="min-h-[100dvh] jaanify-canvas px-4 sm:px-6 pt-3.5 pb-8 flex flex-col">
      <div className="mx-auto w-full max-w-md space-y-4 flex-1 flex flex-col">
        <header className="relative flex items-center justify-center py-1">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="absolute left-0 h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.08)] text-[#374151] hover:text-[#E30076] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="text-center px-12">
            <div className="flex items-center justify-center gap-1.5">
              <ShieldCheck className="h-5 w-5 text-[#E30076]" aria-hidden="true" />
              <h1 className="text-[20px] font-black text-[#101828]">Trust &amp; Verification</h1>
            </div>
            <p className="text-[12px] text-[#6A7282] mt-0.5">
              Email · Phone SMS · Admin-reviewed KYC
            </p>
          </div>
        </header>

        {/* 1. EMAIL VERIFICATION CARD */}
        <section
          data-testid="email-verification-card"
          className="jaanify-card rounded-[24px] p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-[#FFF0F7] text-[#E30076] flex items-center justify-center shrink-0">
                <Mail className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[14px] font-extrabold text-[#101828]">Email Verification</h2>
                <p className="text-xs text-[#6A7282] truncate">
                  {user.email || "No email linked yet"}
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${
                isEmailVerified
                  ? "bg-[#DCFCE7] text-[#15803D]"
                  : "bg-[#FEF3C7] text-[#92400E]"
              }`}
            >
              {isEmailVerified ? "Verified" : user.email ? "Unverified" : "Not Linked"}
            </span>
          </div>

          {!user.email ? (
            <div className="space-y-3 pt-1">
              <button
                type="button"
                disabled={emailBusy}
                onClick={() => void handleLinkGoogle()}
                data-testid="verify-link-google-btn"
                className="w-full min-h-[46px] rounded-2xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#101828] font-bold text-[13.5px] inline-flex items-center justify-center gap-2.5 shadow-[0_2px_8px_rgba(16,24,40,0.06)] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
                  />
                </svg>
                <span>{emailBusy ? "Connecting Google…" : "Verify & Link with Google"}</span>
              </button>
              <p className="text-[11.5px] text-[#6A7282] text-center">
                Recommended · Instant verification with Google Authentication
              </p>

              <div className="flex items-center justify-center gap-4 pt-1 text-[11.5px]">
                <button
                  type="button"
                  onClick={() => {
                    setShowCustomEmailOtp((prev) => !prev);
                    setShowLinkPasswordForm(false);
                  }}
                  className="font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer"
                >
                  {showCustomEmailOtp ? "Hide 6-digit code" : "Use 6-digit email code"}
                </button>
                <span className="text-gray-300" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => {
                    setShowLinkPasswordForm((prev) => !prev);
                    setShowCustomEmailOtp(false);
                  }}
                  className="font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer"
                >
                  {showLinkPasswordForm ? "Hide password setup" : "Link with password"}
                </button>
              </div>

              {showCustomEmailOtp &&
                (!emailOtpSent ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void handleSendEmailOtp();
                    }}
                    noValidate
                    className="space-y-2.5 pt-1"
                  >
                    <input
                      id="custom-verify-email"
                      type="email"
                      value={customEmailInput}
                      onChange={(e) => setCustomEmailInput(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828]"
                    />
                    <button
                      type="submit"
                      disabled={emailBusy}
                      className="w-full min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                    >
                      {emailBusy ? "Sending 6-digit code…" : "Send 6-Digit Email Code"}
                    </button>
                    {customConfig && !customConfig.emailConfigured && (
                      <p className="text-[11px] text-[#6A7282] bg-[#FFF8FB] border border-pink-100 rounded-xl px-3 py-2 leading-relaxed">
                        Optional setup: add{" "}
                        <span className="font-semibold text-[#374151]">RESEND_API_KEY</span> and{" "}
                        <span className="font-semibold text-[#374151]">EMAIL_FROM</span> in server
                        secrets to send live 6-digit codes.
                      </p>
                    )}
                  </form>
                ) : (
                  <form onSubmit={handleVerifyEmailOtp} noValidate className="space-y-3 pt-1">
                    <fieldset>
                      <legend className="block text-[11.5px] font-bold text-[#374151] mb-2 text-center">
                        Enter 6-Digit Code for {emailOtpTarget}
                      </legend>
                      <div className="grid grid-cols-6 gap-2">
                        {emailOtpDigits.map((digit, index) => (
                          <input
                            key={index}
                            ref={(el) => {
                              emailOtpRefs.current[index] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            autoComplete={index === 0 ? "one-time-code" : "off"}
                            maxLength={6}
                            aria-label={`Email verification code digit ${index + 1}`}
                            value={digit}
                            onChange={(e) => handleEmailOtpChange(index, e.target.value)}
                            onKeyDown={(e) => handleEmailOtpKeyDown(index, e)}
                            onPaste={handleEmailOtpPaste}
                            className="min-h-[46px] w-full rounded-xl jaanify-input text-center font-mono text-lg font-bold"
                          />
                        ))}
                      </div>
                    </fieldset>
                    <button
                      type="submit"
                      disabled={emailBusy}
                      className="w-full min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                    >
                      {emailBusy ? "Verifying…" : "Verify 6-Digit Code"}
                    </button>
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <button
                        type="button"
                        disabled={emailBusy || emailResendSeconds > 0}
                        onClick={() => void handleSendEmailOtp(emailOtpTarget)}
                        className="font-bold text-[#E30076] hover:underline disabled:text-[#9CA3AF] disabled:no-underline cursor-pointer tabular-nums"
                      >
                        {emailResendSeconds > 0
                          ? `Resend code in ${emailResendSeconds}s`
                          : "Resend 6-digit code"}
                      </button>
                      <button
                        type="button"
                        disabled={emailBusy}
                        onClick={() => {
                          setEmailOtpSent(false);
                          setEmailOtpDigits([...EMPTY_OTP]);
                          setEmailError("");
                        }}
                        className="font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer"
                      >
                        Change email
                      </button>
                    </div>
                  </form>
                ))}

              {showLinkPasswordForm && (
                <form onSubmit={handleLinkEmailSubmit} className="space-y-2.5 pt-1">
                  <input
                    type="email"
                    value={linkEmail}
                    onChange={(e) => setLinkEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828]"
                  />
                  <input
                    type="password"
                    value={linkPassword}
                    onChange={(e) => setLinkPassword(e.target.value)}
                    placeholder="Set password (min 6 characters)"
                    className="w-full min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828]"
                  />
                  <button
                    type="submit"
                    disabled={emailBusy}
                    className="w-full min-h-[42px] rounded-2xl border border-pink-200 bg-[#FFF8FB] text-[#C4005C] text-xs font-bold disabled:opacity-50 cursor-pointer"
                  >
                    {emailBusy ? "Linking…" : "Link Email & Send Link"}
                  </button>
                </form>
              )}
            </div>
          ) : !isEmailVerified ? (
            <div className="space-y-3">
              <button
                type="button"
                disabled={emailBusy}
                onClick={() => void handleLinkGoogle()}
                data-testid="verify-with-google-btn"
                className="w-full min-h-[46px] rounded-2xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#101828] font-bold text-[13.5px] inline-flex items-center justify-center gap-2.5 shadow-[0_2px_8px_rgba(16,24,40,0.06)] transition-colors disabled:opacity-50 cursor-pointer"
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
                  />
                </svg>
                <span>{emailBusy ? "Connecting Google…" : "Verify Instantly with Google"}</span>
              </button>

              <div className="relative flex items-center">
                <div className="flex-1 border-t border-gray-200" />
                <span className="px-2 text-[10.5px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
                  or
                </span>
                <div className="flex-1 border-t border-gray-200" />
              </div>

              {!emailOtpSent ? (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={emailBusy}
                      onClick={() => void handleSendEmailLink()}
                      className="flex-1 min-w-[130px] min-h-[40px] rounded-xl jaanify-pink-btn text-white text-[12px] font-bold disabled:opacity-50 cursor-pointer"
                    >
                      Send Verification Link
                    </button>
                    <button
                      type="button"
                      disabled={emailBusy}
                      onClick={() => void handleRefreshEmailStatus()}
                      className="min-h-[40px] px-3.5 rounded-xl border border-pink-200 bg-[#FFF8FB] text-[#C4005C] text-[11.5px] font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      Refresh
                    </button>
                  </div>
                  {customConfig?.emailConfigured && (
                    <button
                      type="button"
                      disabled={emailBusy}
                      onClick={() => void handleSendEmailOtp()}
                      className="w-full min-h-[38px] rounded-xl border border-gray-200 bg-white text-[#374151] text-[11.5px] font-semibold hover:bg-gray-50 disabled:opacity-50 cursor-pointer"
                    >
                      Send 6-Digit Email Code Instead
                    </button>
                  )}
                </div>
              ) : (
                <form onSubmit={handleVerifyEmailOtp} noValidate className="space-y-3">
                  <fieldset>
                    <legend className="block text-[11.5px] font-bold text-[#374151] mb-2 text-center">
                      Enter 6-Digit Email Code
                    </legend>
                    <div className="grid grid-cols-6 gap-2">
                      {emailOtpDigits.map((digit, index) => (
                        <input
                          key={index}
                          ref={(el) => {
                            emailOtpRefs.current[index] = el;
                          }}
                          type="text"
                          inputMode="numeric"
                          autoComplete={index === 0 ? "one-time-code" : "off"}
                          maxLength={6}
                          aria-label={`Email verification code digit ${index + 1}`}
                          value={digit}
                          onChange={(e) => handleEmailOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleEmailOtpKeyDown(index, e)}
                          onPaste={handleEmailOtpPaste}
                          className="min-h-[46px] w-full rounded-xl jaanify-input text-center font-mono text-lg font-bold"
                        />
                      ))}
                    </div>
                  </fieldset>
                  <button
                    type="submit"
                    disabled={emailBusy}
                    className="w-full min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                  >
                    {emailBusy ? "Verifying…" : "Verify 6-Digit Code"}
                  </button>
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <button
                      type="button"
                      disabled={emailBusy || emailResendSeconds > 0}
                      onClick={() => void handleSendEmailOtp()}
                      className="font-bold text-[#E30076] hover:underline disabled:text-[#9CA3AF] disabled:no-underline cursor-pointer tabular-nums"
                    >
                      {emailResendSeconds > 0
                        ? `Resend code in ${emailResendSeconds}s`
                        : "Resend 6-digit code"}
                    </button>
                    <button
                      type="button"
                      disabled={emailBusy}
                      onClick={() => void handleSendEmailLink()}
                      className="font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer"
                    >
                      Send link instead
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <p className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              Email ownership confirmed on your account.
            </p>
          )}

          {emailError && (
            <p role="alert" className="text-xs font-semibold text-[#9F1239]">
              {emailError}
            </p>
          )}
          {emailNotice && (
            <p role="status" className="text-xs font-semibold text-[#166534]">
              {emailNotice}
            </p>
          )}
        </section>

        {/* 2. PHONE NUMBER SMS VERIFICATION CARD */}
        <section
          data-testid="phone-verification-card"
          className="jaanify-card rounded-[24px] p-4 sm:p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-[#FFF0F7] text-[#E30076] flex items-center justify-center shrink-0">
                <Phone className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h2 className="text-[14px] font-extrabold text-[#101828]">Phone SMS Verification</h2>
                <p className="text-xs text-[#6A7282] tabular-nums truncate">
                  {user.phoneNumber || "Verify your mobile number"}
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${
                isPhoneVerified
                  ? "bg-[#DCFCE7] text-[#15803D]"
                  : "bg-[#F3F4F6] text-[#4B5563]"
              }`}
            >
              {isPhoneVerified ? "Verified" : "Unverified"}
            </span>
          </div>

          <div id={LINK_RECAPTCHA_ID} />

          {isPhoneVerified ? (
            <p className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5 tabular-nums">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              Phone number {user.phoneNumber} verified by SMS.
            </p>
          ) : phoneMethod === "custom" ? (
            !customPhoneSentTo ? (
              <form onSubmit={handleSendCustomPhoneSubmit} className="space-y-2.5">
                <div className="flex gap-2">
                  <select
                    aria-label="Country dial code"
                    value={selectedIso}
                    onChange={(e) => setSelectedIso(e.target.value)}
                    className="min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-2.5 text-xs font-bold text-[#101828]"
                  >
                    {COUNTRY_DIAL_CODES.map((c) => (
                      <option key={c.iso} value={c.iso}>
                        {c.iso} {c.dial}
                      </option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    inputMode="tel"
                    aria-label="Mobile phone number"
                    value={localPhone}
                    onChange={(e) => setLocalPhone(e.target.value)}
                    placeholder="300 1234567"
                    className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828] tabular-nums"
                  />
                </div>
                <button
                  type="submit"
                  disabled={phoneBusy}
                  className="w-full min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {phoneBusy ? "Sending 6-digit SMS…" : "Send 6-Digit SMS Code"}
                </button>
                <div className="flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="text-[#6A7282]">Direct SMS OTP · no reCAPTCHA</span>
                  <button
                    type="button"
                    disabled={phoneBusy}
                    onClick={() => {
                      setPhoneMethod("firebase");
                      setPhoneError("");
                      setPhoneNotice("");
                    }}
                    className="font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer"
                  >
                    Use Firebase SMS
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleVerifyCustomPhoneCode} noValidate className="space-y-3">
                <fieldset>
                  <legend className="block text-[11.5px] font-bold text-[#374151] mb-2 text-center tabular-nums">
                    Enter 6-Digit SMS Code for {customPhoneSentTo}
                  </legend>
                  <div className="grid grid-cols-6 gap-2">
                    {customPhoneDigits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => {
                          phoneOtpRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        autoComplete={index === 0 ? "one-time-code" : "off"}
                        maxLength={6}
                        aria-label={`SMS verification code digit ${index + 1}`}
                        value={digit}
                        onChange={(e) => handleCustomPhoneOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleCustomPhoneOtpKeyDown(index, e)}
                        onPaste={handleCustomPhoneOtpPaste}
                        className="min-h-[46px] w-full rounded-xl jaanify-input text-center font-mono text-lg font-bold"
                      />
                    ))}
                  </div>
                </fieldset>
                <button
                  type="submit"
                  disabled={phoneBusy}
                  className="w-full min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {phoneBusy ? "Verifying…" : "Verify 6-Digit SMS Code"}
                </button>
                <div className="flex items-center justify-between gap-2 text-[11.5px]">
                  <button
                    type="button"
                    disabled={phoneBusy || phoneResendSeconds > 0}
                    onClick={() => void handleSendCustomPhoneCode(customPhoneSentTo)}
                    className="font-bold text-[#E30076] hover:underline disabled:text-[#9CA3AF] disabled:no-underline cursor-pointer tabular-nums"
                  >
                    {phoneResendSeconds > 0
                      ? `Resend code in ${phoneResendSeconds}s`
                      : "Resend 6-digit SMS"}
                  </button>
                  <button
                    type="button"
                    disabled={phoneBusy}
                    onClick={() => {
                      setCustomPhoneSentTo("");
                      setCustomPhoneDigits([...EMPTY_OTP]);
                      setPhoneResendSeconds(0);
                      setPhoneError("");
                    }}
                    className="font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer"
                  >
                    Change Number
                  </button>
                </div>
              </form>
            )
          ) : !phoneVerificationId ? (
            <form onSubmit={handleSendPhoneOtp} className="space-y-2.5">
              <div className="flex gap-2">
                <select
                  aria-label="Country dial code"
                  value={selectedIso}
                  onChange={(e) => setSelectedIso(e.target.value)}
                  className="min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-2.5 text-xs font-bold text-[#101828]"
                >
                  {COUNTRY_DIAL_CODES.map((c) => (
                    <option key={c.iso} value={c.iso}>
                      {c.iso} {c.dial}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  inputMode="tel"
                  aria-label="Mobile phone number"
                  value={localPhone}
                  onChange={(e) => setLocalPhone(e.target.value)}
                  placeholder="300 1234567"
                  className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828] tabular-nums"
                />
              </div>
              <button
                type="submit"
                disabled={phoneBusy}
                className="w-full min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                {phoneBusy ? "Sending SMS…" : "Send Firebase SMS Code"}
              </button>
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={phoneBusy}
                  onClick={() => {
                    setPhoneMethod("custom");
                    setPhoneError("");
                    setPhoneNotice("");
                  }}
                  className="text-[11.5px] font-semibold text-[#E30076] hover:underline cursor-pointer"
                >
                  Use custom SMS code instead
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleConfirmPhoneOtp} className="space-y-2.5">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                aria-label="6-digit SMS OTP code"
                value={phoneOtp}
                onChange={(e) => setPhoneOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Enter 6-digit SMS code"
                className="w-full min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm font-bold tracking-widest text-center text-[#101828] tabular-nums"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={phoneBusy}
                  onClick={() => {
                    setPhoneVerificationId("");
                    setPhoneOtp("");
                    setPhoneError("");
                  }}
                  className="min-h-[44px] px-4 rounded-2xl border border-gray-200 bg-white text-xs font-bold text-[#374151] cursor-pointer"
                >
                  Change Number
                </button>
                <button
                  type="submit"
                  disabled={phoneBusy}
                  className="flex-1 min-h-[44px] rounded-2xl jaanify-pink-btn text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {phoneBusy ? "Confirming…" : "Verify & Link Phone"}
                </button>
              </div>
            </form>
          )}

          {!isPhoneVerified &&
            phoneMethod === "custom" &&
            customConfig &&
            !customConfig.phoneConfigured && (
              <p className="text-[11px] text-[#6A7282] bg-[#FFF8FB] border border-pink-100 rounded-xl px-3 py-2 leading-relaxed">
                SMS delivery setup needed: add Twilio (<span className="font-semibold text-[#374151]">TWILIO_ACCOUNT_SID</span>, <span className="font-semibold text-[#374151]">TWILIO_AUTH_TOKEN</span>, <span className="font-semibold text-[#374151]">TWILIO_FROM_NUMBER</span>) or <span className="font-semibold text-[#374151]">SMS_GATEWAY_URL</span> in server secrets.
              </p>
            )}

          {phoneError && (
            <p role="alert" className="text-xs font-semibold text-[#9F1239]">
              {phoneError}
            </p>
          )}
          {phoneNotice && (
            <p role="status" className="text-xs font-semibold text-[#166534]">
              {phoneNotice}
            </p>
          )}
        </section>

        {/* 3. ADMIN-REVIEWED KYC IDENTITY VERIFICATION */}
        <section className="jaanify-card rounded-[28px] p-5 sm:p-6 space-y-5 text-center">
          <div className="flex items-center justify-between text-left gap-2">
            <div>
              <h2 className="text-[15px] font-black text-[#101828]">KYC Identity Verification</h2>
              <p className="text-xs text-[#6A7282]">
                Reviewed manually by Jaanify Admin before badge activation
              </p>
            </div>
            <Lock className="h-4 w-4 text-[#F472B6] shrink-0" aria-hidden="true" />
          </div>

          {!showWizard && kycStatus === "verified" && (
            <div className="space-y-4 py-2">
              <div className="mx-auto h-14 w-14 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-[20px] font-black text-[#101828]">Identity Verified</h3>
                <p className="text-[13px] text-[#6A7282] leading-relaxed">
                  Approved by Admin. Your verified KYC badge is active on your Jaanify profile.
                </p>
                {verification?.reviewNote && (
                  <p className="text-xs font-semibold text-[#15803D]">
                    Note: {verification.reviewNote}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onBack}
                className="w-full min-h-[48px] rounded-2xl jaanify-pink-btn text-white text-sm font-bold cursor-pointer"
              >
                Return to Profile
              </button>
            </div>
          )}

          {!showWizard && kycStatus === "pending" && (
            <div className="space-y-4 py-2" data-testid="kyc-pending-state">
              <div className="mx-auto h-14 w-14 rounded-full bg-[#FEF3C7] text-[#92400E] flex items-center justify-center">
                <Clock className="h-8 w-8" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-[20px] font-black text-[#101828]">Pending Admin Review</h3>
                <p className="text-[13px] text-[#6A7282] leading-relaxed">
                  Your {verification?.idDocType || "ID document"} and live selfie have been
                  submitted. An admin will review and activate your verified badge shortly.
                </p>
              </div>
              {verification?.idDocPreview && verification?.selfiePreview && (
                <div className="grid grid-cols-2 gap-3 text-left">
                  <div className="rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2 space-y-1">
                    <img
                      src={verification.idDocPreview}
                      alt="Submitted ID document"
                      className="h-24 w-full rounded-xl object-cover"
                    />
                    <p className="text-[11px] font-bold text-[#374151]">{verification.idDocType}</p>
                  </div>
                  <div className="rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2 space-y-1">
                    <img
                      src={verification.selfiePreview}
                      alt="Submitted selfie"
                      className="h-24 w-full rounded-xl object-cover"
                    />
                    <p className="text-[11px] font-bold text-[#374151]">Live Selfie</p>
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setResubmitMode(true);
                }}
                className="w-full min-h-[44px] rounded-2xl border border-pink-200 bg-[#FFF8FB] text-[#C4005C] text-xs font-bold cursor-pointer"
              >
                Replace Documents
              </button>
            </div>
          )}

          {!showWizard && kycStatus === "rejected" && (
            <div className="space-y-4 py-2" data-testid="kyc-rejected-state">
              <div className="mx-auto h-14 w-14 rounded-full bg-[#FFE4E6] text-[#9F1239] flex items-center justify-center">
                <AlertCircle className="h-8 w-8" aria-hidden="true" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-[20px] font-black text-[#101828]">Resubmission Needed</h3>
                <p className="text-[13px] text-[#6A7282]">
                  Admin reviewed your previous submission and asked for clearer photos.
                </p>
                {verification?.reviewNote && (
                  <p className="rounded-2xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs font-semibold text-[#9F1239]">
                    Admin Note: {verification.reviewNote}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setResubmitMode(true);
                }}
                className="w-full min-h-[48px] rounded-2xl jaanify-pink-btn text-white text-sm font-bold cursor-pointer"
              >
                Upload New Photos &amp; Resubmit
              </button>
            </div>
          )}

          {showWizard && (
            <>
              <div className="relative flex items-start justify-between px-2 pt-1">
                <div
                  aria-hidden="true"
                  className="absolute left-10 right-10 top-5 h-[2px] bg-[#E5E7EB]"
                />
                {steps.map((s) => {
                  const active = step === s.num;
                  const done = step > s.num;
                  return (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => {
                        if (
                          s.num === 1 ||
                          (s.num === 2 && idDocPreview) ||
                          (s.num === 3 && idDocPreview && selfiePreview)
                        ) {
                          setStep(s.num);
                        }
                      }}
                      className="relative z-10 flex flex-col items-center gap-1.5 cursor-pointer"
                    >
                      <span
                        className={`h-9 w-9 rounded-full flex items-center justify-center text-[13px] font-extrabold transition-colors ${
                          done || active
                            ? "bg-[#E30076] text-white shadow-[0_4px_12px_rgba(227,0,118,0.3)]"
                            : "bg-[#F3F4F6] text-[#9CA3AF] border border-[#E5E7EB]"
                        }`}
                      >
                        {done ? <Check className="h-4 w-4 stroke-[2.6]" aria-hidden="true" /> : s.num}
                      </span>
                      <span
                        className={`text-[11px] font-bold whitespace-nowrap ${
                          active || done ? "text-[#E30076]" : "text-[#9CA3AF]"
                        }`}
                      >
                        {s.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {step === 1 ? (
                <div className="space-y-4">
                  <div className="text-left">
                    <label htmlFor="kyc-doc-type" className="block text-xs font-bold text-[#374151] mb-1">
                      Document Type
                    </label>
                    <select
                      id="kyc-doc-type"
                      value={idDocType}
                      onChange={(e) => setIdDocType(e.target.value)}
                      className="w-full min-h-[44px] rounded-xl border border-gray-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828]"
                    >
                      <option value="CNIC / National ID">CNIC / National ID</option>
                      <option value="Passport">Passport</option>
                      <option value="Driver's License">Driver’s License</option>
                    </select>
                  </div>

                  <input
                    ref={idInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={(e) => void handleFileSelect(e, "id")}
                    className="hidden"
                  />

                  <button
                    type="button"
                    disabled={kycBusy}
                    onClick={() => idInputRef.current?.click()}
                    className="w-full rounded-[24px] border-2 border-dashed border-[#F472B6] bg-[#FFF8FB] hover:bg-[#FFF0F7] px-5 py-7 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {idDocPreview ? (
                      <>
                        <img
                          src={idDocPreview}
                          alt="Uploaded ID document preview"
                          className="max-h-36 rounded-xl object-contain shadow-sm"
                        />
                        <span className="text-xs font-bold text-[#E30076]">
                          Tap to replace ID photo
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="h-14 w-14 rounded-full bg-white shadow-[0_6px_18px_rgba(227,0,118,0.14)] text-[#E30076] flex items-center justify-center">
                          <Camera className="h-6 w-6" aria-hidden="true" />
                        </span>
                        <span className="text-[16px] font-extrabold text-[#E30076]">
                          Upload ID Photo
                        </span>
                        <span className="text-[12px] text-[#6A7282]">
                          Live camera or clear gallery photo
                        </span>
                      </>
                    )}
                  </button>

                  {kycError && (
                    <p role="alert" className="text-xs font-semibold text-[#9F1239]">
                      {kycError}
                    </p>
                  )}

                  {idDocPreview && (
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-full min-h-[48px] rounded-2xl jaanify-pink-btn text-white text-sm font-bold cursor-pointer"
                    >
                      Continue to Selfie
                    </button>
                  )}
                </div>
              ) : step === 2 ? (
                <div className="space-y-4">
                  <input
                    ref={selfieInputRef}
                    type="file"
                    accept="image/*"
                    capture="user"
                    onChange={(e) => void handleFileSelect(e, "selfie")}
                    className="hidden"
                  />

                  <button
                    type="button"
                    disabled={kycBusy}
                    onClick={() => selfieInputRef.current?.click()}
                    className="w-full rounded-[24px] border-2 border-dashed border-[#F472B6] bg-[#FFF8FB] hover:bg-[#FFF0F7] px-5 py-7 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {selfiePreview ? (
                      <>
                        <img
                          src={selfiePreview}
                          alt="Uploaded selfie preview"
                          className="h-32 w-32 rounded-full object-cover shadow-md border-4 border-white"
                        />
                        <span className="text-xs font-bold text-[#E30076]">Tap to retake selfie</span>
                      </>
                    ) : (
                      <>
                        <span className="h-14 w-14 rounded-full bg-white shadow-[0_6px_18px_rgba(227,0,118,0.14)] text-[#E30076] flex items-center justify-center">
                          <Upload className="h-6 w-6" aria-hidden="true" />
                        </span>
                        <span className="text-[16px] font-extrabold text-[#E30076]">
                          Capture Selfie
                        </span>
                        <span className="text-[12px] text-[#6A7282]">
                          Front camera or clear face photo
                        </span>
                      </>
                    )}
                  </button>

                  {kycError && (
                    <p role="alert" className="text-xs font-semibold text-[#9F1239]">
                      {kycError}
                    </p>
                  )}

                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="flex-1 min-h-[46px] rounded-2xl border border-gray-200 bg-white text-sm font-bold text-[#374151] cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={!selfiePreview}
                      onClick={() => setStep(3)}
                      className="flex-1 min-h-[46px] rounded-2xl jaanify-pink-btn text-white text-sm font-bold disabled:opacity-40 cursor-pointer"
                    >
                      Review Match
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-left">
                    <div className="rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2.5 space-y-1.5">
                      <img
                        src={idDocPreview}
                        alt="ID preview"
                        className="h-28 w-full rounded-xl object-cover"
                      />
                      <p className="text-[11px] font-bold text-[#374151]">{idDocType}</p>
                    </div>
                    <div className="rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2.5 space-y-1.5">
                      <img
                        src={selfiePreview}
                        alt="Selfie preview"
                        className="h-28 w-full rounded-xl object-cover"
                      />
                      <p className="text-[11px] font-bold text-[#374151]">Live Selfie</p>
                    </div>
                  </div>

                  {kycError && (
                    <p role="alert" className="text-xs font-semibold text-[#9F1239]">
                      {kycError}
                    </p>
                  )}

                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      disabled={kycBusy}
                      onClick={() => setStep(2)}
                      className="flex-1 min-h-[48px] rounded-2xl border border-gray-200 bg-white text-sm font-bold text-[#374151] cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={kycBusy}
                      onClick={() => void handleSubmitKyc()}
                      className="flex-1 min-h-[48px] rounded-2xl jaanify-pink-btn text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
                    >
                      {kycBusy ? "Submitting…" : "Submit for Admin Review"}
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
