export type CoupleSectionId =
  | "dates"
  | "about"
  | "likes"
  | "memories"
  | "wishlist"
  | "goals"
  | "notes";

export interface CoupleSectionMeta {
  id: CoupleSectionId;
  label: string;
  subtitle: string;
}

export const COUPLE_SECTIONS: readonly CoupleSectionMeta[] = [
  { id: "dates", label: "Important Dates", subtitle: "Anniversaries & countdowns" },
  { id: "about", label: "About Partner", subtitle: "Shared profile details" },
  { id: "likes", label: "Likes & Dislikes", subtitle: "Favourites & preferences" },
  { id: "memories", label: "Our Memories", subtitle: "Shared moments timeline" },
  { id: "wishlist", label: "Wishlist", subtitle: "Gifts & plans together" },
  { id: "goals", label: "Our Goals", subtitle: "Milestones & progress" },
  { id: "notes", label: "Love Notes", subtitle: "Messages kept close" },
] as const;

export interface CoupleProfile {
  name: string;
  username: string;
  nickname: string;
  birthday: string;
  bio: string;
  occupation: string;
  hobbies: string;
  interests: string;
  food: string;
  color: string;
  music: string;
  places: string;
  phone?: string;
  email?: string;
  city?: string;
  website?: string;
  relationshipStatus?: string;
  photo: string;
  coverPhoto: string;
  preferences: string;
  shared: boolean;
  updatedAtMs?: number | null;
}

export const PROFILE_DEFAULTS: CoupleProfile = {
  name: "",
  username: "",
  nickname: "",
  birthday: "",
  bio: "",
  occupation: "",
  hobbies: "",
  interests: "",
  food: "",
  color: "",
  music: "",
  places: "",
  phone: "",
  email: "",
  city: "",
  website: "",
  relationshipStatus: "",
  photo: "",
  coverPhoto: "",
  preferences: "",
  shared: false,
};

export interface DirectoryUser {
  uid: string;
  name: string;
  username: string;
  phone?: string;
  email?: string;
  photo: string;
  bio: string;
  verified: boolean;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  online: boolean;
  lastSeenMs: number | null;
  hasPartner?: boolean;
  partnerUid?: string;
  partnerName?: string;
  partnerPhoto?: string;
  showPartnerOnProfile?: boolean;
  coupleStartDate?: string;
}

export interface DirectChat {
  id: string;
  participants: [string, string];
  participantNames: Record<string, string>;
  participantPhotos: Record<string, string>;
  lastMessageText: string;
  lastMessageAtMs: number | null;
  lastMessageAuthor: string;
  archivedBy: string[];
  lockedBy: string[];
  hiddenBy: string[];
  mutedBy: string[];
  pinnedBy: string[];
  unreadBy: Record<string, number>;
}

export interface GroupChat {
  id: string;
  name: string;
  description: string;
  photo: string;
  createdBy: string;
  adminUids: string[];
  memberUids: string[];
  memberNames: Record<string, string>;
  memberPhotos: Record<string, string>;
  lastMessageText: string;
  lastMessageAtMs: number | null;
  lastMessageAuthor: string;
  lastMessageAuthorName: string;
  archivedBy: string[];
  lockedBy: string[];
  hiddenBy: string[];
  mutedBy: string[];
  pinnedBy: string[];
  unreadBy: Record<string, number>;
  createdAtMs: number | null;
}

export type MessageScope = "partner" | "direct" | "group" | "self";

export interface MessageReplyPreview {
  id: string;
  text: string;
  authorName: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  imageUrl?: string;
  audioUrl?: string;
  audioDurationSec?: number;
  author: string;
  authorName?: string;
  createdAtMs: number | null;
  editedAtMs?: number | null;
  readBy?: string[];
  replyToId?: string;
  replyToText?: string;
  replyToAuthor?: string;
  reactions?: Record<string, string>;
  starredBy?: string[];
  hiddenBy?: string[];
  deletedFor?: string[];
  deletedForEveryone?: boolean;
  forwarded?: boolean;
}

export type PartnerMessage = ChatMessage;

export type CallType = "audio" | "video";
export type CallStatus = "ringing" | "active" | "ended" | "declined" | "missed";

export interface CallRecord {
  id: string;
  participants: string[];
  callerUid: string;
  callerName: string;
  callerPhoto: string;
  calleeUid: string;
  calleeName: string;
  calleePhoto: string;
  callType: CallType;
  status: CallStatus;
  isGroupCall?: boolean;
  groupId?: string;
  groupName?: string;
  offer?: string;
  answer?: string;
  createdAtMs: number | null;
  startedAtMs?: number | null;
  endedAtMs?: number | null;
  durationSec?: number;
}

export interface CallIceCandidate {
  id: string;
  senderUid: string;
  candidate: string;
}

export type SeparationStatus = "pending" | "approved" | "declined" | "cancelled";

export interface SeparationRequest {
  coupleId: string;
  requestedBy: string;
  status: SeparationStatus;
  createdAtMs: number | null;
  expiresAtMs: number;
  respondedBy?: string | null;
  respondedAtMs?: number | null;
}

export type VerificationStatus = "unverified" | "pending" | "verified" | "rejected";

export interface VerificationRecord {
  uid?: string;
  status: VerificationStatus;
  idDocType: string;
  idDocPreview: string;
  selfiePreview: string;
  submittedAtMs: number | null;
  applicantName?: string;
  applicantEmail?: string;
  applicantPhone?: string;
  emailVerified?: boolean;
  phoneVerified?: boolean;
  reviewedAtMs?: number | null;
  reviewedBy?: string;
  reviewNote?: string;
}

export function isTrustedAdminEmail(
  email: string | null | undefined,
  emailVerified: boolean | undefined,
  allowlist: readonly string[]
): boolean {
  const clean = (email ?? "").trim().toLowerCase();
  if (!clean || !emailVerified) return false;
  return allowlist.some((item) => item.trim().toLowerCase() === clean);
}

export function validateAdminReviewInput(
  targetUid: unknown,
  decision: unknown,
  reviewNote: unknown
): { ok: true; targetUid: string; decision: "verified" | "rejected"; reviewNote: string } | { ok: false; error: string } {
  const uid = typeof targetUid === "string" ? targetUid.trim() : "";
  if (!isValidAccountId(uid)) {
    return { ok: false, error: "Invalid applicant user ID." };
  }
  if (decision !== "verified" && decision !== "rejected") {
    return { ok: false, error: "Decision must be 'verified' or 'rejected'." };
  }
  const note = typeof reviewNote === "string" ? reviewNote.trim().slice(0, 400) : "";
  if (decision === "rejected" && note.length < 3) {
    return { ok: false, error: "Provide a brief reason when rejecting a KYC submission." };
  }
  return { ok: true, targetUid: uid, decision, reviewNote: note };
}

export function validateEmailAddress(raw: string): string | null {
  const clean = raw.trim();
  if (!clean) return "Enter your email address.";
  if (clean.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
    return "Enter a valid email address.";
  }
  return null;
}

export interface UserPrivacySettings {
  lastSeen: boolean;
  onlineStatus: boolean;
  readReceipts: boolean;
  hidePhoneNumber: boolean;
  chatAlerts: boolean;
  callAlerts: boolean;
  partnerAlerts: boolean;
  // Profile Visibility Controls ("enable show their all the things like what they have")
  showPhoneOnProfile: boolean;
  showEmailOnProfile: boolean;
  showBioOnProfile: boolean;
  showBirthdayOnProfile: boolean;
  showOccupationOnProfile: boolean;
  showCityOnProfile: boolean;
  showFavoritesOnProfile: boolean;
  showPartnerOnProfile: boolean;
  showContactsCount: boolean;
  // Chat Lock Secret PIN (optional 4-digit code to unlock Locked/Hidden chats)
  chatLockPin: string;
  // Premium Partner Facilities Plan state
  premiumPlanActive: boolean;
  premiumPlanId: string | null;
  premiumActivatedAtMs: number | null;
}

export const DEFAULT_PRIVACY_SETTINGS: UserPrivacySettings = {
  lastSeen: true,
  onlineStatus: true,
  readReceipts: true,
  hidePhoneNumber: false,
  chatAlerts: true,
  callAlerts: true,
  partnerAlerts: true,
  showPhoneOnProfile: true,
  showEmailOnProfile: true,
  showBioOnProfile: true,
  showBirthdayOnProfile: true,
  showOccupationOnProfile: true,
  showCityOnProfile: true,
  showFavoritesOnProfile: true,
  showPartnerOnProfile: true,
  showContactsCount: true,
  chatLockPin: "",
  premiumPlanActive: false,
  premiumPlanId: null,
  premiumActivatedAtMs: null,
};

export interface JaanifyPremiumPlan {
  id: "couple_monthly" | "couple_yearly";
  name: string;
  priceLabel: string;
  periodLabel: string;
  badge?: string;
  features: string[];
}

export const JAANIFY_PREMIUM_PLANS: readonly JaanifyPremiumPlan[] = [
  {
    id: "couple_monthly",
    name: "Couple Plus",
    priceLabel: "$2.99",
    periodLabel: "per month",
    features: [
      "View anyone's partner status",
      "Important dates & countdowns",
      "Shared memories & love notes",
      "Couple goals, wishlist & reminders",
    ],
  },
  {
    id: "couple_yearly",
    name: "Couple Pro",
    priceLabel: "$20.99",
    periodLabel: "per year · Save 42%",
    badge: "Best Value",
    features: [
      "All Couple Plus features included",
      "View anyone's partner status",
      "Priority KYC & couple badge",
      "Private reminders & space themes",
    ],
  },
] as const;

export function isPartnerFacilityLocked(
  facilityId: CoupleSectionId | "reminders",
  hasPremium: boolean
): boolean {
  if (hasPremium) return false;
  return [
    "dates",
    "about",
    "likes",
    "memories",
    "wishlist",
    "goals",
    "reminders",
    "notes",
  ].includes(facilityId);
}

export function validateGroupName(name: string): string | null {
  const clean = name.trim();
  if (clean.length < 2) return "Enter a group name (at least 2 characters).";
  if (clean.length > 60) return "Group name must be 60 characters or fewer.";
  return null;
}

export interface PreferenceItem {
  kind: "Like" | "Dislike";
  category: string;
  text: string;
}

export const PREFERENCE_CATEGORIES = ["Food", "Movies", "Music", "Gifts", "Activities", "Other"] as const;

export interface IncomingInvite {
  senderUid: string;
  createdAtMs: number | null;
}

export interface OutgoingInvite {
  recipientUid: string;
  createdAtMs: number | null;
}

export interface CoupleMembership {
  coupleId: string;
}

export interface CoupleRecord {
  id: string;
  first: string;
  second: string;
  active: boolean;
  startDate: string;
  createdAtMs: number | null;
  endedAtMs?: number | null;
}

export interface CoupleEntry {
  id: string;
  title: string;
  description: string;
  author: string;
  createdAtMs: number | null;
  updatedAtMs: number | null;
  // Dates
  category?: string;
  date?: string;
  annual?: boolean;
  reminder?: string;
  // Memories
  location?: string;
  // Wishlist
  price?: string;
  priority?: string;
  completed?: boolean;
  image?: string;
  // Goals
  startDate?: string;
  progress?: number;
  status?: "Pending" | "In progress" | "Completed";
  milestones?: string;
  completedDate?: string;
  // Notes
  background?: "Blush" | "Rose" | "Lavender";
  replyTo?: string;
}

export interface PersonalReminder {
  id: string;
  title: string;
  description: string;
  author: string;
  createdAtMs: number | null;
  updatedAtMs: number | null;
  whenMs: number;
  snoozeUntilMs: number | null;
  repeat: "None" | "Daily" | "Weekly" | "Monthly" | "Yearly";
  priority: "Low" | "Normal" | "High";
  notify: boolean;
  completed: boolean;
}

export interface FavoriteNote {
  noteId: string;
  coupleId: string;
  createdAtMs: number | null;
}

export interface CoupleEntitlement {
  active: boolean;
  planId: string | null;
  expiresAtMs: number | null;
  status?: "active" | "grace_period" | "inactive" | "rejected";
  productId?: string | null;
  orderId?: string | null;
  autoRenewing?: boolean;
  provider?: "google_play_billing" | "preview";
}

export type PairingState =
  | { status: "checking" }
  | { status: "unconnected" }
  | {
      status: "invitation_pending";
      outgoing: OutgoingInvite[];
      incoming: IncomingInvite[];
    }
  | {
      status: "connected";
      couple: CoupleRecord;
      partnerUid: string;
    };

export function derivePairingState(
  currentUid: string,
  membership: CoupleMembership | null | undefined,
  couple: CoupleRecord | null | undefined,
  outgoing: OutgoingInvite[],
  incoming: IncomingInvite[]
): PairingState {
  if (membership === undefined) {
    return { status: "checking" };
  }
  if (membership && couple === undefined) {
    return { status: "checking" };
  }
  if (couple && couple.active && (couple.first === currentUid || couple.second === currentUid)) {
    const partnerUid = couple.first === currentUid ? couple.second : couple.first;
    return { status: "connected", couple, partnerUid };
  }
  if (outgoing.length > 0 || incoming.length > 0) {
    return { status: "invitation_pending", outgoing, incoming };
  }
  return { status: "unconnected" };
}

export function buildDirectChatId(uidA: string, uidB: string): string {
  const sorted = [uidA.trim(), uidB.trim()].sort();
  return `${sorted[0]}__${sorted[1]}`;
}

export function canApproveSeparation(request: SeparationRequest | null, currentUid: string): boolean {
  if (!request || request.status !== "pending") return false;
  return request.requestedBy !== currentUid;
}

export function formatCallDuration(seconds: number | undefined | null): string {
  if (!seconds || seconds <= 0) return "";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins === 0) return `${secs} sec`;
  return `${mins} min ${String(secs).padStart(2, "0")} sec`;
}

export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, "")
    .replace(/[^a-z0-9_]/g, "")
    .slice(0, 30);
}

export function validateUsername(raw: string): string | null {
  const clean = raw.trim().replace(/^@+/, "");
  if (!clean) return null; // optional
  if (clean.length < 3 || clean.length > 30) {
    return "Username must be 3 to 30 characters.";
  }
  if (!/^[a-zA-Z0-9_]+$/.test(clean)) {
    return "Username can only contain letters, numbers, and underscores.";
  }
  return null;
}

export function dateText(date = new Date()): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function dayNumber(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + "T00:00:00Z");
  const millis = date.valueOf();
  return Number.isFinite(millis) && date.toISOString().slice(0, 10) === value
    ? millis / 86_400_000
    : null;
}

export function daysUntil(value: string, annual: boolean, today = dateText()): number | null {
  const start = dayNumber(today);
  const event = dayNumber(value);
  if (event === null || start === null) return null;
  if (event >= start) return event - start;
  if (!annual) return null;
  const currentYear = Number(today.slice(0, 4));
  for (let year = currentYear; year <= currentYear + 1; year++) {
    const candidate =
      dayNumber(String(year) + value.slice(4)) ??
      (value.endsWith("-02-29") ? dayNumber(String(year) + "-02-28") : null);
    if (candidate !== null && candidate >= start) return candidate - start;
  }
  return null;
}

export function daysTogether(startDate: string, today = dateText()): number {
  const start = dayNumber(startDate);
  const current = dayNumber(today);
  if (start === null || current === null) return 0;
  return Math.max(0, current - start);
}

export function isValidAccountId(value: string): boolean {
  return /^[A-Za-z0-9_-]{1,128}$/.test(value.trim());
}

export function isAcceptedHttpsUrl(value: string): boolean {
  if (!value) return true;
  if (value.length > 1000) return false;
  return /^https:\/\/[^\s]+$/i.test(value);
}

export function isAcceptedImageSource(value: string): boolean {
  if (!value) return true;
  if (isAcceptedHttpsUrl(value)) return true;
  if (value.length <= 260_000 && /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(value)) {
    return true;
  }
  return false;
}

export function isAcceptedAudioSource(value: string): boolean {
  if (!value) return true;
  if (isAcceptedHttpsUrl(value)) return true;
  if (
    value.length <= 320_000 &&
    /^data:audio\/(webm|ogg|mp4|mpeg|wav|aac)(;codecs=[^;]+)?;base64,[A-Za-z0-9+/=]+$/i.test(value)
  ) {
    return true;
  }
  return false;
}

export function validateMessageText(text: string, hasAttachment = false): string | null {
  const trimmed = text.trim();
  if (!trimmed && !hasAttachment) return "Write a message before sending.";
  if (trimmed.length > 2000) return "Messages must be 2,000 characters or fewer.";
  return null;
}

export function validateProfile(profile: CoupleProfile): string | null {
  if (profile.name.length > 100) return "Name must be 100 characters or fewer.";
  const usernameErr = validateUsername(profile.username || "");
  if (usernameErr) return usernameErr;
  if (profile.nickname.length > 100) return "Nickname must be 100 characters or fewer.";
  if (profile.birthday && dayNumber(profile.birthday) === null) {
    return "Enter birthday as YYYY-MM-DD.";
  }
  if (profile.bio.length > 800) return "Bio must be 800 characters or fewer.";
  if (profile.occupation.length > 120) return "Occupation must be 120 characters or fewer.";
  if (profile.hobbies.length > 400) return "Hobbies must be 400 characters or fewer.";
  if (profile.interests.length > 400) return "Interests must be 400 characters or fewer.";
  if (profile.food.length > 240) return "Favourite food must be 240 characters or fewer.";
  if (profile.color.length > 80) return "Favourite colour must be 80 characters or fewer.";
  if (profile.music.length > 240) return "Favourite music must be 240 characters or fewer.";
  if (profile.places.length > 400) return "Favourite places must be 400 characters or fewer.";
  if ((profile.city || "").length > 120) return "City must be 120 characters or fewer.";
  if ((profile.phone || "").length > 32) return "Phone must be 32 characters or fewer.";
  if ((profile.email || "").length > 160) return "Email must be 160 characters or fewer.";
  if ((profile.website || "").length > 200) return "Website must be 200 characters or fewer.";
  if ((profile.relationshipStatus || "").length > 60) {
    return "Relationship status must be 60 characters or fewer.";
  }
  if (!isAcceptedImageSource(profile.photo)) {
    return "Upload a valid photo or enter an HTTPS photo URL.";
  }
  if (!isAcceptedImageSource(profile.coverPhoto || "")) {
    return "Upload a valid cover photo or enter an HTTPS image URL.";
  }
  if (profile.preferences.length > 4000) {
    return "Saved preferences must be 4,000 characters or fewer.";
  }
  return null;
}

export function deriveGoalState(
  progressInput: number,
  existingCompletedDate = "",
  today = dateText()
): { progress: number; status: "Pending" | "In progress" | "Completed"; completedDate: string } | null {
  if (!Number.isInteger(progressInput) || progressInput < 0 || progressInput > 100) {
    return null;
  }
  if (progressInput === 100) {
    return {
      progress: 100,
      status: "Completed",
      completedDate: existingCompletedDate || today,
    };
  }
  return {
    progress: progressInput,
    status: progressInput > 0 ? "In progress" : "Pending",
    completedDate: "",
  };
}

export function parsePreferences(raw: string): PreferenceItem[] {
  if (!raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed
        .filter(
          (item): item is PreferenceItem =>
            item &&
            typeof item === "object" &&
            (item.kind === "Like" || item.kind === "Dislike") &&
            typeof item.category === "string" &&
            typeof item.text === "string" &&
            item.text.trim().length > 0
        )
        .map((item) => ({
          kind: item.kind,
          category: item.category.slice(0, 40),
          text: item.text.trim().slice(0, 180),
        }));
    }
  } catch {
    // Fall back to newline parsing
  }
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((text) => ({ kind: "Like" as const, category: "Other", text: text.slice(0, 180) }));
}

export function serializePreferences(items: PreferenceItem[]): string {
  return JSON.stringify(items);
}

export function validateSupportTicket(subject: string, message: string, category: string): string | null {
  const s = subject.trim();
  const m = message.trim();
  if (!s) return "Enter a subject for your request.";
  if (s.length > 140) return "Subject must be 140 characters or fewer.";
  if (!m) return "Describe the issue or question.";
  if (m.length > 2000) return "Message must be 2,000 characters or fewer.";
  if (!["Account", "Pairing", "Privacy", "Bug", "Feedback"].includes(category)) {
    return "Select a valid support category.";
  }
  return null;
}

export interface CountryDialCode {
  iso: string;
  name: string;
  dial: string;
}

export const COUNTRY_DIAL_CODES: readonly CountryDialCode[] = [
  { iso: "PK", name: "Pakistan", dial: "+92" },
  { iso: "US", name: "United States", dial: "+1" },
  { iso: "GB", name: "United Kingdom", dial: "+44" },
  { iso: "AE", name: "United Arab Emirates", dial: "+971" },
  { iso: "SA", name: "Saudi Arabia", dial: "+966" },
  { iso: "IN", name: "India", dial: "+91" },
  { iso: "CA", name: "Canada", dial: "+1" },
  { iso: "AU", name: "Australia", dial: "+61" },
  { iso: "DE", name: "Germany", dial: "+49" },
  { iso: "TR", name: "Turkey", dial: "+90" },
] as const;

export function normalizePhoneNumber(dialCode: string, rawLocal: string): string {
  const cleanDial = dialCode.startsWith("+") ? dialCode.replace(/[^\d+]/g, "") : `+${dialCode.replace(/\D/g, "")}`;
  const trimmed = rawLocal.trim();
  if (trimmed.startsWith("+")) {
    return `+${trimmed.replace(/\D/g, "")}`;
  }
  const digits = trimmed.replace(/\D/g, "").replace(/^0+/, "");
  return `${cleanDial}${digits}`;
}

export function validatePhoneNumber(e164: string): string | null {
  const clean = e164.trim();
  if (!/^\+[1-9]\d{7,14}$/.test(clean)) {
    return "Enter a valid phone number with country code (8 to 15 digits).";
  }
  return null;
}

export function validateOtpCode(code: string): string | null {
  if (!/^\d{6}$/.test(code.trim())) {
    return "Enter the 6-digit verification code sent to your phone.";
  }
  return null;
}
