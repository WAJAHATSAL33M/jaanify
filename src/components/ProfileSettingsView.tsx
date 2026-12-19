import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Briefcase,
  Cake,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crown,
  Eye,
  Globe,
  Heart,
  HelpCircle,
  ImagePlus,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  User,
  Users,
} from "lucide-react";
import {
  PREFERENCE_CATEGORIES,
  PROFILE_DEFAULTS,
  parsePreferences,
  serializePreferences,
  validateProfile,
  validateSupportTicket,
  type CoupleProfile,
  type PairingState,
  type PreferenceItem,
  type UserPrivacySettings,
  type VerificationRecord,
} from "../couple/model";
import type { AuthUser } from "../couple/backend";
import { compressImageFileToDataUrl } from "../utils/imageUpload";
import { UserAvatar } from "./UserAvatar";

export type ProfileSubTab = "profile" | "preferences" | "privacy" | "support";

interface ProfileSettingsViewProps {
  user: AuthUser;
  profile: CoupleProfile | null;
  partnerProfile: CoupleProfile | null;
  pairing: PairingState;
  verification: VerificationRecord | null;
  privacySettings: UserPrivacySettings;
  hasPremium: boolean;
  contactsCount: number;
  remindersCount: number;
  activeCoupleId: string | null;
  initialSubTab?: ProfileSubTab;
  onBack?: () => void;
  onOpenSettings?: (panel?: "root" | "edit_profile" | "visibility") => void;
  onOpenPartnerHub: () => void;
  onOpenVerification: () => void;
  onOpenPremium: () => void;
  onSaveProfile: (profile: CoupleProfile) => Promise<void>;
  onSubmitSupport: (category: string, subject: string, message: string) => Promise<void>;
  onLogout: () => Promise<void>;
}

export function ProfileSettingsView({
  user,
  profile,
  partnerProfile,
  pairing,
  verification,
  privacySettings,
  hasPremium,
  contactsCount,
  remindersCount,
  initialSubTab = "profile",
  onBack,
  onOpenSettings,
  onOpenPartnerHub,
  onOpenVerification,
  onOpenPremium,
  onSaveProfile,
  onSubmitSupport,
  onLogout,
}: ProfileSettingsViewProps) {
  const [subTab, setSubTab] = useState<ProfileSubTab>(initialSubTab);
  const [form, setForm] = useState<CoupleProfile>(
    profile ?? { ...PROFILE_DEFAULTS, name: user.displayName }
  );
  const [uploadingPhoto, setUploadingPhoto] = useState<"avatar" | "cover" | null>(null);
  const [photoNotice, setPhotoNotice] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [copiedHandle, setCopiedHandle] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  // Preferences state (used when opened via Settings -> App & Partner Preferences)
  const [prefKind, setPrefKind] = useState<"Like" | "Dislike">("Like");
  const [prefCategory, setPrefCategory] = useState<string>(PREFERENCE_CATEGORIES[0]);
  const [prefText, setPrefText] = useState("");
  const [prefSaving, setPrefSaving] = useState(false);
  const [prefError, setPrefError] = useState("");

  // Support ticket state
  const [ticketCategory, setTicketCategory] = useState("Account");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketSending, setTicketSending] = useState(false);
  const [ticketError, setTicketError] = useState("");
  const [ticketNotice, setTicketNotice] = useState("");

  const hasPhoneProvider = user.providers.includes("phone") || Boolean(user.phoneNumber);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  useEffect(() => {
    if (profile) {
      setForm(profile);
    } else {
      setForm({ ...PROFILE_DEFAULTS, name: user.displayName });
    }
  }, [profile, user.displayName]);

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>, target: "avatar" | "cover") {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoError("");
    setPhotoNotice("");
    setUploadingPhoto(target);
    const previousForm = form;
    try {
      const dataUrl = await compressImageFileToDataUrl(
        file,
        target === "avatar"
          ? { maxWidth: 360, maxHeight: 360, quality: 0.8, maxChars: 140_000 }
          : { maxWidth: 960, maxHeight: 440, quality: 0.78, maxChars: 220_000 }
      );
      const updated: CoupleProfile =
        target === "avatar" ? { ...form, photo: dataUrl } : { ...form, coverPhoto: dataUrl };
      setForm(updated);
      await onSaveProfile(updated);
      setPhotoNotice(
        target === "avatar" ? "Profile photo updated." : "Background cover image updated."
      );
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
      setTimeout(() => setCopiedHandle(false), 2000);
    } catch {
      setCopiedHandle(false);
    }
  }

  const preferences = parsePreferences(form.preferences);

  async function handleAddPreference(event: FormEvent) {
    event.preventDefault();
    const clean = prefText.trim();
    if (!clean) {
      setPrefError("Enter something you like or dislike.");
      return;
    }
    const next: PreferenceItem[] = [
      ...preferences,
      { kind: prefKind, category: prefCategory, text: clean.slice(0, 180) },
    ];
    const updatedProfile: CoupleProfile = {
      ...form,
      preferences: serializePreferences(next),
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

  async function handleRemovePreference(index: number) {
    const next = preferences.filter((_, idx) => idx !== index);
    const updatedProfile: CoupleProfile = {
      ...form,
      preferences: serializePreferences(next),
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

  async function handleSupportSubmit(event: FormEvent) {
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
  const partnerName =
    partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : "Your Partner";
  const isKycVerified = verification?.status === "verified";

  const resolvedPhone = form.phone?.trim() || user.phoneNumber || "";
  const resolvedEmail = form.email?.trim() || user.email || "";

  const visibleInfoRows: Array<{
    id: string;
    label: string;
    value: string;
    icon: typeof Phone;
  }> = [];

  if (privacySettings.showPhoneOnProfile && resolvedPhone) {
    visibleInfoRows.push({ id: "phone", label: "Phone", value: resolvedPhone, icon: Phone });
  }
  if (privacySettings.showEmailOnProfile && resolvedEmail) {
    visibleInfoRows.push({ id: "email", label: "Email", value: resolvedEmail, icon: Mail });
  }
  if (privacySettings.showCityOnProfile && form.city?.trim()) {
    visibleInfoRows.push({ id: "city", label: "Location", value: form.city.trim(), icon: MapPin });
  }
  if (privacySettings.showOccupationOnProfile && form.occupation?.trim()) {
    visibleInfoRows.push({
      id: "occupation",
      label: "Work",
      value: form.occupation.trim(),
      icon: Briefcase,
    });
  }
  if (privacySettings.showBirthdayOnProfile && form.birthday?.trim()) {
    visibleInfoRows.push({
      id: "birthday",
      label: "Birthday",
      value: form.birthday.trim(),
      icon: Cake,
    });
  }
  if (form.website?.trim()) {
    visibleInfoRows.push({
      id: "website",
      label: "Website",
      value: form.website.trim(),
      icon: Globe,
    });
  }

  const favoriteChips = privacySettings.showFavoritesOnProfile
    ? [
        form.food ? `Food: ${form.food}` : "",
        form.color ? `Color: ${form.color}` : "",
        form.music ? `Music: ${form.music}` : "",
        form.places ? `Places: ${form.places}` : "",
        form.hobbies ? `Hobbies: ${form.hobbies}` : "",
      ].filter(Boolean)
    : [];

  return (
    <div className="px-4 sm:px-6 pt-3 pb-6 space-y-4">
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handlePhotoUpload(e, "avatar")}
        className="hidden"
      />
      <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handlePhotoUpload(e, "cover")}
        className="hidden"
      />

      {/* Top Bar */}
      <header className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (subTab !== "profile") {
              setSubTab("profile");
            } else if (onBack) {
              onBack();
            }
          }}
          aria-label={subTab !== "profile" ? "Back to profile" : "Back to chats"}
          className="h-10 w-10 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#101828] hover:text-[#E30076] flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <h1 className="text-[20px] font-black tracking-tight text-[#101828]">
          {subTab === "preferences"
            ? "Likes & Dislikes"
            : subTab === "privacy"
              ? "Privacy Policy"
              : subTab === "support"
                ? "Help & Support"
                : "My Profile"}
        </h1>

        <button
          type="button"
          onClick={() => (onOpenSettings ? onOpenSettings("root") : void onLogout())}
          aria-label="Open settings"
          className="h-10 w-10 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#101828] hover:text-[#E30076] flex items-center justify-center transition-colors cursor-pointer"
        >
          <Settings className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      {/* Main Reliable Profile View */}
      {subTab === "profile" && (
        <div className="space-y-4">
          {/* Hero Profile Cover Card */}
          <section className="jaanify-card rounded-[28px] overflow-hidden">
            <div className="relative h-36 w-full">
              <img
                src={form.coverPhoto || "/jaanify/couple-cover.jpg"}
                alt="Profile background cover"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#E30076]/10 to-[#FCE7F3]/35 pointer-events-none" />
              <button
                type="button"
                disabled={uploadingPhoto !== null}
                onClick={() => coverInputRef.current?.click()}
                aria-label="Change background cover image"
                className="absolute top-3 right-3 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-sm text-white px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                {uploadingPhoto === "cover" ? "Uploading…" : "Edit Cover"}
              </button>
            </div>

            <div className="px-5 pb-5 text-center">
              <div className="relative -mt-14 inline-flex">
                <UserAvatar name={displayName} photoUrl={form.photo} size="xl" />
                <button
                  type="button"
                  disabled={uploadingPhoto !== null}
                  aria-label="Upload profile photo"
                  onClick={() => avatarInputRef.current?.click()}
                  className="absolute bottom-0.5 right-0.5 h-8 w-8 rounded-full bg-[#C4005C] hover:bg-[#9D174D] border-2 border-white text-white shadow-sm flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-center gap-1.5">
                <h2 className="text-[22px] font-black text-[#101828]">{displayName}</h2>
                <ShieldCheck
                  className={`h-5 w-5 shrink-0 ${isKycVerified ? "text-[#E30076]" : "text-[#D1D5DB]"}`}
                  aria-hidden="true"
                />
              </div>

              <div className="mt-1 flex items-center justify-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-[#6A7282] select-all">
                  {form.username ? `@${form.username}` : user.uid}
                </span>
                <button
                  type="button"
                  onClick={copyHandleOrId}
                  className="rounded-md bg-[#FFE4F1] hover:bg-[#FBCFE8] px-2.5 py-0.5 text-[11px] font-bold text-[#C4005C] inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  {copiedHandle ? (
                    <Check className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                  {copiedHandle ? "Copied" : "Copy"}
                </button>
              </div>

              {privacySettings.showBioOnProfile && (
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F7] px-4 py-1.5 text-xs font-bold text-[#E00078]">
                  <span>{form.bio?.trim() || "Life is better together"}</span>
                </div>
              )}

              {(photoError || photoNotice) && (
                <p
                  role={photoError ? "alert" : "status"}
                  className={`mt-2 text-xs font-semibold ${
                    photoError ? "text-[#9F1239]" : "text-[#166534]"
                  }`}
                >
                  {photoError || photoNotice}
                </p>
              )}

              {/* Quick Action Buttons: Edit Profile & Visibility (in Settings) */}
              {onOpenSettings && (
                <div className="mt-4 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenSettings("edit_profile")}
                    className="min-h-[38px] px-4 rounded-full jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSettings("visibility")}
                    className="min-h-[38px] px-3.5 rounded-full border border-pink-200 bg-[#FFF5FA] hover:bg-[#FCE7F3] text-[#C4005C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    Visibility
                  </button>
                </div>
              )}

              {/* 3-Column Stats */}
              <div className="mt-5 pt-4 border-t border-[#F7DFEC] grid grid-cols-3 divide-x divide-[#F7DFEC]">
                <div className="px-2">
                  <Users className="h-4 w-4 text-[#E00078] mx-auto" aria-hidden="true" />
                  <p className="mt-1 text-sm font-extrabold text-[#1D1520] tabular-nums">
                    {privacySettings.showContactsCount ? contactsCount : "Hidden"}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A7180]">
                    CONTACTS
                  </p>
                </div>
                <div className="px-2">
                  <Heart className="h-4 w-4 text-[#E00078] mx-auto" aria-hidden="true" />
                  <p className="mt-1 text-sm font-extrabold text-[#1D1520]">
                    {pairing.status === "connected"
                      ? "Paired"
                      : pairing.status === "invitation_pending"
                        ? "Pending"
                        : "Solo"}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A7180]">
                    PARTNER
                  </p>
                </div>
                <div className="px-2">
                  <ShieldCheck className="h-4 w-4 text-[#E00078] mx-auto" aria-hidden="true" />
                  <p className="mt-1 text-sm font-extrabold text-[#1D1520]">
                    {isKycVerified ? "Verified" : hasPhoneProvider ? "Phone" : "Active"}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#7A7180]">
                    STATUS
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Reliable About & Profile Details Card (controlled by Settings -> Profile Visibility) */}
          <section
            data-testid="profile-about-card"
            className="jaanify-card rounded-[24px] p-4 sm:p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[14px] font-extrabold text-[#101828]">About &amp; Details</h3>
              {onOpenSettings && (
                <button
                  type="button"
                  onClick={() => onOpenSettings("visibility")}
                  className="text-[11px] font-bold text-[#E30076] hover:underline cursor-pointer"
                >
                  Choose what’s visible
                </button>
              )}
            </div>

            {visibleInfoRows.length === 0 && favoriteChips.length === 0 ? (
              <p className="text-xs text-[#6A7282] py-2">
                All profile details are currently hidden. Open Settings → Profile Visibility to show
                your information.
              </p>
            ) : (
              <>
                {visibleInfoRows.length > 0 && (
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {visibleInfoRows.map((row) => {
                      const Icon = row.icon;
                      return (
                        <div
                          key={row.id}
                          className="rounded-2xl bg-[#FFF8FB] border border-pink-100/80 px-3.5 py-2.5 flex items-center gap-3 min-w-0"
                        >
                          <div className="h-8 w-8 rounded-xl bg-[#FFEAF4] text-[#E30076] flex items-center justify-center shrink-0">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <dt className="text-[10.5px] font-bold uppercase tracking-wider text-[#8C6A7B]">
                              {row.label}
                            </dt>
                            <dd className="text-[13px] font-bold text-[#101828] truncate">
                              {row.value}
                            </dd>
                          </div>
                        </div>
                      );
                    })}
                  </dl>
                )}

                {favoriteChips.length > 0 && (
                  <div className="pt-1 space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#8C6A7B]">
                      <Sparkles className="h-3.5 w-3.5 text-[#E30076]" aria-hidden="true" />
                      <span>Favorites &amp; Interests</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {favoriteChips.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-full bg-[#FFF0F7] border border-pink-100 px-3 py-1 text-xs font-semibold text-[#4A3B45]"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </section>

          {/* MY PARTNER Card (respecting showPartnerOnProfile) */}
          {privacySettings.showPartnerOnProfile && (
            <button
              type="button"
              onClick={onOpenPartnerHub}
              className="w-full jaanify-card rounded-[24px] p-4 flex items-center justify-between gap-3 text-left hover:border-[#F0A4CD] transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                {pairing.status === "connected" ? (
                  <UserAvatar
                    name={partnerName}
                    photoUrl={partnerProfile?.shared ? partnerProfile.photo : ""}
                    size="md"
                    tone="rose"
                    ring={false}
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-[#FCE7F3] text-[#E00078] flex items-center justify-center shrink-0">
                    <Heart className="h-5 w-5" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wide text-[#E00078]">
                    MY PARTNER ♥
                  </p>
                  <p className="text-[15px] font-extrabold text-[#1D1520] truncate">
                    {pairing.status === "connected"
                      ? partnerName
                      : pairing.status === "invitation_pending"
                        ? "Invitation pending"
                        : "Not connected yet"}
                  </p>
                  {pairing.status === "connected" ? (
                    <span className="mt-1 inline-flex rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                      Verified Couple
                    </span>
                  ) : (
                    <span className="text-xs text-[#6B6270]">Invite partner to connect</span>
                  )}
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-[#9A90A0] shrink-0" aria-hidden="true" />
            </button>
          )}

          {/* Jaanify Premium Plan Card */}
          <button
            type="button"
            onClick={onOpenPremium}
            className="w-full jaanify-card rounded-[24px] p-4 flex items-center justify-between gap-3 text-left hover:border-[#F0A4CD] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-[#FCE7F3] to-[#F5C2DC] text-[#C4005C] flex items-center justify-center shrink-0">
                <Crown className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-[14px] font-extrabold text-[#101828]">Jaanify Premium Plan</p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      hasPremium
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-[#FFEAF4] text-[#C4005C]"
                    }`}
                  >
                    {hasPremium ? "Active" : "Locked"}
                  </span>
                </div>
                <p className="text-xs text-[#6A7282] mt-0.5 truncate">
                  {hasPremium
                    ? "Partner features unlocked · Manage"
                    : "Upgrade to unlock couple space"}
                </p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-[#9A90A0] shrink-0" aria-hidden="true" />
          </button>

          {/* Trust & KYC Verification Card */}
          <button
            type="button"
            onClick={onOpenVerification}
            className="w-full jaanify-card rounded-[24px] p-4 sm:p-5 space-y-3 text-left hover:border-[#F0A4CD] transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#E30076]" aria-hidden="true" />
                <h3 className="text-[14px] font-extrabold text-[#101828]">Trust &amp; KYC Verification</h3>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  verification?.status === "verified"
                    ? "bg-[#DCFCE7] text-[#008138]"
                    : verification?.status === "pending"
                      ? "bg-[#FEF3C7] text-[#92400E]"
                      : verification?.status === "rejected"
                        ? "bg-[#FFE4E6] text-[#9F1239]"
                        : "bg-[#F3F4F6] text-[#4B5563]"
                }`}
              >
                {verification?.status === "verified"
                  ? "Verified"
                  : verification?.status === "pending"
                    ? "Pending Review"
                    : verification?.status === "rejected"
                      ? "Action Required"
                      : "Not Verified"}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 grid grid-cols-3 gap-2">
                <div className="rounded-2xl bg-[#FFF6FA] p-2.5 text-center">
                  <User className="h-4 w-4 text-[#E30076] mx-auto" aria-hidden="true" />
                  <p className="mt-1 text-[11px] font-bold text-[#101828]">Identity</p>
                  <p className="text-[10px] font-semibold text-[#6A7282]">
                    {verification?.status === "verified"
                      ? "Verified"
                      : verification?.status === "pending"
                        ? "Pending"
                        : verification?.status === "rejected"
                          ? "Resubmit"
                          : "Unverified"}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FFF6FA] p-2.5 text-center">
                  <Phone className="h-4 w-4 text-[#E30076] mx-auto" aria-hidden="true" />
                  <p className="mt-1 text-[11px] font-bold text-[#101828]">Phone</p>
                  <p className="text-[10px] font-semibold text-[#6A7282]">
                    {user.phoneNumber ? "Verified" : "Verify SMS"}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FFF6FA] p-2.5 text-center">
                  <Mail className="h-4 w-4 text-[#E30076] mx-auto" aria-hidden="true" />
                  <p className="mt-1 text-[11px] font-bold text-[#101828]">Email</p>
                  <p className="text-[10px] font-semibold text-[#6A7282]">
                    {user.email && user.emailVerified
                      ? "Verified"
                      : user.email
                        ? "Confirm"
                        : "Link"}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-[#9CA3AF] shrink-0" aria-hidden="true" />
            </div>
            <p className="text-xs text-[#6A7282]">
              {verification?.status === "verified"
                ? `Identity verified · ${remindersCount} active reminder${remindersCount === 1 ? "" : "s"}`
                : verification?.status === "pending"
                  ? "Documents submitted · Awaiting admin approval."
                  : verification?.status === "rejected"
                    ? "Admin requested clearer photos · Tap to resubmit."
                    : "Tap to verify email, phone SMS, and KYC identity."}
            </p>
          </button>
        </div>
      )}

      {/* Likes & Dislikes Tab */}
      {subTab === "preferences" && (
        <section className="jaanify-card rounded-[26px] p-5 space-y-4">
          <div>
            <h3 className="text-base font-extrabold text-[#1D1520]">Your Likes &amp; Dislikes</h3>
            <p className="text-xs text-[#6B6270] mt-0.5">
              Saved on your profile and shared with your partner when profile sharing is on.
            </p>
          </div>

          <form onSubmit={handleAddPreference} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <select
              aria-label="Preference kind"
              value={prefKind}
              onChange={(e) => setPrefKind(e.target.value as "Like" | "Dislike")}
              className="sm:col-span-3 min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3 py-2 text-sm text-[#1D1520]"
            >
              <option value="Like">Like</option>
              <option value="Dislike">Dislike</option>
            </select>
            <select
              aria-label="Preference category"
              value={prefCategory}
              onChange={(e) => setPrefCategory(e.target.value)}
              className="sm:col-span-3 min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3 py-2 text-sm text-[#1D1520]"
            >
              {PREFERENCE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              type="text"
              maxLength={180}
              value={prefText}
              onChange={(e) => setPrefText(e.target.value)}
              placeholder="e.g., Cardamom chai or loud alarms"
              className="sm:col-span-4 min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
            />
            <button
              type="submit"
              disabled={prefSaving}
              className="sm:col-span-2 min-h-[44px] rounded-full jaanify-pink-btn text-white text-sm font-bold inline-flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add
            </button>
          </form>

          {prefError && (
            <p role="alert" className="text-xs font-semibold text-[#9F1239]">
              {prefError}
            </p>
          )}

          {preferences.length === 0 ? (
            <p className="text-sm text-[#6B6270] py-4 text-center">
              No likes or dislikes saved yet.
            </p>
          ) : (
            <ul className="space-y-2">
              {preferences.map((item, index) => (
                <li
                  key={`${item.kind}-${item.category}-${index}`}
                  className="rounded-2xl bg-[#FFF8FC] border border-[#F5D2E4] px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[#E00078]">
                      {item.kind} · {item.category}
                    </span>
                    <p className="text-sm font-semibold text-[#1D1520] mt-0.5">{item.text}</p>
                  </div>
                  <button
                    type="button"
                    disabled={prefSaving}
                    onClick={() => void handleRemovePreference(index)}
                    aria-label={`Remove preference '${item.text}'`}
                    className="h-9 w-9 rounded-full hover:bg-[#FFF0F3] text-[#6B6270] hover:text-[#9F1239] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Privacy Policy Tab */}
      {subTab === "privacy" && (
        <article data-testid="privacy-policy-view" className="jaanify-card rounded-[26px] p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#E00078]" aria-hidden="true" />
            <h3 className="text-base font-extrabold text-[#1D1520]">Jaanify Privacy Policy</h3>
          </div>
          <div className="space-y-3 text-sm text-[#4C3F4D] leading-relaxed">
            <p>
              <strong>1. Adults 18+ &amp; verified accounts:</strong> Jaanify is strictly for adults
              18 and older and uses Firebase Authentication via phone SMS, email verification, or
              Google Sign-In.
            </p>
            <p>
              <strong>2. Strict messaging &amp; group boundaries:</strong> Direct chats and group
              chats are accessible strictly to listed participants and members.
            </p>
            <p>
              <strong>3. Mutual consent Partner Hub:</strong> Both partners must consent to connect,
              and shared Couple Space data stays strictly between both partners.
            </p>
            <p>
              <strong>4. Full visibility &amp; deletion control:</strong> Adjust profile visibility
              in Settings, or delete your account anytime (30-day deletion window; backups rotate
              out within 90 days).
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs font-bold">
              <a href="/privacy-policy" className="text-[#E00078] underline">
                Full Privacy Policy (v1.0)
              </a>
              <a href="/terms-of-service" className="text-[#E00078] underline">
                Terms of Service (v1.0)
              </a>
              <a href="/delete-account" className="text-[#E00078] underline">
                Account Deletion
              </a>
            </div>
          </div>
        </article>
      )}

      {/* Help & Support Tab */}
      {subTab === "support" && (
        <form
          onSubmit={handleSupportSubmit}
          data-testid="support-view"
          className="jaanify-card rounded-[26px] p-5 space-y-4"
        >
          <div className="flex items-center gap-2.5">
            <HelpCircle className="h-5 w-5 text-[#E00078]" aria-hidden="true" />
            <h3 className="text-base font-extrabold text-[#1D1520]">Help &amp; Support</h3>
          </div>
          <p className="text-xs text-[#6B6270] leading-relaxed">
            Submit a support request directly to our team, or email{" "}
            <a href="mailto:info@jaanify.com" className="font-bold text-[#E00078] underline">
              info@jaanify.com
            </a>{" "}
            (alternate:{" "}
            <a href="mailto:linksay01@yahoo.com" className="font-semibold text-[#E00078] underline">
              linksay01@yahoo.com
            </a>
            ).
          </p>

          <div className="space-y-3">
            <div>
              <label htmlFor="sup-cat" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Topic
              </label>
              <select
                id="sup-cat"
                value={ticketCategory}
                onChange={(e) => setTicketCategory(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              >
                <option value="Account">Account &amp; Sign-in</option>
                <option value="Pairing">Partner Pairing</option>
                <option value="Privacy">Privacy &amp; Safety</option>
                <option value="Bug">Bug Report</option>
              </select>
            </div>

            <div>
              <label htmlFor="sup-subj" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Subject
              </label>
              <input
                id="sup-subj"
                type="text"
                maxLength={120}
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="Brief summary of your question"
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>

            <div>
              <label htmlFor="sup-msg" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Message
              </label>
              <textarea
                id="sup-msg"
                rows={4}
                maxLength={2000}
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                placeholder="Describe how we can help…"
                className="w-full rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2.5 text-sm text-[#1D1520]"
              />
            </div>
          </div>

          {ticketError && (
            <p role="alert" className="text-xs font-semibold text-[#9F1239]">
              {ticketError}
            </p>
          )}
          {ticketNotice && (
            <p role="status" className="text-xs font-semibold text-[#166534]">
              {ticketNotice}
            </p>
          )}

          <button
            type="submit"
            disabled={ticketSending}
            className="min-h-[44px] px-5 py-2 rounded-full jaanify-pink-btn text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
          >
            {ticketSending ? "Sending…" : "Submit request"}
          </button>
        </form>
      )}
    </div>
  );
}
