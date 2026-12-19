import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { RELEASE_FLAGS } from "../config/releaseFlags";
import type { AuthUser, JaanifyBackend } from "../couple/backend";
import {
  COUNTRY_DIAL_CODES,
  normalizePhoneNumber,
  validateOtpCode,
  validatePhoneNumber,
} from "../couple/model";
import type { PublicComplianceRoute } from "../play/playCompliance";
import { checkDeviceHasAccount } from "../auth/deviceGuardClient";

type AuthMethod = "phone" | "email";
type EmailMode = "login" | "signup" | "reset";
type PhoneStep = "number" | "otp" | "profile";
type InfoSheet = "privacy" | "support" | null;

interface AuthGateProps {
  backend: JaanifyBackend;
  pendingPhoneUser?: AuthUser | null;
  initialError?: string;
  onClearInitialError?: () => void;
  onOpenPublicRoute?: (route: PublicComplianceRoute) => void;
}

const RECAPTCHA_CONTAINER_ID = "jaanify-recaptcha-container";

const COUNTRY_FLAGS: Record<string, string> = {
  PK: "🇵🇰",
  US: "🇺🇸",
  GB: "🇬🇧",
  AE: "🇦🇪",
  SA: "🇸🇦",
  IN: "🇮🇳",
  CA: "🇨🇦",
  AU: "🇦🇺",
  DE: "🇩🇪",
  FR: "🇫🇷",
  TR: "🇹🇷",
  MY: "🇲🇾",
  ID: "🇮🇩",
  BD: "🇧🇩",
};

export function AuthGate({
  backend,
  pendingPhoneUser = null,
  initialError = "",
  onClearInitialError,
  onOpenPublicRoute,
}: AuthGateProps) {
  const [method, setMethod] = useState<AuthMethod>(
    pendingPhoneUser || RELEASE_FLAGS.enablePhoneAuth ? "phone" : "email"
  );
  const [emailMode, setEmailMode] = useState<EmailMode>("login");
  const [phoneStep, setPhoneStep] = useState<PhoneStep>(pendingPhoneUser ? "profile" : "number");

  // Phone WhatsApp-style state
  const [selectedIso, setSelectedIso] = useState("PK");
  const [localPhone, setLocalPhone] = useState("");
  const [formattedPhone, setFormattedPhone] = useState(pendingPhoneUser?.phoneNumber ?? "");
  const [verificationId, setVerificationId] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [resendSeconds, setResendSeconds] = useState(0);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Post-OTP profile setup (email/password optional)
  const [profileName, setProfileName] = useState("");
  const [addOptionalEmail, setAddOptionalEmail] = useState(false);
  const [optEmail, setOptEmail] = useState("");
  const [optPassword, setOptPassword] = useState("");

  // Email & password state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showOptPassword, setShowOptPassword] = useState(false);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [infoSheet, setInfoSheet] = useState<InfoSheet>(null);
  const [brandFailed, setBrandFailed] = useState(false);

  const selectedCountry =
    COUNTRY_DIAL_CODES.find((c) => c.iso === selectedIso) ?? COUNTRY_DIAL_CODES[0];
  const dialCode = selectedCountry.dial;

  useEffect(() => {
    if (initialError) {
      setError(initialError);
    }
  }, [initialError]);

  useEffect(() => {
    if (pendingPhoneUser) {
      setMethod("phone");
      setPhoneStep("profile");
      setFormattedPhone(pendingPhoneUser.phoneNumber ?? "");
    }
  }, [pendingPhoneUser]);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  const switchMethod = (next: AuthMethod) => {
    if (pendingPhoneUser) return;
    setMethod(next);
    setError("");
    setNotice("");
  };

  const switchEmailMode = (next: EmailMode) => {
    setEmailMode(next);
    setError("");
    setNotice("");
    setPassword("");
  };

  async function handleSendPhoneCode(event?: FormEvent) {
    event?.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");

    const e164 = normalizePhoneNumber(dialCode, localPhone);
    const phoneErr = validatePhoneNumber(e164);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }

    setBusy(true);
    try {
      const verId = await backend.startPhoneSignIn(e164, RECAPTCHA_CONTAINER_ID);
      setFormattedPhone(e164);
      setVerificationId(verId);
      setOtpDigits(["", "", "", "", "", ""]);
      setPhoneStep("otp");
      setResendSeconds(30);
      setNotice(`Verification code sent to ${e164}.`);
      window.setTimeout(() => otpRefs.current[0]?.focus(), 50);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not send SMS code.");
    } finally {
      setBusy(false);
    }
  }

  function handleOtpChange(index: number, raw: string) {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      setOtpDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }
    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split("");
      setOtpDigits((prev) => {
        const next = [...prev];
        chars.forEach((digit, offset) => {
          if (index + offset < 6) next[index + offset] = digit;
        });
        return next;
      });
      const focusIdx = Math.min(5, index + chars.length);
      otpRefs.current[focusIdx]?.focus();
      return;
    }
    setOtpDigits((prev) => {
      const next = [...prev];
      next[index] = clean;
      return next;
    });
    if (index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  }

  function handleOtpKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  }

  function handleOtpPaste(event: ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    event.preventDefault();
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((digit, idx) => {
      next[idx] = digit;
    });
    setOtpDigits(next);
    otpRefs.current[Math.min(5, pasted.length - 1)]?.focus();
  }

  async function handleVerifyOtp(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");

    const code = otpDigits.join("");
    const otpErr = validateOtpCode(code);
    if (otpErr) {
      setError(otpErr);
      return;
    }

    setBusy(true);
    try {
      const result = await backend.verifyPhoneCode(verificationId, code);
      if (result.isNewProfile) {
        setPhoneStep("profile");
        setNotice("Phone verified. Set your name to open Jaanify.");
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not verify the SMS code.");
    } finally {
      setBusy(false);
    }
  }

  async function handleCompletePhoneProfile(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");

    if (!profileName.trim()) {
      setError("Enter your name so your partner recognizes you.");
      return;
    }

    if (addOptionalEmail) {
      if (!optEmail.trim()) {
        setError("Enter an email address or turn off optional email login.");
        return;
      }
      if (optPassword.length < 6) {
        setError("Optional password must be at least 6 characters.");
        return;
      }
    }

    setBusy(true);
    try {
      await backend.completePhoneOnboarding(
        profileName.trim(),
        addOptionalEmail ? optEmail.trim() : "",
        addOptionalEmail ? optPassword : ""
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not complete profile setup.");
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogleSignIn() {
    if (busy) return;
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await backend.signInWithGoogle();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not sign in with Google right now."
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleEmailSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setError("Enter your email address.");
      return;
    }
    if (emailMode === "signup" && !fullName.trim()) {
      setError("Enter your full name.");
      return;
    }
    if (emailMode !== "reset" && password.length < 6) {
      setError("Enter a password with at least 6 characters.");
      return;
    }

    setBusy(true);
    onClearInitialError?.();
    try {
      if (emailMode === "login") {
        await backend.signIn(trimmedEmail, password);
      } else if (emailMode === "signup") {
        if (backend.mode === "firebase") {
          const check = await checkDeviceHasAccount();
          if (check.bound) {
            setError(
              "Only 1 Jaanify account is allowed per device. Please sign in with the account originally created on this phone."
            );
            setBusy(false);
            return;
          }
        }
        await backend.signUp(fullName.trim(), trimmedEmail, password);
      } else {
        await backend.requestPasswordReset(trimmedEmail);
        setNotice("If an account exists for this email, a password reset link has been sent.");
      }
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not complete request. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  const subtitleText =
    method === "phone"
      ? phoneStep === "otp"
        ? `Enter the 6-digit code sent to ${formattedPhone}.`
        : phoneStep === "profile"
          ? "Complete your profile to open Jaanify."
          : "Real connections. Genuine trust."
      : emailMode === "reset"
        ? "Enter your email to reset your password."
        : "Real connections. Genuine trust.";

  return (
    <main className="min-h-[100dvh] jaanify-auth-canvas px-4 py-8 flex flex-col items-center justify-center">
      {/* Crisp Pure-White Card matching ref-signup.png pixel-for-pixel */}
      <section className="w-full max-w-[390px] rounded-[28px] bg-white px-6 py-7 shadow-[0_18px_50px_-12px_rgba(227,0,118,0.14),0_2px_6px_rgba(16,24,40,0.04)]">
        {/* Centered Brand Mark + Bold Black "Jaanify" INSIDE the white card */}
        <div className="flex flex-col items-center text-center mb-5">
          {!brandFailed ? (
            <div className="h-[60px] w-[60px] rounded-[16px] overflow-hidden shadow-[0_6px_18px_rgba(227,0,118,0.28)]">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-10_at_3.14.19_PM_19dccda3.jpeg"
                alt="Jaanify"
                onError={() => setBrandFailed(true)}
                className="h-full w-full object-cover scale-[1.06]"
              />
            </div>
          ) : (
            <div className="h-[60px] w-[60px] rounded-[16px] bg-[#E30076] text-white flex items-center justify-center font-extrabold text-2xl shadow-[0_6px_18px_rgba(227,0,118,0.28)]">
              J
            </div>
          )}
          <h1 className="mt-2.5 text-[28px] font-extrabold tracking-tight text-[#101828] leading-tight">
            Jaanify
          </h1>
          <p className="mt-1 text-[13px] text-[#6A7282]">{subtitleText}</p>
        </div>

        {/* PHONE FLOW: Step 1 (Unified Flag + Dial Code + Number matching ref-signup.png) */}
        {method === "phone" && phoneStep === "number" && (
          <form onSubmit={handleSendPhoneCode} noValidate className="space-y-4">
            <div>
              <label htmlFor="auth-phone" className="block text-[12px] font-bold text-[#1F2937] mb-1.5">
                Phone Number
              </label>
              <div className="flex items-center rounded-xl border border-[#E5E7EB] bg-white focus-within:border-[#E30076] focus-within:ring-2 focus-within:ring-[#E30076]/10 transition-all overflow-hidden">
                <div className="relative flex items-center shrink-0 pl-3 pr-2 py-2.5 border-r border-gray-100">
                  <span className="text-base leading-none mr-1" aria-hidden="true">
                    {COUNTRY_FLAGS[selectedCountry.iso] ?? "🌐"}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#6A7282] pointer-events-none" aria-hidden="true" />
                  <select
                    id="auth-country"
                    aria-label="Country dial code"
                    value={selectedIso}
                    onChange={(e) => setSelectedIso(e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  >
                    {COUNTRY_DIAL_CODES.map((c) => (
                      <option key={`${c.iso}-${c.dial}`} value={c.iso}>
                        {c.name} ({c.dial})
                      </option>
                    ))}
                  </select>
                </div>

                <span
                  aria-hidden="true"
                  className="pl-3 pr-1.5 text-[14px] font-medium text-[#101828] shrink-0 select-none"
                >
                  {dialCode}
                </span>

                <input
                  id="auth-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={localPhone}
                  onChange={(e) => {
                    setLocalPhone(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="300 1234567"
                  className="flex-1 min-w-0 min-h-[46px] bg-transparent pr-3.5 py-2.5 text-[14px] text-[#101828] placeholder:text-[#9CA3AF] focus:outline-none"
                />
              </div>
            </div>

            {/* Sign-in Method Outlined Toggle Buttons (matching ref-signup.png Male / Female style) */}
            {RELEASE_FLAGS.enablePhoneAuth && !pendingPhoneUser && (
              <div>
                <p className="block text-[12px] font-bold text-[#1F2937] mb-1.5">Sign-In Method</p>
                <div
                  role="tablist"
                  aria-label="Choose sign-in method"
                  className="grid grid-cols-2 gap-3"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={method === "phone"}
                    onClick={() => switchMethod("phone")}
                    className="min-h-[44px] rounded-xl border-[1.5px] border-[#E30076] bg-white text-[#E30076] text-[13px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Phone SMS
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={false}
                    onClick={() => switchMethod("email")}
                    className="min-h-[44px] rounded-xl border border-[#E5E7EB] bg-white text-[#374151] hover:border-gray-300 text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Mail className="h-4 w-4 text-[#4B5563]" aria-hidden="true" />
                    Email
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[48px] rounded-xl jaanify-pink-btn text-white font-bold text-[15px] transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
            >
              {busy ? "Sending SMS code…" : "Send Verification Code"}
            </button>

            <div className="relative flex items-center py-0.5">
              <div className="flex-1 border-t border-gray-200" />
              <span className="px-2.5 text-[11px] font-semibold uppercase tracking-wide text-[#9CA3AF]">
                or
              </span>
              <div className="flex-1 border-t border-gray-200" />
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleGoogleSignIn()}
              data-testid="google-signin-btn"
              className="w-full min-h-[46px] rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#1F2937] font-bold text-[14px] inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 cursor-pointer shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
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
              <span>Continue with Google</span>
            </button>
          </form>
        )}

        {/* PHONE FLOW: Step 2 (6-Digit OTP Verification) */}
        {method === "phone" && phoneStep === "otp" && (
          <form onSubmit={handleVerifyOtp} noValidate className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[#6A7282] bg-[#FFF5FA] border border-pink-100 rounded-xl px-3.5 py-2.5">
              <span className="font-mono font-bold text-[#101828]">{formattedPhone}</span>
              <button
                type="button"
                onClick={() => {
                  setPhoneStep("number");
                  setError("");
                  setNotice("");
                }}
                className="font-bold text-[#E30076] hover:underline py-0.5 cursor-pointer"
              >
                Change
              </button>
            </div>

            <fieldset>
              <legend className="block text-[12px] font-bold text-[#1F2937] mb-2 text-center">
                Enter 6-Digit Code
              </legend>
              <div className="grid grid-cols-6 gap-2">
                {otpDigits.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => {
                      otpRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    maxLength={6}
                    aria-label={`Verification code digit ${index + 1}`}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={handleOtpPaste}
                    className="min-h-[48px] w-full rounded-xl jaanify-input text-center font-mono text-lg font-bold"
                  />
                ))}
              </div>
            </fieldset>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239]"
              >
                {error}
              </p>
            )}

            {notice && (
              <p
                role="status"
                className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-3.5 py-2.5 text-xs text-[#166534]"
              >
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[48px] rounded-xl jaanify-pink-btn text-white font-bold text-[15px] transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
            >
              {busy ? "Verifying…" : "Verify & Continue"}
            </button>

            <div className="text-center">
              <button
                type="button"
                disabled={busy || resendSeconds > 0}
                onClick={() => void handleSendPhoneCode()}
                className="text-xs font-bold text-[#E30076] hover:underline disabled:text-[#9CA3AF] disabled:no-underline py-1 cursor-pointer tabular-nums"
              >
                {resendSeconds > 0
                  ? `Resend SMS code in ${resendSeconds}s`
                  : "Didn’t get the SMS? Resend code"}
              </button>
            </div>
          </form>
        )}

        {/* PHONE FLOW: Step 3 (Profile Name + Optional Email & Password) */}
        {method === "phone" && phoneStep === "profile" && (
          <form onSubmit={handleCompletePhoneProfile} noValidate className="space-y-4">
            <div className="flex items-center gap-2 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-3.5 py-2.5 text-xs font-semibold text-[#166534]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Verified: {formattedPhone || "Phone account"}</span>
            </div>

            <div>
              <label htmlFor="onboarding-name" className="block text-[12px] font-bold text-[#1F2937] mb-1.5">
                Full Name
              </label>
              <input
                id="onboarding-name"
                type="text"
                autoComplete="name"
                required
                maxLength={100}
                value={profileName}
                onChange={(e) => {
                  setProfileName(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Enter your full name"
                className="w-full min-h-[46px] rounded-xl jaanify-input px-3.5 py-2.5 text-[14px]"
              />
            </div>

            <div className="rounded-xl bg-[#FFF8FC] border border-pink-100 p-3.5 space-y-3">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addOptionalEmail}
                  onChange={(e) => {
                    setAddOptionalEmail(e.target.checked);
                    if (error) setError("");
                  }}
                  className="mt-0.5 h-4 w-4 accent-[#E30076] shrink-0"
                />
                <div>
                  <span className="block text-xs font-bold text-[#101828]">
                    Add email &amp; password (optional)
                  </span>
                  <span className="block text-[11px] text-[#6A7282] mt-0.5">
                    Leave unchecked for phone-only login, or add an optional backup email.
                  </span>
                </div>
              </label>

              {addOptionalEmail && (
                <div className="space-y-3 pt-2 border-t border-pink-100">
                  <div>
                    <label htmlFor="opt-email" className="block text-[12px] font-bold text-[#1F2937] mb-1">
                      Email Address
                    </label>
                    <input
                      id="opt-email"
                      type="email"
                      autoComplete="email"
                      value={optEmail}
                      onChange={(e) => setOptEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full min-h-[44px] rounded-xl jaanify-input px-3.5 py-2 text-[14px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="opt-password" className="block text-[12px] font-bold text-[#1F2937] mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="opt-password"
                        type={showOptPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={optPassword}
                        onChange={(e) => setOptPassword(e.target.value)}
                        placeholder="Create a password (min 6 chars)"
                        className="w-full min-h-[44px] rounded-xl jaanify-input pl-3.5 pr-11 py-2 text-[14px]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowOptPassword((prev) => !prev)}
                        aria-label={showOptPassword ? "Hide password" : "Show password"}
                        aria-pressed={showOptPassword}
                        className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg text-[#6A7282] hover:text-[#E30076] hover:bg-pink-50 flex items-center justify-center transition-colors cursor-pointer"
                      >
                        {showOptPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239]"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[48px] rounded-xl jaanify-pink-btn text-white font-bold text-[15px] transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
            >
              {busy ? "Saving profile…" : "Finish & Open Jaanify"}
            </button>
          </form>
        )}

        {/* GOOGLE + OPTIONAL EMAIL & PASSWORD FLOW */}
        {method === "email" && (
          <form onSubmit={handleEmailSubmit} noValidate className="space-y-3.5">
            {emailMode !== "reset" && (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleGoogleSignIn()}
                  data-testid="google-signin-email-btn"
                  className="w-full min-h-[46px] rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#1F2937] font-bold text-[14px] inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 cursor-pointer shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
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
                  <span>Continue with Google</span>
                </button>
                <div className="relative flex items-center py-0.5">
                  <div className="flex-1 border-t border-gray-200" />
                  <span className="px-2.5 text-[11px] font-semibold text-[#9CA3AF]">
                    or use email &amp; password
                  </span>
                  <div className="flex-1 border-t border-gray-200" />
                </div>
              </>
            )}

            {emailMode === "signup" && (
              <div>
                <label htmlFor="auth-fullname" className="block text-[12px] font-bold text-[#1F2937] mb-1.5">
                  Full Name
                </label>
                <input
                  id="auth-fullname"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full min-h-[46px] rounded-xl jaanify-input px-3.5 py-2.5 text-[14px]"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-[12px] font-bold text-[#1F2937] mb-1.5">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full min-h-[46px] rounded-xl jaanify-input px-3.5 py-2.5 text-[14px]"
              />
            </div>

            {emailMode !== "reset" && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="auth-password" className="block text-[12px] font-bold text-[#1F2937]">
                    Password
                  </label>
                  {emailMode === "login" && (
                    <button
                      type="button"
                      onClick={() => switchEmailMode("reset")}
                      className="text-[11px] font-bold text-[#E30076] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={emailMode === "signup" ? "new-password" : "current-password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={
                      emailMode === "signup" ? "Create a password (min 6 chars)" : "Enter your password"
                    }
                    className="w-full min-h-[46px] rounded-xl jaanify-input pl-3.5 pr-11 py-2.5 text-[14px]"
                  />
                  <button
                    type="button"
                    data-testid="toggle-password-visibility"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg text-[#6A7282] hover:text-[#E30076] hover:bg-pink-50 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Sign-in Method Outlined Toggle Buttons */}
            {RELEASE_FLAGS.enablePhoneAuth && !pendingPhoneUser && emailMode !== "reset" && (
              <div>
                <p className="block text-[12px] font-bold text-[#1F2937] mb-1.5">Sign-In Method</p>
                <div
                  role="tablist"
                  aria-label="Choose sign-in method"
                  className="grid grid-cols-2 gap-3"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={false}
                    onClick={() => switchMethod("phone")}
                    className="min-h-[44px] rounded-xl border border-[#E5E7EB] bg-white text-[#374151] hover:border-gray-300 text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Phone className="h-4 w-4 text-[#4B5563]" aria-hidden="true" />
                    Phone SMS
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={true}
                    onClick={() => switchMethod("email")}
                    className="min-h-[44px] rounded-xl border-[1.5px] border-[#E30076] bg-white text-[#E30076] text-[13px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Mail className="h-4 w-4" aria-hidden="true" />
                    Email
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239]"
              >
                {error}
              </p>
            )}

            {notice && (
              <p
                role="status"
                className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-3.5 py-2.5 text-xs text-[#166534]"
              >
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[48px] rounded-xl jaanify-pink-btn text-white font-bold text-[15px] transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
            >
              {busy
                ? "Please wait…"
                : emailMode === "login"
                  ? "Log In"
                  : emailMode === "signup"
                    ? "Create Account"
                    : "Send Reset Link"}
            </button>

            {emailMode === "reset" ? (
              <button
                type="button"
                onClick={() => switchEmailMode("login")}
                className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-xs font-bold text-[#374151] flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to log in
              </button>
            ) : (
              <div className="text-center pt-0.5">
                <button
                  type="button"
                  onClick={() => switchEmailMode(emailMode === "login" ? "signup" : "login")}
                  className="text-xs font-semibold text-[#6A7282] hover:text-[#E30076] cursor-pointer"
                >
                  {emailMode === "login" ? (
                    <>
                      New to Jaanify? <span className="font-bold text-[#E30076]">Create Account</span>
                    </>
                  ) : (
                    <>
                      Already have an account? <span className="font-bold text-[#E30076]">Log In</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </form>
        )}

        {/* Invisible reCAPTCHA mount for Firebase Phone Auth */}
        <div id={RECAPTCHA_CONTAINER_ID} aria-hidden="true" />

        {/* Footer matching ref-signup.png bottom trust line */}
        <div className="mt-5 flex flex-col items-center gap-2 text-center">
          <div className="inline-flex items-start justify-center gap-1.5 text-[11px] leading-snug text-[#9CA3AF] max-w-[280px]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#E30076] shrink-0 mt-0.5" aria-hidden="true" />
            <span>18+ only · By continuing, you agree to our Terms &amp; Privacy Policy.</span>
          </div>
          <div className="flex flex-col items-center gap-1 text-[11px] text-[#6A7282]">
            <div className="flex items-center justify-center gap-2.5">
              {onOpenPublicRoute && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenPublicRoute("terms_of_service")}
                    className="hover:text-[#E30076] font-medium cursor-pointer"
                  >
                    Terms
                  </button>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <button
                type="button"
                onClick={() =>
                  onOpenPublicRoute ? onOpenPublicRoute("privacy_policy") : setInfoSheet("privacy")
                }
                className="hover:text-[#E30076] font-medium cursor-pointer"
              >
                Privacy Policy
              </button>
              {onOpenPublicRoute && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => onOpenPublicRoute("payment_policy")}
                    className="hover:text-[#E30076] font-medium cursor-pointer"
                  >
                    Payment Policy
                  </button>
                </>
              )}
            </div>
            <div className="flex items-center justify-center gap-2.5">
              {onOpenPublicRoute && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenPublicRoute("delete_account")}
                    className="hover:text-[#E30076] font-medium cursor-pointer"
                  >
                    Delete Account
                  </button>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <button
                type="button"
                onClick={() => setInfoSheet("support")}
                className="hover:text-[#E30076] font-medium cursor-pointer"
              >
                Support
              </button>
            </div>
          </div>
        </div>
      </section>

      {infoSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-info-title"
          className="fixed inset-0 z-50 bg-[#101828]/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-4"
          onClick={() => setInfoSheet(null)}
        >
          <div
            className="w-full max-w-md rounded-[26px] bg-white p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="auth-info-title" className="text-lg font-extrabold text-[#101828]">
              {infoSheet === "privacy" ? "Jaanify Privacy Summary" : "Help & Support"}
            </h2>
            {infoSheet === "privacy" ? (
              <div className="space-y-2.5 text-sm text-[#4B5563] leading-relaxed">
                <p>
                  Jaanify requires Firebase Authentication (via phone SMS verification or optional
                  email and password) so every account has a verified identity before opening chats
                  or Partner Hub.
                </p>
                <p>
                  Your private reminders and unshared profile details are readable only by you.
                  Shared messages and Couple Space entries open only after both partners accept an
                  invitation, and access ends immediately if either partner disconnects.
                </p>
                <p>
                  You can permanently delete your account and personal records at any time from
                  Settings → Account Settings → Delete Account.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 text-sm text-[#4B5563] leading-relaxed">
                <p>Need help verifying your phone number, resetting your password, or pairing?</p>
                <p>
                  Use phone SMS verification or Google Sign-In for quick access, or contact Jaanify
                  Support at{" "}
                  <a href="mailto:info@jaanify.com" className="font-bold text-[#E30076] underline">
                    info@jaanify.com
                  </a>{" "}
                  (alternate:{" "}
                  <a href="mailto:linksay01@yahoo.com" className="font-semibold text-[#E30076] underline">
                    linksay01@yahoo.com
                  </a>
                  ).
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setInfoSheet(null)}
              className="w-full min-h-[44px] rounded-xl jaanify-pink-btn text-white text-sm font-bold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
