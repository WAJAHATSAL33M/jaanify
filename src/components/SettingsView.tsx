import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  ArrowLeft,
  Bell,
  Camera,
  ChevronRight,
  Crown,
  Eye,
  FileText,
  HelpCircle,
  ImagePlus,
  Lock,
  LogOut,
  Pencil,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Trash2,
} from "lucide-react";
import {
  PROFILE_DEFAULTS,
  validateProfile,
  type CoupleProfile,
  type UserPrivacySettings,
} from "../couple/model";
import type { AuthUser } from "../couple/backend";
import { compressImageFileToDataUrl } from "../utils/imageUpload";
import {
  getBrowserNotificationPermission,
  requestBrowserNotificationPermission,
  type BrowserNotificationPermission,
} from "../notifications/soundAlerts";
import { PWAInstallButton } from "./PWAInstallButton";
import { UserAvatar } from "./UserAvatar";

export type SettingsPanel =
  | "root"
  | "edit_profile"
  | "visibility"
  | "privacy"
  | "notifications"
  | "delete_account";

interface SettingsViewProps {
  user: AuthUser;
  profile: CoupleProfile | null;
  activeCoupleId: string | null;
  hasPremium: boolean;
  privacySettings: UserPrivacySettings;
  isAdmin?: boolean;
  adminNeedsEmailVerification?: boolean;
  pendingKycCount?: number;
  initialPanel?: SettingsPanel;
  onSaveProfile: (profile: CoupleProfile) => Promise<void>;
  onSavePrivacySettings: (next: UserPrivacySettings) => Promise<void>;
  onLinkEmailPassword: (email: string, password: string) => Promise<void>;
  onDeleteAccount: (currentPassword: string) => Promise<void>;
  onBack: () => void;
  onOpenPrivacyPolicy: () => void;
  onOpenReminders: () => void;
  onOpenPreferences: () => void;
  onOpenVerification: () => void;
  onOpenAdminVerification?: () => void;
  onOpenHelpCenter: () => void;
  onOpenPremium: () => void;
  onOpenPaymentPolicy?: () => void;
  onOpenTermsOfService?: () => void;
  onOpenFullPrivacyPolicy?: () => void;
  onOpenStarredMessages: () => void;
  onTestNotification?: () => void;
  onLogout: () => Promise<void>;
}

type BooleanPrivacyKey = {
  [K in keyof UserPrivacySettings]: UserPrivacySettings[K] extends boolean ? K : never;
}[keyof UserPrivacySettings];

export function SettingsView({
  user,
  profile,
  activeCoupleId,
  hasPremium,
  privacySettings,
  isAdmin = false,
  adminNeedsEmailVerification = false,
  pendingKycCount = 0,
  initialPanel = "root",
  onSaveProfile,
  onSavePrivacySettings,
  onLinkEmailPassword,
  onDeleteAccount,
  onBack,
  onOpenPrivacyPolicy,
  onOpenReminders,
  onOpenPreferences,
  onOpenVerification,
  onOpenAdminVerification,
  onOpenHelpCenter,
  onOpenPremium,
  onOpenPaymentPolicy,
  onOpenTermsOfService,
  onOpenFullPrivacyPolicy,
  onOpenStarredMessages,
  onTestNotification,
  onLogout,
}: SettingsViewProps) {
  const [panel, setPanel] = useState<SettingsPanel>(initialPanel);
  const [saving, setSaving] = useState(false);
  const [notifPermission, setNotifPermission] = useState<BrowserNotificationPermission>(() =>
    getBrowserNotificationPermission()
  );

  // Edit Profile form state inside Settings
  const [form, setForm] = useState<CoupleProfile>(
    profile ?? { ...PROFILE_DEFAULTS, name: user.displayName }
  );
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState<"avatar" | "cover" | null>(null);
  const [profileNotice, setProfileNotice] = useState("");
  const [profileError, setProfileError] = useState("");
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  // Chat Lock 4-digit Secret PIN state
  const [pinDraft, setPinDraft] = useState(privacySettings.chatLockPin || "");
  const [pinNotice, setPinNotice] = useState("");

  // Optional Email & Password linking
  const [linkEmail, setLinkEmail] = useState("");
  const [linkPassword, setLinkPassword] = useState("");
  const [linkingEmail, setLinkingEmail] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [linkNotice, setLinkNotice] = useState("");

  // Account Deletion state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteAck, setDeleteAck] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const hasPasswordProvider = user.providers.includes("password");

  useEffect(() => {
    setPanel(initialPanel);
  }, [initialPanel]);

  useEffect(() => {
    if (profile) {
      setForm(profile);
    } else {
      setForm({ ...PROFILE_DEFAULTS, name: user.displayName });
    }
  }, [profile, user.displayName]);

  useEffect(() => {
    setPinDraft(privacySettings.chatLockPin || "");
  }, [privacySettings.chatLockPin]);

  async function toggleSetting(key: BooleanPrivacyKey) {
    setSaving(true);
    try {
      await onSavePrivacySettings({
        ...privacySettings,
        [key]: !privacySettings[key],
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
        showContactsCount: true,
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
        chatLockPin: clean,
      });
      setPinNotice(clean ? "4-digit Chat Lock PIN saved." : "Chat Lock PIN removed.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>, target: "avatar" | "cover") {
    const file = event.target.files?.[0];
    if (!file) return;
    setProfileError("");
    setProfileNotice("");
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
      setProfileNotice(
        target === "avatar" ? "Profile photo updated." : "Background cover updated."
      );
    } catch (cause) {
      setForm(previousForm);
      setProfileError(cause instanceof Error ? cause.message : "Could not upload image.");
    } finally {
      setUploadingPhoto(null);
      event.target.value = "";
    }
  }

  async function handleProfileSubmit(event: FormEvent) {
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

  async function handleLinkEmailSubmit(event: FormEvent) {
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

  async function handleDeleteSubmit(event: FormEvent) {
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

  // 1. EDIT PROFILE PANEL INSIDE SETTINGS
  if (panel === "edit_profile") {
    return (
      <div className="px-4 sm:px-6 pt-3.5 pb-6 space-y-4">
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

        <header className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => setPanel("root")}
            aria-label="Back to settings"
            className="h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div>
            <h1 className="text-[22px] font-extrabold tracking-tight text-[#101828]">
              Edit Profile
            </h1>
            <p className="text-xs text-[#6A7282]">Update your details, photos &amp; bio</p>
          </div>
        </header>

        <form onSubmit={handleProfileSubmit} className="jaanify-card rounded-[26px] p-5 space-y-4">
          <div className="flex items-center gap-3.5 rounded-2xl bg-[#FFF8FB] border border-pink-100/80 p-3">
            <UserAvatar
              name={form.name || user.displayName}
              photoUrl={form.photo}
              size="lg"
            />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={uploadingPhoto !== null}
                  onClick={() => avatarInputRef.current?.click()}
                  className="min-h-[40px] px-3.5 rounded-xl border border-[#F0C8DF] bg-[#FFF5FA] hover:bg-[#FCE7F3] text-xs font-bold text-[#C4005C] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  {uploadingPhoto === "avatar" ? "Uploading…" : "Change Profile Photo"}
                </button>
                <button
                  type="button"
                  disabled={uploadingPhoto !== null}
                  onClick={() => coverInputRef.current?.click()}
                  className="min-h-[40px] px-3.5 rounded-xl border border-[#F0C8DF] bg-[#FFF5FA] hover:bg-[#FCE7F3] text-xs font-bold text-[#C4005C] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  {uploadingPhoto === "cover" ? "Uploading…" : "Change Cover Photo"}
                </button>
              </div>
              {form.coverPhoto && (
                <div className="h-10 w-full max-w-[200px] rounded-lg overflow-hidden border border-pink-100">
                  <img
                    src={form.coverPhoto}
                    alt="Current profile cover"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {profileError && (
            <p
              role="alert"
              className="rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2 text-xs font-semibold text-[#9F1239]"
            >
              {profileError}
            </p>
          )}
          {profileNotice && (
            <p
              role="status"
              className="rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] px-3.5 py-2 text-xs font-semibold text-[#166534]"
            >
              {profileNotice}
            </p>
          )}

          <label className="flex items-start gap-3 rounded-2xl bg-[#FFF5FA] border border-[#F5D2E4] p-3.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.shared}
              onChange={(e) => setForm((prev) => ({ ...prev, shared: e.target.checked }))}
              className="mt-1 h-4 w-4 accent-[#E00078] shrink-0"
            />
            <div>
              <span className="block text-sm font-bold text-[#1D1520]">
                Share profile with connected partner
              </span>
              <span className="block text-xs text-[#6B6270] mt-0.5">
                Allow your paired partner to view your details inside Couple Space.
              </span>
            </div>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="set-prof-name" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Full name
              </label>
              <input
                id="set-prof-name"
                type="text"
                maxLength={100}
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>

            <div>
              <label htmlFor="set-prof-user" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Username (@handle)
              </label>
              <input
                id="set-prof-user"
                type="text"
                maxLength={30}
                value={form.username || ""}
                onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                placeholder="your_username"
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>

            <div>
              <label htmlFor="set-prof-phone" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Phone number
              </label>
              <input
                id="set-prof-phone"
                type="tel"
                maxLength={32}
                value={form.phone || ""}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+92 300 1234567"
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>

            <div>
              <label htmlFor="set-prof-email" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Contact email
              </label>
              <input
                id="set-prof-email"
                type="email"
                maxLength={160}
                value={form.email || ""}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="you@example.com"
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>

            <div>
              <label htmlFor="set-prof-city" className="block text-xs font-semibold text-[#1D1520] mb-1">
                City / Location
              </label>
              <input
                id="set-prof-city"
                type="text"
                maxLength={120}
                value={form.city || ""}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                placeholder="Lahore, Pakistan"
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>

            <div>
              <label htmlFor="set-prof-occ" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Occupation / Work
              </label>
              <input
                id="set-prof-occ"
                type="text"
                maxLength={120}
                value={form.occupation}
                onChange={(e) => setForm((p) => ({ ...p, occupation: e.target.value }))}
                placeholder="Product Designer"
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>

            <div>
              <label htmlFor="set-prof-bday" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Birthday
              </label>
              <input
                id="set-prof-bday"
                type="date"
                value={form.birthday}
                onChange={(e) => setForm((p) => ({ ...p, birthday: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520] tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="set-prof-web" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Website
              </label>
              <input
                id="set-prof-web"
                type="url"
                maxLength={200}
                value={form.website || ""}
                onChange={(e) => setForm((p) => ({ ...p, website: e.target.value }))}
                placeholder="https://yourwebsite.com"
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>

            <div>
              <label htmlFor="set-prof-food" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Favourite food
              </label>
              <input
                id="set-prof-food"
                type="text"
                maxLength={240}
                value={form.food}
                onChange={(e) => setForm((p) => ({ ...p, food: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>

            <div>
              <label htmlFor="set-prof-music" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Favourite music
              </label>
              <input
                id="set-prof-music"
                type="text"
                maxLength={240}
                value={form.music}
                onChange={(e) => setForm((p) => ({ ...p, music: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>

            <div>
              <label htmlFor="set-prof-places" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Favourite places
              </label>
              <input
                id="set-prof-places"
                type="text"
                maxLength={400}
                value={form.places}
                onChange={(e) => setForm((p) => ({ ...p, places: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>

            <div>
              <label htmlFor="set-prof-hobbies" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Hobbies
              </label>
              <input
                id="set-prof-hobbies"
                type="text"
                maxLength={400}
                value={form.hobbies}
                onChange={(e) => setForm((p) => ({ ...p, hobbies: e.target.value }))}
                className="w-full min-h-[44px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="set-prof-bio" className="block text-xs font-semibold text-[#1D1520] mb-1">
                Bio tagline
              </label>
              <textarea
                id="set-prof-bio"
                rows={2}
                maxLength={800}
                value={form.bio}
                onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
                placeholder="Write a short bio about yourself..."
                className="w-full rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 py-2 text-sm text-[#1D1520]"
              />
            </div>
          </div>

          {profileError && (
            <p role="alert" className="text-xs font-semibold text-[#9F1239]">
              {profileError}
            </p>
          )}
          {profileNotice && (
            <p role="status" className="text-xs font-semibold text-[#166534]">
              {profileNotice}
            </p>
          )}

          <button
            type="submit"
            disabled={savingProfile}
            className="min-h-[46px] px-6 py-2.5 rounded-full jaanify-pink-btn text-white text-sm font-bold disabled:opacity-50 cursor-pointer"
          >
            {savingProfile ? "Saving…" : "Save Profile"}
          </button>
        </form>

        {/* Optional Email & Password Sign-In Linking */}
        {!hasPasswordProvider && (
          <form onSubmit={handleLinkEmailSubmit} className="jaanify-card rounded-[26px] p-5 space-y-3.5">
            <div>
              <h3 className="text-sm font-extrabold text-[#1D1520]">
                Add Email &amp; Password (Optional)
              </h3>
              <p className="text-xs text-[#6B6270] mt-0.5">
                Add a backup email and password sign-in method to your phone account.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="email"
                value={linkEmail}
                onChange={(e) => setLinkEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[42px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 text-sm text-[#1D1520]"
              />
              <input
                type="password"
                value={linkPassword}
                onChange={(e) => setLinkPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full min-h-[42px] rounded-xl border border-[#F0C8DF] bg-[#FFFAFC] px-3.5 text-sm text-[#1D1520]"
              />
            </div>
            {linkError && <p role="alert" className="text-xs font-semibold text-[#9F1239]">{linkError}</p>}
            {linkNotice && <p role="status" className="text-xs font-semibold text-[#166534]">{linkNotice}</p>}
            <button
              type="submit"
              disabled={linkingEmail}
              className="min-h-[42px] px-5 rounded-full border border-[#F0C8DF] bg-[#FFF5FA] text-xs font-bold text-[#C40066] cursor-pointer"
            >
              {linkingEmail ? "Linking…" : "Link Email & Password"}
            </button>
          </form>
        )}

        {/* Delete Account */}
        <section className="rounded-[24px] bg-white border border-[#FECDD3] p-5 space-y-3">
          <div>
            <h3 className="text-sm font-extrabold text-[#881337]">Delete Account</h3>
            <p className="text-xs text-[#6B6270] mt-0.5">
              Permanently deletes your login, profile, and private records.
              {activeCoupleId ? " Active Partner Space will also be disconnected." : ""}
            </p>
          </div>

          {!showDeleteConfirm ? (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className="min-h-[40px] px-4 rounded-full border border-[#FECDD3] bg-[#FFF0F3] text-xs font-bold text-[#9F1239] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete my account
            </button>
          ) : (
            <form onSubmit={handleDeleteSubmit} className="space-y-3 pt-2 border-t border-[#FFE4E6]">
              {hasPasswordProvider && (
                <input
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Re-enter your current password"
                  className="w-full min-h-[42px] rounded-xl border border-[#FECDD3] bg-[#FFFAFC] px-3.5 text-sm text-[#1D1520]"
                />
              )}
              <label className="inline-flex items-start gap-2 text-xs text-[#881337] cursor-pointer">
                <input
                  type="checkbox"
                  checked={deleteAck}
                  onChange={(e) => setDeleteAck(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#BE123C]"
                />
                <span>I understand this permanently deletes my account.</span>
              </label>
              {deleteError && <p role="alert" className="text-xs font-semibold text-[#9F1239]">{deleteError}</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={deleting}
                  className="min-h-[40px] px-4 rounded-full bg-[#BE123C] text-white text-xs font-bold cursor-pointer"
                >
                  {deleting ? "Deleting…" : "Confirm Delete"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="min-h-[40px] px-4 rounded-full border border-pink-200 bg-white text-xs font-bold text-[#101828] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    );
  }

  // 2. PROFILE VISIBILITY PANEL ("enable show their all the things like what they have")
  if (panel === "visibility") {
    const visibilityItems: Array<{ key: BooleanPrivacyKey; label: string; desc: string }> = [
      { key: "showPhoneOnProfile", label: "Show Phone Number", desc: "Display your phone number on your profile card" },
      { key: "showEmailOnProfile", label: "Show Email Address", desc: "Display your email address under About & Details" },
      { key: "showBioOnProfile", label: "Show Bio Tagline", desc: "Display your bio badge below your name" },
      { key: "showCityOnProfile", label: "Show City / Location", desc: "Display your city on your profile" },
      { key: "showOccupationOnProfile", label: "Show Occupation / Work", desc: "Display your work or profession" },
      { key: "showBirthdayOnProfile", label: "Show Birthday", desc: "Display your birthday on your profile" },
      { key: "showFavoritesOnProfile", label: "Show Favorites & Hobbies", desc: "Display your food, music, places & hobbies chips" },
      { key: "showPartnerOnProfile", label: "Show My Partner Card", desc: "Display your connected Partner card on your profile" },
      { key: "showContactsCount", label: "Show Contacts Count", desc: "Display your contact count in the profile stats row" },
    ];

    return (
      <div className="px-4 sm:px-6 pt-3.5 pb-6 space-y-4">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPanel("root")}
              aria-label="Back to settings"
              className="h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <div>
              <h1 className="text-[20px] sm:text-[22px] font-extrabold tracking-tight text-[#101828]">
                Profile Visibility
              </h1>
              <p className="text-xs text-[#6A7282]">Enable or hide details shown on your profile</p>
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => void enableShowAllProfileFields()}
            className="min-h-[36px] px-3.5 rounded-full jaanify-pink-btn text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            Show All
          </button>
        </header>

        <section className="rounded-[24px] bg-white border border-pink-100/70 shadow-[0_6px_24px_-4px_rgba(227,0,118,0.07)] divide-y divide-pink-100/70 overflow-hidden">
          {visibilityItems.map((item) => {
            const checked = Boolean(privacySettings[item.key]);
            return (
              <div key={item.key} className="px-4 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-[#101828]">{item.label}</p>
                  <p className="text-[12px] text-[#6A7282] mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-label={item.label}
                  disabled={saving}
                  onClick={() => void toggleSetting(item.key)}
                  className={`relative h-7 w-12 rounded-full transition-colors shrink-0 cursor-pointer ${
                    checked ? "bg-[#E30076]" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${
                      checked ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  // 3. PRIVACY & SECURITY PANEL (with Chat Lock Secret PIN)
  if (panel === "privacy") {
    const items: Array<{ key: BooleanPrivacyKey; label: string; desc: string }> = [
      { key: "onlineStatus", label: "Show Online Status", desc: "Let contacts see when you are online" },
      { key: "lastSeen", label: "Show Last Seen", desc: "Display your last active timestamp in chats" },
      { key: "readReceipts", label: "Read Receipts", desc: "Show blue double ticks when messages are seen" },
      { key: "hidePhoneNumber", label: "Hide Phone from Strangers", desc: "Keep your phone number hidden from non-partner contacts" },
    ];
    return (
      <div className="px-4 sm:px-6 pt-3.5 pb-6 space-y-4">
        <header className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => setPanel("root")}
            aria-label="Back to settings"
            className="h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <h1 className="text-[22px] font-extrabold tracking-tight text-[#101828]">
            Privacy &amp; Security
          </h1>
        </header>

        <section className="rounded-[24px] bg-white border border-pink-100/70 shadow-[0_6px_24px_-4px_rgba(227,0,118,0.07)] divide-y divide-pink-100/70 overflow-hidden">
          {items.map((item) => {
            const checked = Boolean(privacySettings[item.key]);
            return (
              <div key={item.key} className="px-4 py-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-[#101828]">{item.label}</p>
                  <p className="text-[12px] text-[#6A7282] mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-label={item.label}
                  disabled={saving}
                  onClick={() => void toggleSetting(item.key)}
                  className={`relative h-7 w-12 rounded-full transition-colors shrink-0 cursor-pointer ${
                    checked ? "bg-[#E30076]" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${
                      checked ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            );
          })}

          {/* 4-Digit Chat Lock Secret PIN */}
          <div className="px-4 py-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#E30076]" aria-hidden="true" />
              <p className="text-[14px] font-bold text-[#101828]">Hidden Chats Secret PIN</p>
            </div>
            <p className="text-[12px] text-[#6A7282]">
              Set an optional 4-digit PIN required to open your Hidden / Locked chats and groups.
            </p>
            <div className="flex items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                aria-label="4-digit Chat Lock PIN"
                value={pinDraft}
                onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="4-digit PIN (optional)"
                className="flex-1 min-h-[40px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3 text-sm font-bold tracking-widest text-[#101828]"
              />
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSavePin()}
                className="min-h-[40px] px-4 rounded-xl jaanify-pink-btn text-white text-xs font-bold cursor-pointer"
              >
                Save PIN
              </button>
            </div>
            {pinNotice && (
              <p role="status" className="text-xs font-semibold text-[#166534]">
                {pinNotice}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenVerification}
            className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#FFF9FC] cursor-pointer"
          >
            <div>
              <p className="text-[14px] font-bold text-[#101828]">Identity / KYC Verification</p>
              <p className="text-[12px] text-[#6A7282] mt-0.5">
                Verify your ID document and selfie for a trusted badge
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-[#E30076] shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenPrivacyPolicy}
            className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#FFF9FC] cursor-pointer"
          >
            <div>
              <p className="text-[14px] font-bold text-[#101828]">Read Privacy Policy</p>
              <p className="text-[12px] text-[#6A7282] mt-0.5">
                How Jaanify protects your chats, calls, and partner space
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-[#E30076] shrink-0" aria-hidden="true" />
          </button>
        </section>
      </div>
    );
  }

  // 4. NOTIFICATIONS PANEL
  if (panel === "notifications") {
    const items: Array<{ key: BooleanPrivacyKey; label: string; desc: string }> = [
      { key: "chatAlerts", label: "Message Notifications", desc: "Alerts for new direct, group, and partner messages" },
      { key: "callAlerts", label: "Incoming Call Alerts", desc: "Ring notifications for audio and video calls" },
      { key: "partnerAlerts", label: "Partner Hub Activity", desc: "Updates for dates, memories, notes, and separation requests" },
    ];
    return (
      <div className="px-4 sm:px-6 pt-3.5 pb-6 space-y-4">
        <header className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => setPanel("root")}
            aria-label="Back to settings"
            className="h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <h1 className="text-[22px] font-extrabold tracking-tight text-[#101828]">
            Notification Settings
          </h1>
        </header>

        <section className="rounded-[24px] bg-white border border-pink-100/70 shadow-[0_6px_24px_-4px_rgba(227,0,118,0.07)] divide-y divide-pink-100/70 overflow-hidden">
          {items.map((item) => {
            const checked = Boolean(privacySettings[item.key]);
            return (
              <div key={item.key} className="px-4 py-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-[#101828]">{item.label}</p>
                  <p className="text-[12px] text-[#6A7282] mt-0.5">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-label={item.label}
                  disabled={saving}
                  onClick={() => void toggleSetting(item.key)}
                  className={`relative h-7 w-12 rounded-full transition-colors shrink-0 cursor-pointer ${
                    checked ? "bg-[#E30076]" : "bg-gray-200"
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transform transition-transform ${
                      checked ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            );
          })}

          <div className="px-4 py-4 space-y-3 bg-[#FFF9FC]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[14px] font-bold text-[#101828]">Device &amp; Browser Popups</p>
                <p className="text-[12px] text-[#6A7282] mt-0.5 leading-relaxed">
                  {notifPermission === "granted"
                    ? "Call and message popups are enabled for this device."
                    : notifPermission === "denied"
                      ? "Blocked in browser settings. Allow notifications for Jaanify in your browser or phone settings."
                      : notifPermission === "unsupported"
                        ? "In-app call and message popups stay active while Jaanify is open."
                        : "Allow notifications so incoming calls and messages pop up even when Jaanify is in the background."}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap shrink-0 ${
                  notifPermission === "granted"
                    ? "bg-[#ECFDF5] text-[#059669]"
                    : notifPermission === "denied"
                      ? "bg-[#FEF2F2] text-[#DC2626]"
                      : "bg-[#FFEAF4] text-[#C4005C]"
                }`}
              >
                {notifPermission === "granted"
                  ? "Enabled"
                  : notifPermission === "denied"
                    ? "Blocked"
                    : notifPermission === "unsupported"
                      ? "In-app"
                      : "Off"}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {notifPermission === "default" && (
                <button
                  type="button"
                  onClick={async () => {
                    const nextPerm = await requestBrowserNotificationPermission();
                    setNotifPermission(nextPerm);
                  }}
                  className="min-h-[40px] px-4 rounded-xl jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                  Enable Call &amp; Message Popups
                </button>
              )}
              {onTestNotification && (
                <button
                  type="button"
                  onClick={onTestNotification}
                  className="min-h-[40px] px-4 rounded-xl border border-pink-200 bg-white hover:bg-[#FFF0F7] text-[#C4005C] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  Send Test Popup
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenReminders}
            className="w-full px-4 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#FFF9FC] cursor-pointer"
          >
            <div>
              <p className="text-[14px] font-bold text-[#101828]">Private Reminders</p>
              <p className="text-[12px] text-[#6A7282] mt-0.5">
                View and manage your scheduled personal reminders
              </p>
            </div>
            <ChevronRight className="h-4 w-4 text-[#E30076] shrink-0" aria-hidden="true" />
          </button>
        </section>
      </div>
    );
  }

  // 5. DIRECT ACCOUNT DELETION PANEL (Google Play Store 1-tap accessibility)
  if (panel === "delete_account") {
    return (
      <div className="px-4 sm:px-6 pt-3.5 pb-6 space-y-4">
        <header className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => setPanel("root")}
            aria-label="Back to settings"
            className="h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div>
            <h1 className="text-[22px] font-extrabold tracking-tight text-[#101828]">
              Delete Account
            </h1>
            <p className="text-xs text-[#6A7282]">Permanently remove your Jaanify account &amp; data</p>
          </div>
        </header>

        <section className="rounded-[24px] bg-white border border-[#FECDD3] p-5 space-y-4">
          <div className="space-y-1.5">
            <h2 className="text-sm font-extrabold text-[#881337]">
              Permanent Account &amp; Data Deletion
            </h2>
            <p className="text-xs text-[#6B6270] leading-relaxed">
              This permanently removes your sign-in credentials, profile, photos, private reminders,
              and Couple Space link.
              {activeCoupleId ? " Your active Partner Space will be disconnected immediately." : ""}
            </p>
            <p className="text-xs text-[#6B6270] leading-relaxed">
              If you have an active Google Play subscription, remember to cancel renewal in Google
              Play → Payments &amp; subscriptions.
            </p>
          </div>

          <form onSubmit={handleDeleteSubmit} className="space-y-3 pt-2 border-t border-[#FFE4E6]">
            {hasPasswordProvider && (
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Re-enter your current password"
                className="w-full min-h-[42px] rounded-xl border border-[#FECDD3] bg-[#FFFAFC] px-3.5 text-sm text-[#1D1520]"
              />
            )}
            <label className="inline-flex items-start gap-2 text-xs text-[#881337] cursor-pointer">
              <input
                type="checkbox"
                checked={deleteAck}
                onChange={(e) => setDeleteAck(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#BE123C]"
              />
              <span>I understand this permanently deletes my Jaanify account and data.</span>
            </label>
            {deleteError && (
              <p role="alert" className="text-xs font-semibold text-[#9F1239]">
                {deleteError}
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={deleting}
                className="min-h-[42px] px-5 rounded-full bg-[#BE123C] text-white text-xs font-bold cursor-pointer"
              >
                {deleting ? "Deleting…" : "Confirm Permanent Delete"}
              </button>
              <button
                type="button"
                onClick={() => setPanel("root")}
                className="min-h-[42px] px-4 rounded-full border border-pink-200 bg-white text-xs font-bold text-[#101828] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  }

  // ROOT SETTINGS MENU (Edit Profile & Profile Visibility right at the top!)
  const rows = [
    {
      id: "edit_profile",
      title: "Edit Profile",
      description: "Update name, @username, bio, phone, email, city, photos & account",
      icon: Pencil,
      badge: null as string | null,
      onClick: () => setPanel("edit_profile"),
    },
    {
      id: "visibility",
      title: "Profile Visibility (Show All Info)",
      description: "Enable or hide phone, email, city, birthday, favorites & stats on Profile",
      icon: Eye,
      badge: null as string | null,
      onClick: () => setPanel("visibility"),
    },
    {
      id: "premium",
      title: "Jaanify Premium Plan",
      description: hasPremium
        ? "Partner features unlocked · Manage"
        : "Upgrade to unlock couple space",
      icon: Crown,
      badge: hasPremium ? "Active" : "Upgrade",
      onClick: onOpenPremium,
    },
    ...(onOpenPaymentPolicy
      ? [
          {
            id: "payment_policy",
            title: "Payment & Billing Policy",
            description: "Google Play Billing, renewals & refunds",
            icon: FileText,
            badge: "Play Store" as string | null,
            onClick: onOpenPaymentPolicy,
          },
        ]
      : []),
    ...(onOpenTermsOfService
      ? [
          {
            id: "terms_of_service",
            title: "Terms of Service",
            description: "Rules, 18+ eligibility, Partner consent & legal terms (v1.0)",
            icon: FileText,
            badge: "v1.0" as string | null,
            onClick: onOpenTermsOfService,
          },
        ]
      : []),
    ...(onOpenFullPrivacyPolicy
      ? [
          {
            id: "privacy_policy_full",
            title: "Privacy Policy & Data Safety",
            description: "Data collection, retention periods, KYC & downloadable PDF",
            icon: ShieldCheck,
            badge: "v1.0" as string | null,
            onClick: onOpenFullPrivacyPolicy,
          },
        ]
      : []),
    {
      id: "starred",
      title: "Starred Messages",
      description: "Quickly view all messages you bookmarked across chats & groups",
      icon: Star,
      badge: null as string | null,
      onClick: onOpenStarredMessages,
    },
    ...(isAdmin && onOpenAdminVerification
      ? [
          {
            id: "admin_kyc",
            title: "Admin Verification Console",
            description: "Review pending KYC documents, selfies & email/phone trust checks",
            icon: ShieldCheck,
            badge: pendingKycCount > 0 ? `${pendingKycCount} pending` : "Admin",
            onClick: onOpenAdminVerification,
          },
        ]
      : adminNeedsEmailVerification
        ? [
            {
              id: "admin_verify_email",
              title: "Verify Admin Email to Unlock Console",
              description: "Confirm your admin email in Verification Hub to review user KYC",
              icon: ShieldCheck,
              badge: "Action" as string | null,
              onClick: onOpenVerification,
            },
          ]
        : []),
    {
      id: "privacy",
      title: "Privacy & Security",
      description: "Online status, last seen, read receipts, Hidden Chat PIN & KYC",
      icon: ShieldCheck,
      badge: null as string | null,
      onClick: () => setPanel("privacy"),
    },
    {
      id: "notifications",
      title: "Notification Settings",
      description: "Choose which chat, group, call, and reminder alerts you receive",
      icon: Bell,
      badge: null as string | null,
      onClick: () => setPanel("notifications"),
    },
    {
      id: "preferences",
      title: "App & Partner Preferences",
      description: "Manage your Likes, Dislikes, and shared Couple Space preferences",
      icon: SlidersHorizontal,
      badge: null as string | null,
      onClick: onOpenPreferences,
    },
    {
      id: "help",
      title: "Help Center",
      description: "Answers, support requests, and policies",
      icon: HelpCircle,
      badge: null as string | null,
      onClick: onOpenHelpCenter,
    },
  ];

  return (
    <div className="px-4 sm:px-6 pt-3.5 pb-6 space-y-4">
      <header className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <h1 className="text-[22px] font-extrabold tracking-tight text-[#101828]">Settings</h1>
      </header>

      <section className="rounded-[24px] bg-white border border-pink-100/70 shadow-[0_6px_24px_-4px_rgba(227,0,118,0.07)] divide-y divide-pink-100/70 overflow-hidden">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <button
              key={row.id}
              type="button"
              onClick={row.onClick}
              className="w-full px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[#FFF9FC] transition-colors cursor-pointer"
            >
              <span className="h-11 w-11 rounded-xl bg-[#FFF0F7] text-[#E30076] flex items-center justify-center shrink-0">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-[14px] font-bold text-[#101828] leading-snug">{row.title}</h2>
                  {row.badge && (
                    <span
                      className={`whitespace-nowrap shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        row.badge === "Active"
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-[#FFEAF4] text-[#C4005C]"
                      }`}
                    >
                      {row.badge}
                    </span>
                  )}
                </div>
                <p className="text-[12px] text-[#6A7282] mt-0.5 leading-snug">{row.description}</p>
              </div>
              <ChevronRight className="h-4 w-4 text-[#E30076] shrink-0" aria-hidden="true" />
            </button>
          );
        })}

        <PWAInstallButton variant="row" />

        <button
          type="button"
          onClick={() => setPanel("delete_account")}
          className="w-full px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[#FFF1F5] transition-colors cursor-pointer"
        >
          <span className="h-11 w-11 rounded-xl bg-[#FFF1F5] text-[#9F1239] flex items-center justify-center shrink-0">
            <Trash2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-bold text-[#9F1239] leading-snug">Delete Account</h2>
            <p className="text-[12px] text-[#6A7282] mt-0.5 leading-snug">
              Permanently delete your account &amp; personal records
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-[#9F1239] shrink-0" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => void onLogout()}
          className="w-full px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[#FFF1F5] transition-colors cursor-pointer"
        >
          <span className="h-11 w-11 rounded-xl bg-[#FFF1F5] text-[#BE123C] flex items-center justify-center shrink-0">
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-bold text-[#BE123C] leading-snug">Log Out</h2>
            <p className="text-[12px] text-[#6A7282] mt-0.5 leading-snug">
              Sign out of Jaanify on this device
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-[#BE123C] shrink-0" aria-hidden="true" />
        </button>
      </section>
    </div>
  );
}
