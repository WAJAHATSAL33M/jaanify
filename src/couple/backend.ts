import { FirebaseAuthentication } from "@capacitor-firebase/authentication";
import { Capacitor } from "@capacitor/core";
import { resolveApiUrl } from "../config/apiBase";
import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  GoogleAuthProvider,
  linkWithCredential,
  linkWithPhoneNumber,
  linkWithPopup,
  onAuthStateChanged,
  PhoneAuthProvider,
  reauthenticateWithCredential,
  RecaptchaVerifier,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCustomToken,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut,
  updateProfile,
  type ConfirmationResult,
  type UserCredential,
} from "firebase/auth";
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentData,
} from "firebase/firestore";
import { releaseDeviceForAccount } from "../auth/deviceGuardClient";
import {
  buildDirectChatId,
  dateText,
  DEFAULT_PRIVACY_SETTINGS,
  isAcceptedAudioSource,
  isAcceptedImageSource,
  isValidAccountId,
  normalizeUsername,
  PROFILE_DEFAULTS,
  validateEmailAddress,
  validateGroupName,
  validateMessageText,
  validateOtpCode,
  validatePhoneNumber,
  validateProfile,
  validateSupportTicket,
  type CallIceCandidate,
  type CallRecord,
  type CallType,
  type ChatMessage,
  type CoupleEntitlement,
  type CoupleEntry,
  type CoupleMembership,
  type CoupleProfile,
  type CoupleRecord,
  type CoupleSectionId,
  type DirectChat,
  type DirectoryUser,
  type FavoriteNote,
  type GroupChat,
  type IncomingInvite,
  type MessageReplyPreview,
  type MessageScope,
  type OutgoingInvite,
  type PartnerMessage,
  type PersonalReminder,
  type SeparationRequest,
  type UserPrivacySettings,
  type VerificationRecord,
} from "./model";
import { matchDirectoryUserByQuery } from "./contacts";
import { getJaanifyFirebase, handleFirestoreError, OperationType } from "./firebase";
import { clearNativePushToken } from "../notifications/nativeNotifications";

export interface SendMessageOptions {
  imageUrl?: string;
  audioUrl?: string;
  audioDurationSec?: number;
  replyTo?: MessageReplyPreview | null;
  forwarded?: boolean;
  authorName?: string;
}

export type ChatFlagField = "archivedBy" | "lockedBy" | "hiddenBy" | "mutedBy" | "pinnedBy";

export interface AuthUser {
  uid: string;
  email: string;
  phoneNumber: string | null;
  displayName: string;
  emailVerified: boolean;
  providers: string[];
  needsProfileSetup?: boolean;
}

export interface CustomVerificationConfig {
  emailConfigured: boolean;
  emailProvider: string | null;
  phoneConfigured: boolean;
  phoneProvider: string | null;
  firebaseAdminConfigured: boolean;
}

export type Unsubscribe = () => void;

export interface JaanifyBackend {
  readonly mode: "firebase" | "test";
  readonly projectId: string;
  subscribeAuth(callback: (user: AuthUser | null) => void): Unsubscribe;
  signIn(email: string, password: string): Promise<void>;
  signInWithGoogle(): Promise<void>;
  signUp(fullName: string, email: string, password: string): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  startPhoneSignIn(e164Phone: string, recaptchaContainerId: string): Promise<string>;
  verifyPhoneCode(verificationId: string, code: string): Promise<{ isNewProfile: boolean }>;
  completePhoneOnboarding(
    displayName: string,
    optionalEmail?: string,
    optionalPassword?: string
  ): Promise<void>;
  linkOptionalEmailPassword(email: string, password: string): Promise<void>;
  linkGoogleAccount(): Promise<void>;
  getCustomVerificationConfig(): Promise<CustomVerificationConfig>;
  sendEmailVerificationLink(): Promise<void>;
  sendEmailVerificationOtp(email?: string): Promise<{
    sent: boolean;
    alreadyVerified?: boolean;
    email?: string;
    resendCooldownSec?: number;
    testPreviewCode?: string;
  }>;
  confirmEmailVerificationOtp(
    code: string,
    email?: string
  ): Promise<{
    verified: boolean;
    email?: string;
    firebaseAuthSynced: boolean;
  }>;
  sendCustomPhoneOtp(e164Phone: string): Promise<{
    sent: boolean;
    phone?: string;
    resendCooldownSec?: number;
    testPreviewCode?: string;
  }>;
  confirmCustomPhoneOtp(
    e164Phone: string,
    code: string
  ): Promise<{
    verified: boolean;
    phone?: string;
    firebaseAuthSynced: boolean;
  }>;
  refreshAuthUser(): Promise<AuthUser | null>;
  startLinkPhoneNumber(e164Phone: string, recaptchaContainerId: string): Promise<string>;
  confirmLinkPhoneNumber(verificationId: string, code: string): Promise<void>;
  getIdToken(forceRefresh?: boolean): Promise<string | null>;
  logout(): Promise<void>;
  deleteAccount(uid: string, currentPassword: string, activeCoupleId: string | null): Promise<void>;

  // User discovery & multi-user WhatsApp-style messaging (100% real-time Firestore)
  syncDirectoryProfile(uid: string, profile: Partial<DirectoryUser>): Promise<void>;
  subscribeDirectoryUsers(currentUid: string, cb: (users: DirectoryUser[]) => void): Unsubscribe;
  searchUsers(queryText: string, currentUid: string): Promise<DirectoryUser[]>;
  subscribeDirectChats(uid: string, cb: (chats: DirectChat[]) => void): Unsubscribe;
  openOrCreateDirectChat(
    currentUid: string,
    currentName: string,
    currentPhoto: string,
    target: DirectoryUser
  ): Promise<DirectChat>;
  subscribeDirectMessages(
    chatId: string,
    cb: (messages: ChatMessage[] | undefined) => void,
    onError: (message: string) => void
  ): Unsubscribe;
  sendDirectMessage(
    chatId: string,
    authorUid: string,
    recipientUid: string,
    text: string,
    options?: string | SendMessageOptions
  ): Promise<void>;
  markDirectChatRead(chatId: string, uid: string): Promise<void>;
  toggleDirectChatArchive(chatId: string, uid: string, archived: boolean): Promise<void>;
  toggleDirectChatLock(chatId: string, uid: string, locked: boolean): Promise<void>;
  toggleDirectChatFlag(chatId: string, uid: string, field: ChatFlagField, enabled: boolean): Promise<void>;

  // WhatsApp-style Group Chats
  subscribeGroupChats(uid: string, cb: (groups: GroupChat[]) => void): Unsubscribe;
  createGroupChat(params: {
    creatorUid: string;
    creatorName: string;
    creatorPhoto: string;
    name: string;
    description?: string;
    members: DirectoryUser[];
  }): Promise<GroupChat>;
  subscribeGroupMessages(
    groupId: string,
    cb: (messages: ChatMessage[] | undefined) => void,
    onError: (message: string) => void
  ): Unsubscribe;
  sendGroupMessage(
    groupId: string,
    authorUid: string,
    authorName: string,
    text: string,
    options?: SendMessageOptions
  ): Promise<void>;
  markGroupChatRead(groupId: string, uid: string): Promise<void>;
  toggleGroupFlag(groupId: string, uid: string, field: ChatFlagField, enabled: boolean): Promise<void>;
  addGroupMember(groupId: string, member: DirectoryUser): Promise<void>;
  leaveGroupChat(groupId: string, uid: string): Promise<void>;

  // WhatsApp Message Actions (React, Star, Hide, Delete)
  reactToMessage(
    scope: MessageScope,
    threadId: string,
    messageId: string,
    uid: string,
    emoji: string
  ): Promise<void>;
  toggleStarMessage(
    scope: MessageScope,
    threadId: string,
    messageId: string,
    uid: string,
    starred: boolean
  ): Promise<void>;
  toggleHideMessage(
    scope: MessageScope,
    threadId: string,
    messageId: string,
    uid: string,
    hidden: boolean
  ): Promise<void>;
  deleteMessage(
    scope: MessageScope,
    threadId: string,
    messageId: string,
    uid: string,
    forEveryone: boolean
  ): Promise<void>;
  editMessage(
    scope: MessageScope,
    threadId: string,
    messageId: string,
    uid: string,
    newText: string
  ): Promise<void>;
  markMessagesRead(
    scope: MessageScope,
    threadId: string,
    uid: string,
    messageIds: string[]
  ): Promise<void>;

  // Message Yourself (personal chat notes)
  subscribeSelfMessages(uid: string, cb: (messages: ChatMessage[]) => void): Unsubscribe;
  sendSelfMessage(uid: string, text: string, options?: string | SendMessageOptions): Promise<void>;

  // Calls & WebRTC signaling (Direct & Group Calls)
  subscribeCalls(uid: string, cb: (calls: CallRecord[]) => void): Unsubscribe;
  startCall(params: {
    callerUid: string;
    callerName: string;
    callerPhoto: string;
    calleeUid: string;
    calleeName: string;
    calleePhoto: string;
    callType: CallType;
    offer: string;
    isGroupCall?: boolean;
    groupId?: string;
    groupName?: string;
    extraParticipantUids?: string[];
  }): Promise<CallRecord>;
  answerCall(callId: string, answer: string): Promise<void>;
  endCall(callId: string, durationSec: number): Promise<void>;
  declineCall(callId: string, missed?: boolean): Promise<void>;
  addCallIceCandidate(callId: string, senderUid: string, candidateJson: string): Promise<void>;
  subscribeCallCandidates(
    callId: string,
    cb: (candidates: CallIceCandidate[]) => void
  ): Unsubscribe;

  // Partner Pairing & Mutual Consent Separation
  subscribeMembership(uid: string, cb: (m: CoupleMembership | null) => void): Unsubscribe;
  subscribeCouple(coupleId: string, cb: (c: CoupleRecord | null) => void): Unsubscribe;
  subscribeIncomingInvites(
    uid: string,
    cb: (list: IncomingInvite[]) => void,
    onError: (m: string) => void
  ): Unsubscribe;
  subscribeOutgoingInvites(
    uid: string,
    cb: (list: OutgoingInvite[]) => void,
    onError: (m: string) => void
  ): Unsubscribe;

  sendInvitation(senderUid: string, recipientUid: string): Promise<void>;
  cancelOutgoingInvitation(senderUid: string, recipientUid: string): Promise<void>;
  acceptInvitation(recipientUid: string, senderUid: string): Promise<void>;
  declineInvitation(recipientUid: string, senderUid: string): Promise<void>;
  disconnectCouple(coupleId: string): Promise<void>;

  subscribeSeparationRequest(
    coupleId: string,
    cb: (req: SeparationRequest | null) => void
  ): Unsubscribe;
  sendSeparationRequest(coupleId: string, requestedByUid: string): Promise<void>;
  approveSeparationRequest(coupleId: string, responderUid: string): Promise<void>;
  declineSeparationRequest(coupleId: string, responderUid: string): Promise<void>;
  cancelSeparationRequest(coupleId: string): Promise<void>;

  // Profiles, KYC Verification & Privacy Settings
  subscribeProfile(uid: string, cb: (p: CoupleProfile | null) => void): Unsubscribe;
  saveProfile(uid: string, profile: CoupleProfile): Promise<void>;
  subscribeEntitlement(uid: string, cb: (e: CoupleEntitlement | null) => void): Unsubscribe;
  subscribeVerification(uid: string, cb: (v: VerificationRecord | null) => void): Unsubscribe;
  submitVerification(
    uid: string,
    idDocType: string,
    idDocPreview: string,
    selfiePreview: string,
    applicantSnapshot?: {
      name?: string;
      email?: string;
      phone?: string;
      emailVerified?: boolean;
      phoneVerified?: boolean;
    }
  ): Promise<void>;
  subscribeAllVerifications(
    cb: (records: VerificationRecord[]) => void,
    onError: (message: string) => void
  ): Unsubscribe;
  reviewVerification(
    targetUid: string,
    decision: "verified" | "rejected",
    reviewNote?: string,
    reviewerEmail?: string
  ): Promise<void>;
  subscribePrivacySettings(uid: string, cb: (s: UserPrivacySettings) => void): Unsubscribe;
  savePrivacySettings(uid: string, settings: UserPrivacySettings): Promise<void>;

  // Exclusive Partner Chat
  subscribeMessages(
    coupleId: string,
    cb: (messages: PartnerMessage[] | undefined) => void,
    onError: (message: string) => void
  ): Unsubscribe;
  sendMessage(
    coupleId: string,
    authorUid: string,
    text: string,
    options?: string | SendMessageOptions
  ): Promise<void>;

  // Couple Space Entries
  subscribeCoupleEntries(
    coupleId: string,
    section: Exclude<CoupleSectionId, "about" | "likes">,
    cb: (entries: CoupleEntry[]) => void,
    onError: (message: string) => void
  ): Unsubscribe;
  createCoupleEntry(
    coupleId: string,
    section: Exclude<CoupleSectionId, "about" | "likes">,
    authorUid: string,
    payload: Record<string, unknown>
  ): Promise<void>;
  updateCoupleEntry(
    coupleId: string,
    section: Exclude<CoupleSectionId, "about" | "likes" | "notes">,
    entryId: string,
    expectedUpdatedAtMs: number | null,
    changes: Record<string, unknown>
  ): Promise<void>;
  deleteCoupleEntry(
    coupleId: string,
    section: Exclude<CoupleSectionId, "about" | "likes" | "notes">,
    entryId: string
  ): Promise<void>;

  // Personal Reminders & Favorites
  subscribeReminders(
    uid: string,
    cb: (items: PersonalReminder[]) => void,
    onError: (message: string) => void
  ): Unsubscribe;
  createReminder(
    uid: string,
    payload: Omit<PersonalReminder, "id" | "author" | "createdAtMs" | "updatedAtMs">
  ): Promise<void>;
  updateReminder(
    uid: string,
    reminderId: string,
    expectedUpdatedAtMs: number | null,
    changes: Partial<Omit<PersonalReminder, "id" | "author" | "createdAtMs" | "updatedAtMs">>
  ): Promise<void>;
  deleteReminder(uid: string, reminderId: string): Promise<void>;

  subscribeFavorites(uid: string, cb: (items: FavoriteNote[]) => void): Unsubscribe;
  toggleFavoriteNote(
    uid: string,
    coupleId: string,
    noteId: string,
    isCurrentlyFavorite: boolean
  ): Promise<void>;

  submitSupportTicket(uid: string, category: string, subject: string, message: string): Promise<void>;
}

function toMillis(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (value && typeof (value as Timestamp).toMillis === "function") {
    return (value as Timestamp).toMillis();
  }
  return null;
}

function mapEntry(id: string, data: DocumentData): CoupleEntry {
  return {
    id,
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    author: String(data.author ?? ""),
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
    category: data.category !== undefined ? String(data.category) : undefined,
    date: data.date !== undefined ? String(data.date) : undefined,
    annual: typeof data.annual === "boolean" ? data.annual : undefined,
    reminder: data.reminder !== undefined ? String(data.reminder) : undefined,
    location: data.location !== undefined ? String(data.location) : undefined,
    price: data.price !== undefined ? String(data.price) : undefined,
    priority: data.priority !== undefined ? String(data.priority) : undefined,
    completed: typeof data.completed === "boolean" ? data.completed : undefined,
    image: data.image !== undefined ? String(data.image) : undefined,
    startDate: data.startDate !== undefined ? String(data.startDate) : undefined,
    progress: typeof data.progress === "number" ? data.progress : undefined,
    status: data.status as CoupleEntry["status"],
    milestones: data.milestones !== undefined ? String(data.milestones) : undefined,
    completedDate: data.completedDate !== undefined ? String(data.completedDate) : undefined,
    background: data.background as CoupleEntry["background"],
    replyTo: data.replyTo !== undefined ? String(data.replyTo) : undefined,
  };
}

function normalizeSendOptions(options?: string | SendMessageOptions): SendMessageOptions {
  if (!options) return {};
  if (typeof options === "string") return { imageUrl: options };
  return options;
}

function mapChatMessage(id: string, d: DocumentData, fallbackAuthor = ""): ChatMessage {
  return {
    id,
    text: String(d.text ?? ""),
    imageUrl: typeof d.imageUrl === "string" && d.imageUrl ? d.imageUrl : undefined,
    audioUrl: typeof d.audioUrl === "string" && d.audioUrl ? d.audioUrl : undefined,
    audioDurationSec: typeof d.audioDurationSec === "number" ? d.audioDurationSec : undefined,
    author: String(d.author ?? fallbackAuthor),
    authorName: typeof d.authorName === "string" && d.authorName ? d.authorName : undefined,
    createdAtMs: toMillis(d.createdAt),
    editedAtMs: toMillis(d.editedAt),
    readBy: Array.isArray(d.readBy) ? d.readBy.map(String) : [],
    replyToId: typeof d.replyToId === "string" && d.replyToId ? d.replyToId : undefined,
    replyToText: typeof d.replyToText === "string" && d.replyToText ? d.replyToText : undefined,
    replyToAuthor: typeof d.replyToAuthor === "string" && d.replyToAuthor ? d.replyToAuthor : undefined,
    reactions:
      d.reactions && typeof d.reactions === "object"
        ? (d.reactions as Record<string, string>)
        : undefined,
    starredBy: Array.isArray(d.starredBy) ? d.starredBy.map(String) : [],
    hiddenBy: Array.isArray(d.hiddenBy) ? d.hiddenBy.map(String) : [],
    deletedFor: Array.isArray(d.deletedFor) ? d.deletedFor.map(String) : [],
    deletedForEveryone: Boolean(d.deletedForEveryone),
    forwarded: Boolean(d.forwarded),
  };
}

function mapProfile(data: DocumentData): CoupleProfile {
  return {
    name: String(data.name ?? ""),
    username: String(data.username ?? ""),
    nickname: String(data.nickname ?? ""),
    birthday: String(data.birthday ?? ""),
    bio: String(data.bio ?? ""),
    occupation: String(data.occupation ?? ""),
    hobbies: String(data.hobbies ?? ""),
    interests: String(data.interests ?? ""),
    food: String(data.food ?? ""),
    color: String(data.color ?? ""),
    music: String(data.music ?? ""),
    places: String(data.places ?? ""),
    phone: String(data.phone ?? ""),
    email: String(data.email ?? ""),
    city: String(data.city ?? ""),
    website: String(data.website ?? ""),
    relationshipStatus: String(data.relationshipStatus ?? ""),
    photo: String(data.photo ?? ""),
    coverPhoto: String(data.coverPhoto ?? ""),
    preferences: String(data.preferences ?? ""),
    shared: Boolean(data.shared),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

function mapDirectoryUser(id: string, data: DocumentData): DirectoryUser {
  return {
    uid: id,
    name: String(data.name ?? "Jaanify User"),
    username: String(data.username ?? ""),
    phone: typeof data.phone === "string" && data.phone ? data.phone : undefined,
    email: typeof data.email === "string" && data.email ? data.email : undefined,
    photo: String(data.photo ?? ""),
    bio: String(data.bio ?? ""),
    verified: Boolean(data.verified),
    emailVerified: typeof data.emailVerified === "boolean" ? data.emailVerified : undefined,
    phoneVerified: typeof data.phoneVerified === "boolean" ? data.phoneVerified : undefined,
    online: Boolean(data.online),
    lastSeenMs: toMillis(data.lastSeen),
    hasPartner: typeof data.hasPartner === "boolean" ? data.hasPartner : undefined,
    partnerUid: typeof data.partnerUid === "string" && data.partnerUid ? data.partnerUid : undefined,
    partnerName:
      typeof data.partnerName === "string" && data.partnerName ? data.partnerName : undefined,
    partnerPhoto:
      typeof data.partnerPhoto === "string" && data.partnerPhoto ? data.partnerPhoto : undefined,
    showPartnerOnProfile:
      typeof data.showPartnerOnProfile === "boolean" ? data.showPartnerOnProfile : true,
    coupleStartDate:
      typeof data.coupleStartDate === "string" && data.coupleStartDate
        ? data.coupleStartDate
        : undefined,
  };
}

function mapDirectChat(id: string, d: DocumentData): DirectChat {
  const parts = Array.isArray(d.participants) ? d.participants.map(String) : ["", ""];
  return {
    id,
    participants: [parts[0] ?? "", parts[1] ?? ""],
    participantNames:
      d.participantNames && typeof d.participantNames === "object"
        ? (d.participantNames as Record<string, string>)
        : {},
    participantPhotos:
      d.participantPhotos && typeof d.participantPhotos === "object"
        ? (d.participantPhotos as Record<string, string>)
        : {},
    lastMessageText: String(d.lastMessageText ?? ""),
    lastMessageAtMs: toMillis(d.lastMessageAt),
    lastMessageAuthor: String(d.lastMessageAuthor ?? ""),
    archivedBy: Array.isArray(d.archivedBy) ? d.archivedBy.map(String) : [],
    lockedBy: Array.isArray(d.lockedBy) ? d.lockedBy.map(String) : [],
    hiddenBy: Array.isArray(d.hiddenBy) ? d.hiddenBy.map(String) : [],
    mutedBy: Array.isArray(d.mutedBy) ? d.mutedBy.map(String) : [],
    pinnedBy: Array.isArray(d.pinnedBy) ? d.pinnedBy.map(String) : [],
    unreadBy:
      d.unreadBy && typeof d.unreadBy === "object"
        ? (d.unreadBy as Record<string, number>)
        : {},
  };
}

function mapGroupChat(id: string, d: DocumentData): GroupChat {
  return {
    id,
    name: String(d.name ?? "Group"),
    description: String(d.description ?? ""),
    photo: String(d.photo ?? ""),
    createdBy: String(d.createdBy ?? ""),
    adminUids: Array.isArray(d.adminUids) ? d.adminUids.map(String) : [],
    memberUids: Array.isArray(d.memberUids) ? d.memberUids.map(String) : [],
    memberNames:
      d.memberNames && typeof d.memberNames === "object"
        ? (d.memberNames as Record<string, string>)
        : {},
    memberPhotos:
      d.memberPhotos && typeof d.memberPhotos === "object"
        ? (d.memberPhotos as Record<string, string>)
        : {},
    lastMessageText: String(d.lastMessageText ?? ""),
    lastMessageAtMs: toMillis(d.lastMessageAt),
    lastMessageAuthor: String(d.lastMessageAuthor ?? ""),
    lastMessageAuthorName: String(d.lastMessageAuthorName ?? ""),
    archivedBy: Array.isArray(d.archivedBy) ? d.archivedBy.map(String) : [],
    lockedBy: Array.isArray(d.lockedBy) ? d.lockedBy.map(String) : [],
    hiddenBy: Array.isArray(d.hiddenBy) ? d.hiddenBy.map(String) : [],
    mutedBy: Array.isArray(d.mutedBy) ? d.mutedBy.map(String) : [],
    pinnedBy: Array.isArray(d.pinnedBy) ? d.pinnedBy.map(String) : [],
    unreadBy:
      d.unreadBy && typeof d.unreadBy === "object"
        ? (d.unreadBy as Record<string, number>)
        : {},
    createdAtMs: toMillis(d.createdAt),
  };
}

function mapCallRecord(id: string, d: DocumentData): CallRecord {
  const parts = Array.isArray(d.participants) ? d.participants.map(String) : ["", ""];
  return {
    id,
    participants: parts,
    callerUid: String(d.callerUid ?? ""),
    callerName: String(d.callerName ?? "Caller"),
    callerPhoto: String(d.callerPhoto ?? ""),
    calleeUid: String(d.calleeUid ?? ""),
    calleeName: String(d.calleeName ?? "Recipient"),
    calleePhoto: String(d.calleePhoto ?? ""),
    callType: d.callType === "video" ? "video" : "audio",
    status: (d.status ?? "ended") as CallRecord["status"],
    isGroupCall: Boolean(d.isGroupCall),
    groupId: typeof d.groupId === "string" && d.groupId ? d.groupId : undefined,
    groupName: typeof d.groupName === "string" && d.groupName ? d.groupName : undefined,
    offer: typeof d.offer === "string" ? d.offer : undefined,
    answer: typeof d.answer === "string" ? d.answer : undefined,
    createdAtMs: toMillis(d.createdAt),
    startedAtMs: toMillis(d.startedAt),
    endedAtMs: toMillis(d.endedAt),
    durationSec: typeof d.durationSec === "number" ? d.durationSec : undefined,
  };
}

function resolveMessageCollectionPath(scope: MessageScope, threadId: string): string {
  if (scope === "partner") return `couples/${threadId}/messages`;
  if (scope === "direct") return `directChats/${threadId}/messages`;
  if (scope === "group") return `groupChats/${threadId}/messages`;
  return `couplePersonal/${threadId}/selfMessages`;
}

function formatAuthError(error: unknown, fallback: string): Error {
  const code = (error as { code?: string })?.code;
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  switch (code) {
    case "auth/email-already-in-use":
      return new Error("This email already has an account. Log in instead.");
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return new Error("Incorrect email or password. Please check your details and try again.");
    case "auth/weak-password":
      return new Error("Use a password with at least 6 characters.");
    case "auth/invalid-email":
      return new Error("Enter a valid email address.");
    case "auth/too-many-requests":
      return new Error("Too many attempts. Please wait a moment and try again.");
    case "auth/requires-recent-login":
      return new Error("Please re-enter your current password to confirm account deletion.");
    case "auth/invalid-phone-number":
      return new Error("Enter a valid phone number including your country code.");
    case "auth/invalid-verification-code":
      return new Error("Incorrect 6-digit verification code. Check the SMS and try again.");
    case "auth/code-expired":
      return new Error("This verification code expired. Request a new SMS code.");
    case "auth/captcha-check-failed":
      return new Error(
        host
          ? `reCAPTCHA check failed on ${host}. Add "${host}" under Firebase Authentication → Settings → Authorized domains, then refresh.`
          : "reCAPTCHA security check failed. Add this domain to Authorized domains in Firebase Console and refresh."
      );
    case "auth/unauthorized-domain":
      return new Error(
        host
          ? `This domain (${host}) is not authorized for Firebase Authentication. Add "${host}" in Firebase Authentication → Settings → Authorized domains, then refresh.`
          : "Add this app domain to Authorized domains in your Firebase Authentication console."
      );
    case "auth/invalid-app-credential":
      return new Error(
        "Firebase could not verify this app for phone authentication (auth/invalid-app-credential). Check Phone sign-in and reCAPTCHA app verification in Firebase."
      );
    case "auth/app-not-authorized":
      return new Error(
        "This app is not authorized to use Firebase Phone Authentication (auth/app-not-authorized). Check the Firebase project and API key restrictions."
      );
    case "auth/missing-app-credential":
      return new Error("reCAPTCHA verification did not finish. Refresh the page and try again.");
    case "auth/billing-not-enabled":
      return new Error(
        "Real SMS requires Firebase Blaze billing. To test for free, add this phone number under Authentication → Sign-in method → Phone → Phone numbers for testing."
      );
    case "auth/quota-exceeded":
      return new Error(
        "Firebase SMS quota exceeded. Use a Test Phone Number in Firebase Console or try again later."
      );
    case "auth/credential-already-in-use":
      return new Error(
        "This email or Google account is already linked to another Jaanify profile. Sign in with Google directly instead."
      );
    case "auth/provider-already-linked":
      return new Error("This sign-in method is already linked to your account.");
    case "auth/operation-not-allowed":
      return new Error(
        "This sign-in method is disabled in Firebase Console. Enable Google and/or Phone under Authentication → Sign-in method."
      );
    case "auth/popup-closed-by-user":
      return new Error("Google sign-in popup was closed before completing.");
    case "auth/cancelled-popup-request":
      return new Error("Previous Google sign-in attempt was cancelled. Please try again.");
    case "auth/popup-blocked":
      return new Error("Pop-up was blocked by your browser. Allow pop-ups for Jaanify and try again.");
    case "auth/account-exists-with-different-credential":
      return new Error(
        "An account already exists with this email using a different sign-in method. Sign in with that method first."
      );
    case "auth/network-request-failed":
      return new Error("Network error reaching Firebase. Check your connection and try again.");
    case "auth/internal-error":
      return new Error(
        host
          ? `Firebase Auth returned an internal error. Verify "${host}" is in Authorized domains and Phone sign-in is enabled (or use a Test Phone Number).`
          : "Firebase Auth returned an internal error. Verify Authorized domains and Phone sign-in settings."
      );
    default:
      console.error("Unhandled Firebase Auth error:", error);
      return new Error(code ? `${fallback} (${code})` : fallback);
  }
}

export function createFirebaseBackend(): JaanifyBackend {
  const { auth, db, projectId } = getJaanifyFirebase();
  let recaptchaVerifier: RecaptchaVerifier | null = null;
  const pendingConfirmations = new Map<string, ConfirmationResult>();
  const nativePhoneVerificationIds = new Set<string>();
  let phoneOnboardingPending = false;
  const authOverrides = new Set<() => void>();

  const startNativePhoneVerification = async (e164Phone: string): Promise<string> => {
    if (!Capacitor.isPluginAvailable("FirebaseAuthentication")) {
      throw new Error("Native Firebase Authentication is unavailable. Sync the Android project and rebuild.");
    }

    let resolveCodeSent!: (verificationId: string) => void;
    let rejectCodeSent!: (error: Error) => void;
    let timeout: ReturnType<typeof setTimeout> | null = null;
    const codeSentPromise = new Promise<string>((resolve, reject) => {
      resolveCodeSent = resolve;
      rejectCodeSent = reject;
      timeout = setTimeout(
        () => reject(new Error("Timed out waiting for Firebase to send the SMS code.")),
        60_000
      );
    });

    let codeSentListener: Awaited<ReturnType<typeof FirebaseAuthentication.addListener>> | null =
      null;
    let failureListener: Awaited<ReturnType<typeof FirebaseAuthentication.addListener>> | null =
      null;
    try {
      codeSentListener = await FirebaseAuthentication.addListener("phoneCodeSent", (event) => {
        resolveCodeSent(event.verificationId);
      });
      failureListener = await FirebaseAuthentication.addListener(
        "phoneVerificationFailed",
        (event) => {
          rejectCodeSent(Object.assign(new Error(event.message), event.code ? { code: event.code } : {}));
        }
      );

      const request = FirebaseAuthentication.signInWithPhoneNumber({
        phoneNumber: e164Phone.trim(),
        skipNativeAuth: true,
        timeout: 0,
      });
      const verificationId = await Promise.race([
        codeSentPromise,
        request.then(() => codeSentPromise),
      ]);
      await request;
      nativePhoneVerificationIds.add(verificationId);
      return verificationId;
    } catch (error) {
      throw formatAuthError(error, "Could not send SMS verification code using native Firebase Auth.");
    } finally {
      if (timeout) clearTimeout(timeout);
      await codeSentListener?.remove();
      await failureListener?.remove();
    }
  };

  return {
    mode: "firebase",
    projectId,

    subscribeAuth(callback) {
      const emitCurrent = () => {
        const user = auth.currentUser;
        if (!user) {
          callback(null);
          return;
        }
        callback({
          uid: user.uid,
          email: user.email ?? "",
          phoneNumber: user.phoneNumber ?? null,
          displayName:
            user.displayName || user.phoneNumber || user.email?.split("@")[0] || "Jaanify member",
          emailVerified: user.emailVerified,
          providers: user.providerData.map((p) => p.providerId),
          needsProfileSetup: phoneOnboardingPending,
        });
      };
      authOverrides.add(emitCurrent);
      const unsub = onAuthStateChanged(auth, () => emitCurrent());
      return () => {
        authOverrides.delete(emitCurrent);
        unsub();
      };
    },

    async signIn(email, password) {
      try {
        phoneOnboardingPending = false;
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } catch (error) {
        throw formatAuthError(error, "Could not sign in right now. Please try again.");
      }
    },

    async signInWithGoogle() {
      try {
        phoneOnboardingPending = false;
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        const credential = await signInWithPopup(auth, provider);
        const signedIn = credential.user;
        const cleanName = (
          signedIn.displayName ||
          signedIn.email?.split("@")[0] ||
          "Jaanify member"
        )
          .trim()
          .slice(0, 100);
        const defaultHandle = normalizeUsername(cleanName) || `user_${signedIn.uid.slice(0, 6)}`;
        const photoUrl = signedIn.photoURL || "";
        const profileRef = doc(db, "coupleProfiles", signedIn.uid);
        const existingProfile = await getDoc(profileRef).catch(() => null);
        if (!existingProfile?.exists()) {
          await setDoc(profileRef, {
            ...PROFILE_DEFAULTS,
            name: cleanName,
            email: signedIn.email ?? "",
            photo: photoUrl,
            username: defaultHandle,
            shared: false,
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
        const dirRef = doc(db, "userDirectory", signedIn.uid);
        const existingDir = await getDoc(dirRef).catch(() => null);
        if (!existingDir?.exists()) {
          await setDoc(
            dirRef,
            {
              uid: signedIn.uid,
              name: cleanName,
              username: defaultHandle,
              photo: photoUrl,
              bio: "",
              verified: false,
              emailVerified: signedIn.emailVerified,
              phoneVerified: Boolean(signedIn.phoneNumber),
              online: true,
              lastSeen: serverTimestamp(),
            },
            { merge: true }
          ).catch(() => {});
        } else {
          await setDoc(
            dirRef,
            {
              emailVerified: signedIn.emailVerified,
              phoneVerified: Boolean(signedIn.phoneNumber),
              online: true,
              lastSeen: serverTimestamp(),
            },
            { merge: true }
          ).catch(() => {});
        }
        authOverrides.forEach((fn) => fn());
      } catch (error) {
        throw formatAuthError(error, "Could not sign in with Google right now. Please try again.");
      }
    },

    async signUp(fullName, email, password) {
      const cleanName = fullName.trim().slice(0, 100);
      if (!cleanName) throw new Error("Enter your full name.");
      try {
        phoneOnboardingPending = false;
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(credential.user, { displayName: cleanName }).catch(() => {});
        await sendEmailVerification(credential.user).catch(() => {});
        const defaultHandle = normalizeUsername(cleanName) || `user_${credential.user.uid.slice(0, 6)}`;
        await setDoc(doc(db, "coupleProfiles", credential.user.uid), {
          ...PROFILE_DEFAULTS,
          name: cleanName,
          email: email.trim(),
          username: defaultHandle,
          shared: false,
          updatedAt: serverTimestamp(),
        }).catch(() => {});
        await setDoc(
          doc(db, "userDirectory", credential.user.uid),
          {
            uid: credential.user.uid,
            name: cleanName,
            username: defaultHandle,
            photo: "",
            bio: "",
            verified: false,
            emailVerified: false,
            phoneVerified: false,
            online: true,
            lastSeen: serverTimestamp(),
          },
          { merge: true }
        ).catch(() => {});
      } catch (error) {
        throw formatAuthError(error, "Could not create your account. Please try again.");
      }
    },

    async requestPasswordReset(email) {
      const cleanEmail = email.trim();
      if (!cleanEmail) throw new Error("Enter your email address first.");
      try {
        await sendPasswordResetEmail(auth, cleanEmail);
      } catch (error) {
        const code = (error as { code?: string })?.code;
        if (code === "auth/user-not-found") return;
        throw formatAuthError(error, "Could not send a password reset email.");
      }
    },

    async startPhoneSignIn(e164Phone, recaptchaContainerId) {
      const phoneError = validatePhoneNumber(e164Phone);
      if (phoneError) throw new Error(phoneError);

      if (Capacitor.getPlatform() === "android") {
        return startNativePhoneVerification(e164Phone);
      }

      // Prefer custom reCAPTCHA-free SMS OTP + signInWithCustomToken when configured on the server
      try {
        const cfgResp = await fetch(resolveApiUrl("/api/auth/phone-otp/config"));
        if (cfgResp.ok) {
          const cfg = (await cfgResp.json().catch(() => ({}))) as {
            customLoginConfigured?: boolean;
          };
          if (cfg.customLoginConfigured) {
            const cleanPhone = e164Phone.trim();
            const sendResp = await fetch(resolveApiUrl("/api/auth/phone-login/send"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ phone: cleanPhone }),
            });
            const sendData = (await sendResp.json().catch(() => ({}))) as {
              sent?: boolean;
              phone?: string;
              error?: string;
            };
            if (!sendResp.ok) {
              throw new Error(sendData.error || "Could not send custom SMS verification code.");
            }
            return `custom:${sendData.phone || cleanPhone}`;
          }
        }
      } catch (customErr) {
        if (customErr instanceof Error && !customErr.message.includes("Failed to fetch")) {
          throw customErr;
        }
      }

      const hostEl =
        typeof document !== "undefined" ? document.getElementById(recaptchaContainerId) : null;

      const resetRecaptcha = () => {
        if (recaptchaVerifier) {
          try {
            recaptchaVerifier.clear();
          } catch {
            // Ignore cleanup errors
          }
          recaptchaVerifier = null;
        }
        if (hostEl) {
          hostEl.innerHTML = "";
        }
      };

      try {
        resetRecaptcha();
        let mountTarget: string | HTMLElement = recaptchaContainerId;
        if (hostEl) {
          const freshSlot = document.createElement("div");
          hostEl.appendChild(freshSlot);
          mountTarget = freshSlot;
        }
        auth.useDeviceLanguage();
        recaptchaVerifier = new RecaptchaVerifier(auth, mountTarget, {
          size: "invisible",
          callback: () => {},
          "expired-callback": () => resetRecaptcha(),
        });
        const confirmation = await signInWithPhoneNumber(auth, e164Phone.trim(), recaptchaVerifier);
        const id = confirmation.verificationId || `ver_${Date.now()}`;
        pendingConfirmations.set(id, confirmation);
        return id;
      } catch (error) {
        resetRecaptcha();
        throw formatAuthError(
          error,
          "Could not send SMS verification code. Check your Firebase Phone Auth configuration."
        );
      }
    },

    async verifyPhoneCode(verificationId, code) {
      const otpError = validateOtpCode(code);
      if (otpError) throw new Error(otpError);

      if (verificationId.startsWith("custom:")) {
        const phone = verificationId.slice("custom:".length).trim();
        try {
          phoneOnboardingPending = true;
          const resp = await fetch(resolveApiUrl("/api/auth/phone-login/verify"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phone, code: code.trim() }),
          });
          const data = (await resp.json().catch(() => ({}))) as {
            customToken?: string;
            error?: string;
          };
          if (!resp.ok || !data.customToken) {
            throw new Error(data.error || "Incorrect 6-digit SMS verification code.");
          }
          const credential = await signInWithCustomToken(auth, data.customToken);
          await credential.user.reload().catch(() => {});
          const profileSnap = await getDoc(doc(db, "coupleProfiles", credential.user.uid)).catch(
            () => null
          );
          const hasExistingName = Boolean(
            credential.user.displayName?.trim() || (profileSnap?.exists() && profileSnap.data()?.name)
          );
          if (hasExistingName) {
            phoneOnboardingPending = false;
            authOverrides.forEach((fn) => fn());
            return { isNewProfile: false };
          }
          authOverrides.forEach((fn) => fn());
          return { isNewProfile: true };
        } catch (error) {
          phoneOnboardingPending = false;
          throw formatAuthError(error, "Could not verify the code. Please check and try again.");
        }
      }

      const isNativeVerification = nativePhoneVerificationIds.has(verificationId);
      const confirmation = pendingConfirmations.get(verificationId);
      if (!isNativeVerification && !confirmation) {
        throw new Error("Verification session expired. Request a fresh SMS code.");
      }
      try {
        phoneOnboardingPending = true;
        let credential: UserCredential;
        if (isNativeVerification) {
          credential = await signInWithCredential(
            auth,
            PhoneAuthProvider.credential(verificationId, code.trim())
          );
          nativePhoneVerificationIds.delete(verificationId);
        } else if (confirmation) {
          credential = await confirmation.confirm(code.trim());
          pendingConfirmations.delete(verificationId);
        } else {
          throw new Error("Verification session expired. Request a fresh SMS code.");
        }
        const profileSnap = await getDoc(doc(db, "coupleProfiles", credential.user.uid)).catch(
          () => null
        );
        const hasExistingName = Boolean(
          credential.user.displayName?.trim() || (profileSnap?.exists() && profileSnap.data()?.name)
        );
        if (hasExistingName) {
          phoneOnboardingPending = false;
          authOverrides.forEach((fn) => fn());
          return { isNewProfile: false };
        }
        authOverrides.forEach((fn) => fn());
        return { isNewProfile: true };
      } catch (error) {
        phoneOnboardingPending = false;
        throw formatAuthError(error, "Could not verify the code. Please check and try again.");
      }
    },

    async completePhoneOnboarding(displayName, optionalEmail, optionalPassword) {
      const user = auth.currentUser;
      if (!user) throw new Error("Sign in with your phone number first.");
      const cleanName = displayName.trim().slice(0, 100);
      if (!cleanName) throw new Error("Enter your display name to continue.");

      const cleanEmail = (optionalEmail ?? "").trim();
      const cleanPassword = optionalPassword ?? "";
      if (cleanEmail || cleanPassword) {
        if (!cleanEmail) throw new Error("Enter an email address or leave both optional fields empty.");
        if (cleanPassword.length < 6) {
          throw new Error("Optional password must be at least 6 characters (or leave email & password blank).");
        }
        try {
          await linkWithCredential(user, EmailAuthProvider.credential(cleanEmail, cleanPassword));
        } catch (error) {
          throw formatAuthError(error, "Could not link optional email & password.");
        }
      }

      try {
        const defaultHandle = normalizeUsername(cleanName) || `user_${user.uid.slice(0, 6)}`;
        await updateProfile(user, { displayName: cleanName }).catch(() => {});
        await setDoc(
          doc(db, "coupleProfiles", user.uid),
          {
            ...PROFILE_DEFAULTS,
            name: cleanName,
            phone: user.phoneNumber ?? "",
            ...(cleanEmail ? { email: cleanEmail } : {}),
            username: defaultHandle,
            shared: false,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        ).catch(() => {});
        await setDoc(
          doc(db, "userDirectory", user.uid),
          {
            uid: user.uid,
            name: cleanName,
            username: defaultHandle,
            photo: "",
            bio: "",
            verified: false,
            emailVerified: user.emailVerified,
            phoneVerified: Boolean(user.phoneNumber),
            online: true,
            lastSeen: serverTimestamp(),
          },
          { merge: true }
        ).catch(() => {});
        phoneOnboardingPending = false;
        authOverrides.forEach((fn) => fn());
      } catch (error) {
        throw formatAuthError(error, "Could not save your profile. Please try again.");
      }
    },

    async linkOptionalEmailPassword(email, password) {
      const user = auth.currentUser;
      if (!user) throw new Error("You must be signed in first.");
      const cleanEmail = email.trim();
      if (!cleanEmail) throw new Error("Enter a valid email address.");
      if (password.length < 6) throw new Error("Use a password with at least 6 characters.");
      try {
        await linkWithCredential(user, EmailAuthProvider.credential(cleanEmail, password));
        await sendEmailVerification(user).catch(() => {});
        authOverrides.forEach((fn) => fn());
      } catch (error) {
        throw formatAuthError(error, "Could not link email & password to your account.");
      }
    },

    async linkGoogleAccount() {
      const user = auth.currentUser;
      if (!user) throw new Error("You must be signed in first.");
      try {
        const alreadyLinked = user.providerData.some((p) => p.providerId === "google.com");
        if (alreadyLinked) {
          await user.reload().catch(() => {});
          await user.getIdToken(true).catch(() => {});
          const latest = auth.currentUser ?? user;
          await setDoc(
            doc(db, "userDirectory", latest.uid),
            {
              emailVerified: latest.emailVerified,
              phoneVerified: Boolean(latest.phoneNumber),
              lastSeen: serverTimestamp(),
            },
            { merge: true }
          ).catch(() => {});
          authOverrides.forEach((fn) => fn());
          return;
        }
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ prompt: "select_account" });
        const credential = await linkWithPopup(user, provider);
        await credential.user.reload().catch(() => {});
        await credential.user.getIdToken(true).catch(() => {});
        const latest = auth.currentUser ?? credential.user;
        if (latest.email) {
          await setDoc(
            doc(db, "coupleProfiles", latest.uid),
            {
              email: latest.email,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          ).catch(() => {});
        }
        await setDoc(
          doc(db, "userDirectory", latest.uid),
          {
            emailVerified: latest.emailVerified,
            phoneVerified: Boolean(latest.phoneNumber),
            lastSeen: serverTimestamp(),
          },
          { merge: true }
        ).catch(() => {});
        authOverrides.forEach((fn) => fn());
      } catch (error) {
        throw formatAuthError(error, "Could not link your Google account right now.");
      }
    },

    async sendEmailVerificationLink() {
      const user = auth.currentUser;
      if (!user) throw new Error("You must be signed in first.");
      if (!user.email) {
        throw new Error("Add an email address to your account before verifying.");
      }
      await user.reload().catch(() => {});
      if (auth.currentUser?.emailVerified) {
        authOverrides.forEach((fn) => fn());
        return;
      }
      try {
        await sendEmailVerification(user);
      } catch (error) {
        throw formatAuthError(error, "Could not send verification email right now.");
      }
    },

    async getCustomVerificationConfig() {
      const fallback: CustomVerificationConfig = {
        emailConfigured: false,
        emailProvider: null,
        phoneConfigured: false,
        phoneProvider: null,
        firebaseAdminConfigured: false,
      };
      try {
        const [emailResp, phoneResp] = await Promise.all([
          fetch(resolveApiUrl("/api/auth/email-otp/config")),
          fetch(resolveApiUrl("/api/auth/phone-otp/config")),
        ]);
        const emailData = emailResp.ok
          ? ((await emailResp.json().catch(() => ({}))) as {
              configured?: boolean;
              provider?: string | null;
              firebaseAdminConfigured?: boolean;
            })
          : {};
        const phoneData = phoneResp.ok
          ? ((await phoneResp.json().catch(() => ({}))) as {
              configured?: boolean;
              provider?: string | null;
              firebaseAdminConfigured?: boolean;
            })
          : {};
        return {
          emailConfigured: Boolean(emailData.configured),
          emailProvider: emailData.provider ?? null,
          phoneConfigured: Boolean(phoneData.configured),
          phoneProvider: phoneData.provider ?? null,
          firebaseAdminConfigured: Boolean(
            emailData.firebaseAdminConfigured || phoneData.firebaseAdminConfigured
          ),
        };
      } catch {
        return fallback;
      }
    },

    async sendEmailVerificationOtp(email) {
      const user = auth.currentUser;
      if (!user) throw new Error("You must be signed in first.");
      const targetEmail = (user.email || email || "").trim();
      if (!targetEmail) {
        throw new Error("Enter an email address to verify.");
      }
      if (!user.email) {
        const emailErr = validateEmailAddress(targetEmail);
        if (emailErr) throw new Error(emailErr);
      } else {
        await user.reload().catch(() => {});
        if (auth.currentUser?.emailVerified) {
          authOverrides.forEach((fn) => fn());
          return { sent: false, alreadyVerified: true, email: user.email };
        }
      }
      const payload = user.email ? undefined : JSON.stringify({ email: targetEmail });
      let token = await user.getIdToken();
      let resp = await fetch(resolveApiUrl("/api/auth/email-otp/send"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        ...(payload ? { body: payload } : {}),
      });
      if (resp.status === 401) {
        token = await user.getIdToken(true);
        resp = await fetch(resolveApiUrl("/api/auth/email-otp/send"), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          ...(payload ? { body: payload } : {}),
        });
      }
      const data = (await resp.json().catch(() => ({}))) as {
        sent?: boolean;
        alreadyVerified?: boolean;
        email?: string;
        resendCooldownSec?: number;
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || "Could not send 6-digit email verification code.");
      }
      if (data.alreadyVerified) {
        authOverrides.forEach((fn) => fn());
      }
      return {
        sent: Boolean(data.sent),
        alreadyVerified: Boolean(data.alreadyVerified),
        email: data.email || targetEmail,
        resendCooldownSec: data.resendCooldownSec ?? 60,
      };
    },

    async confirmEmailVerificationOtp(code, email) {
      const otpError = validateOtpCode(code);
      if (otpError) throw new Error(otpError);
      const user = auth.currentUser;
      if (!user) throw new Error("You must be signed in first.");
      const targetEmail = (user.email || email || "").trim();
      if (!targetEmail) {
        throw new Error("Enter an email address to verify.");
      }
      if (!user.email) {
        const emailErr = validateEmailAddress(targetEmail);
        if (emailErr) throw new Error(emailErr);
      }
      const bodyPayload = JSON.stringify({
        code: code.trim(),
        ...(user.email ? {} : { email: targetEmail }),
      });
      let token = await user.getIdToken();
      let resp = await fetch(resolveApiUrl("/api/auth/email-otp/verify"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: bodyPayload,
      });
      if (resp.status === 401) {
        token = await user.getIdToken(true);
        resp = await fetch(resolveApiUrl("/api/auth/email-otp/verify"), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: bodyPayload,
        });
      }
      const data = (await resp.json().catch(() => ({}))) as {
        verified?: boolean;
        email?: string;
        firebaseAuthSynced?: boolean;
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || "Incorrect 6-digit email verification code.");
      }
      await user.reload().catch(() => {});
      await user.getIdToken(true).catch(() => {});
      await setDoc(
        doc(db, "userDirectory", user.uid),
        {
          emailVerified: Boolean(auth.currentUser?.emailVerified || data.firebaseAuthSynced),
          phoneVerified: Boolean(auth.currentUser?.phoneNumber),
          lastSeen: serverTimestamp(),
        },
        { merge: true }
      ).catch(() => {});
      authOverrides.forEach((fn) => fn());
      return {
        verified: Boolean(data.verified),
        email: data.email || targetEmail,
        firebaseAuthSynced: Boolean(data.firebaseAuthSynced),
      };
    },

    async sendCustomPhoneOtp(e164Phone) {
      const user = auth.currentUser;
      if (!user) throw new Error("You must be signed in first.");
      const cleanPhone = e164Phone.trim();
      const phoneErr = validatePhoneNumber(cleanPhone);
      if (phoneErr) throw new Error(phoneErr);
      let token = await user.getIdToken();
      let resp = await fetch(resolveApiUrl("/api/auth/phone-otp/send"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone: cleanPhone }),
      });
      if (resp.status === 401) {
        token = await user.getIdToken(true);
        resp = await fetch(resolveApiUrl("/api/auth/phone-otp/send"), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ phone: cleanPhone }),
        });
      }
      const data = (await resp.json().catch(() => ({}))) as {
        sent?: boolean;
        phone?: string;
        resendCooldownSec?: number;
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || "Could not send 6-digit SMS verification code.");
      }
      return {
        sent: Boolean(data.sent),
        phone: data.phone || cleanPhone,
        resendCooldownSec: data.resendCooldownSec ?? 60,
      };
    },

    async confirmCustomPhoneOtp(e164Phone, code) {
      const user = auth.currentUser;
      if (!user) throw new Error("You must be signed in first.");
      const cleanPhone = e164Phone.trim();
      const phoneErr = validatePhoneNumber(cleanPhone);
      if (phoneErr) throw new Error(phoneErr);
      const otpError = validateOtpCode(code);
      if (otpError) throw new Error(otpError);
      let token = await user.getIdToken();
      let resp = await fetch(resolveApiUrl("/api/auth/phone-otp/verify"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ phone: cleanPhone, code: code.trim() }),
      });
      if (resp.status === 401) {
        token = await user.getIdToken(true);
        resp = await fetch(resolveApiUrl("/api/auth/phone-otp/verify"), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ phone: cleanPhone, code: code.trim() }),
        });
      }
      const data = (await resp.json().catch(() => ({}))) as {
        verified?: boolean;
        phone?: string;
        firebaseAuthSynced?: boolean;
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || "Incorrect 6-digit SMS verification code.");
      }
      await user.reload().catch(() => {});
      await user.getIdToken(true).catch(() => {});
      const confirmedPhone = data.phone || cleanPhone;
      await setDoc(
        doc(db, "userDirectory", user.uid),
        {
          phone: confirmedPhone,
          phoneVerified: Boolean(auth.currentUser?.phoneNumber || data.firebaseAuthSynced),
          emailVerified: Boolean(auth.currentUser?.emailVerified),
          lastSeen: serverTimestamp(),
        },
        { merge: true }
      ).catch(() => {});
      authOverrides.forEach((fn) => fn());
      return {
        verified: Boolean(data.verified),
        phone: confirmedPhone,
        firebaseAuthSynced: Boolean(data.firebaseAuthSynced),
      };
    },

    async refreshAuthUser() {
      const user = auth.currentUser;
      if (!user) return null;
      try {
        await user.reload();
        await user.getIdToken(true).catch(() => {});
      } catch {
        // Return current auth view even if reload fails temporarily
      }
      const latest = auth.currentUser;
      if (!latest) return null;
      await setDoc(
        doc(db, "userDirectory", latest.uid),
        {
          emailVerified: latest.emailVerified,
          phoneVerified: Boolean(latest.phoneNumber),
          lastSeen: serverTimestamp(),
        },
        { merge: true }
      ).catch(() => {});
      authOverrides.forEach((fn) => fn());
      return {
        uid: latest.uid,
        email: latest.email ?? "",
        phoneNumber: latest.phoneNumber ?? null,
        displayName:
          latest.displayName || latest.phoneNumber || latest.email?.split("@")[0] || "Jaanify member",
        emailVerified: latest.emailVerified,
        providers: latest.providerData.map((p) => p.providerId),
        needsProfileSetup: phoneOnboardingPending,
      };
    },

    async startLinkPhoneNumber(e164Phone, recaptchaContainerId) {
      const user = auth.currentUser;
      if (!user) throw new Error("You must be signed in first.");
      const phoneError = validatePhoneNumber(e164Phone);
      if (phoneError) throw new Error(phoneError);

      if (Capacitor.getPlatform() === "android") {
        return startNativePhoneVerification(e164Phone);
      }

      const hostEl =
        typeof document !== "undefined" ? document.getElementById(recaptchaContainerId) : null;

      const resetRecaptcha = () => {
        if (recaptchaVerifier) {
          try {
            recaptchaVerifier.clear();
          } catch {
            // Ignore cleanup errors
          }
          recaptchaVerifier = null;
        }
        if (hostEl) hostEl.innerHTML = "";
      };

      try {
        resetRecaptcha();
        let mountTarget: string | HTMLElement = recaptchaContainerId;
        if (hostEl) {
          const freshSlot = document.createElement("div");
          hostEl.appendChild(freshSlot);
          mountTarget = freshSlot;
        }
        auth.useDeviceLanguage();
        recaptchaVerifier = new RecaptchaVerifier(auth, mountTarget, {
          size: "invisible",
          callback: () => {},
          "expired-callback": () => resetRecaptcha(),
        });
        const confirmation = await linkWithPhoneNumber(user, e164Phone.trim(), recaptchaVerifier);
        const id = confirmation.verificationId || `link_phone_${Date.now()}`;
        pendingConfirmations.set(id, confirmation);
        return id;
      } catch (error) {
        resetRecaptcha();
        throw formatAuthError(
          error,
          "Could not send SMS verification code to link this phone number."
        );
      }
    },

    async confirmLinkPhoneNumber(verificationId, code) {
      const otpError = validateOtpCode(code);
      if (otpError) throw new Error(otpError);
      const isNativeVerification = nativePhoneVerificationIds.has(verificationId);
      const confirmation = pendingConfirmations.get(verificationId);
      if (!isNativeVerification && !confirmation) {
        throw new Error("SMS session expired. Request a new 6-digit code.");
      }
      try {
        const user = auth.currentUser;
        if (!user) throw new Error("You must be signed in first.");
        let credential: UserCredential;
        if (isNativeVerification) {
          credential = await linkWithCredential(
            user,
            PhoneAuthProvider.credential(verificationId, code.trim())
          );
          nativePhoneVerificationIds.delete(verificationId);
        } else if (confirmation) {
          credential = await confirmation.confirm(code.trim());
          pendingConfirmations.delete(verificationId);
        } else {
          throw new Error("SMS session expired. Request a new 6-digit code.");
        }
        await credential.user.reload().catch(() => {});
        const verifiedPhone = credential.user.phoneNumber ?? "";
        if (verifiedPhone) {
          const profileRef = doc(db, "coupleProfiles", credential.user.uid);
          const snap = await getDoc(profileRef).catch(() => null);
          const base = snap?.exists() ? mapProfile(snap.data()) : { ...PROFILE_DEFAULTS, name: credential.user.displayName || "Jaanify member" };
          await setDoc(profileRef, {
            ...base,
            phone: verifiedPhone,
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
        await setDoc(
          doc(db, "userDirectory", credential.user.uid),
          {
            phoneVerified: Boolean(credential.user.phoneNumber),
            lastSeen: serverTimestamp(),
          },
          { merge: true }
        ).catch(() => {});
        authOverrides.forEach((fn) => fn());
      } catch (error) {
        throw formatAuthError(error, "Could not verify phone SMS code.");
      }
    },

    async logout() {
      phoneOnboardingPending = false;
      const uid = auth.currentUser?.uid;
      if (uid) {
        await clearNativePushToken(uid).catch((error: unknown) => {
          console.error("Could not remove the device push token before logout.", error);
        });
        await updateDoc(doc(db, "userDirectory", uid), {
          online: false,
          lastSeen: serverTimestamp(),
        }).catch(() => {});
      }
      await signOut(auth);
    },

    async deleteAccount(uid, currentPassword, activeCoupleId) {
      const user = auth.currentUser;
      if (!user || user.uid !== uid) {
        throw new Error("You must be signed in to delete your account.");
      }
      const hasPasswordProvider = user.providerData.some((p) => p.providerId === "password");
      if (hasPasswordProvider && user.email) {
        if (!currentPassword) {
          throw new Error("Enter your current password to confirm deletion.");
        }
        try {
          const cred = EmailAuthProvider.credential(user.email, currentPassword);
          await reauthenticateWithCredential(user, cred);
        } catch (error) {
          throw formatAuthError(error, "Password verification failed. Account was not deleted.");
        }
      }

      try {
        await clearNativePushToken(uid).catch((error: unknown) => {
          console.error("Could not remove the device push token before account deletion.", error);
        });
        if (activeCoupleId) {
          await updateDoc(doc(db, "couples", activeCoupleId), {
            active: false,
            endedAt: serverTimestamp(),
          }).catch(() => {});
        }

        const [remindersSnap, favoritesSnap, outgoingSnap, incomingSnap] = await Promise.all([
          getDocs(query(collection(db, "couplePersonal", uid, "reminders"), limit(100))),
          getDocs(query(collection(db, "couplePersonal", uid, "favorites"), limit(100))),
          getDocs(query(collection(db, "couplePersonal", uid, "outgoingInvites"), limit(50))),
          getDocs(query(collection(db, "coupleInvites", uid, "incoming"), limit(50))),
        ]);

        const batch = writeBatch(db);
        remindersSnap.docs.forEach((d) => batch.delete(d.ref));
        favoritesSnap.docs.forEach((d) => batch.delete(d.ref));
        outgoingSnap.docs.forEach((d) => {
          batch.delete(d.ref);
          batch.delete(doc(db, "coupleInvites", d.id, "incoming", uid));
        });
        incomingSnap.docs.forEach((d) => batch.delete(d.ref));
        batch.delete(doc(db, "coupleProfiles", uid));
        batch.delete(doc(db, "userDirectory", uid));
        batch.delete(doc(db, "userSettings", uid));
        batch.delete(doc(db, "userVerifications", uid));
        await batch.commit();

        const idToken = await user.getIdToken().catch(() => "");
        if (idToken) {
          await releaseDeviceForAccount(idToken);
        }

        await deleteUser(user);
      } catch (error) {
        throw formatAuthError(error, "Could not complete account deletion. Please try again.");
      }
    },

    // --- User Directory & Multi-User Direct Chats ---
    async syncDirectoryProfile(uid, profile) {
      try {
        await setDoc(
          doc(db, "userDirectory", uid),
          {
            uid,
            ...(profile.name !== undefined ? { name: profile.name.trim().slice(0, 100) } : {}),
            ...(profile.username !== undefined
              ? { username: normalizeUsername(profile.username) }
              : {}),
            ...(profile.phone !== undefined ? { phone: profile.phone.trim().slice(0, 32) } : {}),
            ...(profile.email !== undefined
              ? { email: profile.email.trim().toLowerCase().slice(0, 160) }
              : {}),
            ...(profile.photo !== undefined ? { photo: profile.photo } : {}),
            ...(profile.bio !== undefined ? { bio: profile.bio.trim().slice(0, 200) } : {}),
            ...(profile.verified !== undefined ? { verified: Boolean(profile.verified) } : {}),
            ...(profile.emailVerified !== undefined
              ? { emailVerified: Boolean(profile.emailVerified) }
              : {}),
            ...(profile.phoneVerified !== undefined
              ? { phoneVerified: Boolean(profile.phoneVerified) }
              : {}),
            ...(profile.hasPartner !== undefined ? { hasPartner: Boolean(profile.hasPartner) } : {}),
            ...(profile.partnerUid !== undefined
              ? { partnerUid: profile.partnerUid.trim().slice(0, 128) }
              : {}),
            ...(profile.partnerName !== undefined
              ? { partnerName: profile.partnerName.trim().slice(0, 100) }
              : {}),
            ...(profile.partnerPhoto !== undefined ? { partnerPhoto: profile.partnerPhoto } : {}),
            ...(profile.showPartnerOnProfile !== undefined
              ? { showPartnerOnProfile: Boolean(profile.showPartnerOnProfile) }
              : {}),
            ...(profile.coupleStartDate !== undefined
              ? { coupleStartDate: profile.coupleStartDate.trim().slice(0, 16) }
              : {}),
            ...(profile.online !== undefined
              ? {
                  online: Boolean(profile.online),
                  lastSeen: serverTimestamp(),
                }
              : {}),
          },
          { merge: true }
        );
      } catch {
        // Silent fallback if rules haven't been published yet
      }
    },

    subscribeDirectoryUsers(currentUid, cb) {
      const q = query(collection(db, "userDirectory"), limit(150));
      return onSnapshot(
        q,
        (snap) => {
          const users: DirectoryUser[] = snap.docs
            .map((d) => mapDirectoryUser(d.id, d.data()))
            .filter((u) => u.uid !== currentUid)
            .sort((a, b) => {
              if (a.online !== b.online) return a.online ? -1 : 1;
              return a.name.localeCompare(b.name);
            });
          cb(users);
        },
        () => cb([])
      );
    },

    async searchUsers(queryText, currentUid) {
      const clean = queryText.trim();
      try {
        const snap = await getDocs(query(collection(db, "userDirectory"), limit(150)));
        const users: DirectoryUser[] = snap.docs
          .map((d) => mapDirectoryUser(d.id, d.data()))
          .filter((u) => u.uid !== currentUid);

        if (!clean) return users.slice(0, 100);
        return users.filter((u) => matchDirectoryUserByQuery(u, clean));
      } catch {
        return [];
      }
    },

    subscribeDirectChats(uid, cb) {
      const q = query(
        collection(db, "directChats"),
        where("participants", "array-contains", uid),
        limit(60)
      );
      return onSnapshot(
        q,
        (snap) => {
          const chats = snap.docs
            .map((item) => mapDirectChat(item.id, item.data()))
            .sort((a, b) => (b.lastMessageAtMs ?? 0) - (a.lastMessageAtMs ?? 0));
          cb(chats);
        },
        () => cb([])
      );
    },

    async openOrCreateDirectChat(currentUid, currentName, currentPhoto, target) {
      const chatId = buildDirectChatId(currentUid, target.uid);
      const ref = doc(db, "directChats", chatId);
      const existing = await getDoc(ref).catch(() => null);
      if (existing && existing.exists()) {
        return mapDirectChat(existing.id, existing.data());
      }
      const participants: [string, string] =
        currentUid < target.uid ? [currentUid, target.uid] : [target.uid, currentUid];
      const payload = {
        participants,
        participantNames: {
          [currentUid]: currentName || "You",
          [target.uid]: target.name || "Jaanify User",
        },
        participantPhotos: {
          [currentUid]: currentPhoto || "",
          [target.uid]: target.photo || "",
        },
        lastMessageText: "",
        lastMessageAt: serverTimestamp(),
        lastMessageAuthor: "",
        archivedBy: [],
        lockedBy: [],
        hiddenBy: [],
        mutedBy: [],
        pinnedBy: [],
        unreadBy: { [currentUid]: 0, [target.uid]: 0 },
      };
      try {
        await setDoc(ref, payload);
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.WRITE, `directChats/${chatId}`);
      }
      return {
        id: chatId,
        participants,
        participantNames: payload.participantNames,
        participantPhotos: payload.participantPhotos,
        lastMessageText: "",
        lastMessageAtMs: Date.now(),
        lastMessageAuthor: "",
        archivedBy: [],
        lockedBy: [],
        hiddenBy: [],
        mutedBy: [],
        pinnedBy: [],
        unreadBy: payload.unreadBy,
      };
    },

    subscribeDirectMessages(chatId, cb, onError) {
      const path = `directChats/${chatId}/messages`;
      const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(100));
      return onSnapshot(
        q,
        (snap) => {
          const list: ChatMessage[] = snap.docs
            .map((item) => mapChatMessage(item.id, item.data()))
            .reverse();
          cb(list);
        },
        () => {
          cb(undefined);
          onError("Could not load messages for this chat.");
        }
      );
    },

    async sendDirectMessage(chatId, authorUid, recipientUid, text, options) {
      const opts = normalizeSendOptions(options);
      const hasAttachment = Boolean(opts.imageUrl || opts.audioUrl);
      const err = validateMessageText(text, hasAttachment);
      if (err) throw new Error(err);
      if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) {
        throw new Error("Invalid image attachment.");
      }
      if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) {
        throw new Error("Invalid voice note attachment.");
      }
      const path = `directChats/${chatId}/messages`;
      const preview =
        text.trim() || (opts.audioUrl ? "🎤 Voice message" : opts.imageUrl ? "📷 Photo" : "");
      try {
        await addDoc(collection(db, path), {
          text: text.trim(),
          ...(opts.imageUrl ? { imageUrl: opts.imageUrl } : {}),
          ...(opts.audioUrl ? { audioUrl: opts.audioUrl, audioDurationSec: opts.audioDurationSec ?? 0 } : {}),
          ...(opts.replyTo
            ? {
                replyToId: opts.replyTo.id,
                replyToText: opts.replyTo.text.slice(0, 140),
                replyToAuthor: opts.replyTo.authorName.slice(0, 80),
              }
            : {}),
          ...(opts.forwarded ? { forwarded: true } : {}),
          author: authorUid,
          createdAt: serverTimestamp(),
          readBy: [authorUid],
        });
        await updateDoc(doc(db, "directChats", chatId), {
          lastMessageText: preview,
          lastMessageAt: serverTimestamp(),
          lastMessageAuthor: authorUid,
          [`unreadBy.${recipientUid}`]: increment(1),
        }).catch(() => {});
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.CREATE, path);
      }
    },

    async markDirectChatRead(chatId, uid) {
      await updateDoc(doc(db, "directChats", chatId), {
        [`unreadBy.${uid}`]: 0,
      }).catch(() => {});
    },

    async toggleDirectChatArchive(chatId, uid, archived) {
      const path = `directChats/${chatId}`;
      try {
        await updateDoc(doc(db, path), {
          archivedBy: archived ? arrayUnion(uid) : arrayRemove(uid),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async toggleDirectChatLock(chatId, uid, locked) {
      const path = `directChats/${chatId}`;
      try {
        await updateDoc(doc(db, path), {
          lockedBy: locked ? arrayUnion(uid) : arrayRemove(uid),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async toggleDirectChatFlag(chatId, uid, field, enabled) {
      const path = `directChats/${chatId}`;
      try {
        await updateDoc(doc(db, path), {
          [field]: enabled ? arrayUnion(uid) : arrayRemove(uid),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    // --- WhatsApp-Style Group Chats ---
    subscribeGroupChats(uid, cb) {
      const q = query(
        collection(db, "groupChats"),
        where("memberUids", "array-contains", uid),
        limit(60)
      );
      return onSnapshot(
        q,
        (snap) => {
          const groups = snap.docs
            .map((item) => mapGroupChat(item.id, item.data()))
            .sort((a, b) => (b.lastMessageAtMs ?? b.createdAtMs ?? 0) - (a.lastMessageAtMs ?? a.createdAtMs ?? 0));
          cb(groups);
        },
        () => cb([])
      );
    },

    async createGroupChat(params) {
      const nameErr = validateGroupName(params.name);
      if (nameErr) throw new Error(nameErr);
      const uniqueMembers = params.members.filter((m) => m.uid !== params.creatorUid);
      if (uniqueMembers.length === 0) {
        throw new Error("Select at least one member to create a group.");
      }
      const ref = doc(collection(db, "groupChats"));
      const memberUids = [params.creatorUid, ...uniqueMembers.map((m) => m.uid)];
      const memberNames: Record<string, string> = { [params.creatorUid]: params.creatorName || "You" };
      const memberPhotos: Record<string, string> = { [params.creatorUid]: params.creatorPhoto || "" };
      const unreadBy: Record<string, number> = { [params.creatorUid]: 0 };
      uniqueMembers.forEach((m) => {
        memberNames[m.uid] = m.name || "Jaanify User";
        memberPhotos[m.uid] = m.photo || "";
        unreadBy[m.uid] = 0;
      });
      const payload = {
        name: params.name.trim(),
        description: (params.description || "").trim().slice(0, 240),
        photo: "",
        createdBy: params.creatorUid,
        adminUids: [params.creatorUid],
        memberUids,
        memberNames,
        memberPhotos,
        lastMessageText: `${params.creatorName || "Someone"} created group "${params.name.trim()}"`,
        lastMessageAt: serverTimestamp(),
        lastMessageAuthor: params.creatorUid,
        lastMessageAuthorName: params.creatorName || "You",
        archivedBy: [],
        lockedBy: [],
        hiddenBy: [],
        mutedBy: [],
        pinnedBy: [],
        unreadBy,
        createdAt: serverTimestamp(),
      };
      try {
        await setDoc(ref, payload);
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.CREATE, `groupChats/${ref.id}`);
      }
      return {
        id: ref.id,
        name: payload.name,
        description: payload.description,
        photo: "",
        createdBy: params.creatorUid,
        adminUids: payload.adminUids,
        memberUids,
        memberNames,
        memberPhotos,
        lastMessageText: payload.lastMessageText,
        lastMessageAtMs: Date.now(),
        lastMessageAuthor: params.creatorUid,
        lastMessageAuthorName: payload.lastMessageAuthorName,
        archivedBy: [],
        lockedBy: [],
        hiddenBy: [],
        mutedBy: [],
        pinnedBy: [],
        unreadBy,
        createdAtMs: Date.now(),
      };
    },

    subscribeGroupMessages(groupId, cb, onError) {
      const path = `groupChats/${groupId}/messages`;
      const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(100));
      return onSnapshot(
        q,
        (snap) => {
          const list = snap.docs
            .map((item) => mapChatMessage(item.id, item.data()))
            .reverse();
          cb(list);
        },
        () => {
          cb(undefined);
          onError("Could not load group messages.");
        }
      );
    },

    async sendGroupMessage(groupId, authorUid, authorName, text, options) {
      const opts = normalizeSendOptions(options);
      const hasAttachment = Boolean(opts.imageUrl || opts.audioUrl);
      const err = validateMessageText(text, hasAttachment);
      if (err) throw new Error(err);
      if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) {
        throw new Error("Invalid image attachment.");
      }
      if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) {
        throw new Error("Invalid voice note attachment.");
      }
      const path = `groupChats/${groupId}/messages`;
      const preview =
        text.trim() || (opts.audioUrl ? "🎤 Voice message" : opts.imageUrl ? "📷 Photo" : "");
      try {
        await addDoc(collection(db, path), {
          text: text.trim(),
          ...(opts.imageUrl ? { imageUrl: opts.imageUrl } : {}),
          ...(opts.audioUrl ? { audioUrl: opts.audioUrl, audioDurationSec: opts.audioDurationSec ?? 0 } : {}),
          ...(opts.replyTo
            ? {
                replyToId: opts.replyTo.id,
                replyToText: opts.replyTo.text.slice(0, 140),
                replyToAuthor: opts.replyTo.authorName.slice(0, 80),
              }
            : {}),
          ...(opts.forwarded ? { forwarded: true } : {}),
          author: authorUid,
          authorName: authorName.trim().slice(0, 80) || "Member",
          createdAt: serverTimestamp(),
          readBy: [authorUid],
        });
        await updateDoc(doc(db, "groupChats", groupId), {
          lastMessageText: preview,
          lastMessageAt: serverTimestamp(),
          lastMessageAuthor: authorUid,
          lastMessageAuthorName: authorName.trim().slice(0, 80) || "Member",
        }).catch(() => {});
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.CREATE, path);
      }
    },

    async markGroupChatRead(groupId, uid) {
      await updateDoc(doc(db, "groupChats", groupId), {
        [`unreadBy.${uid}`]: 0,
      }).catch(() => {});
    },

    async toggleGroupFlag(groupId, uid, field, enabled) {
      const path = `groupChats/${groupId}`;
      try {
        await updateDoc(doc(db, path), {
          [field]: enabled ? arrayUnion(uid) : arrayRemove(uid),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async addGroupMember(groupId, member) {
      const path = `groupChats/${groupId}`;
      try {
        await updateDoc(doc(db, path), {
          memberUids: arrayUnion(member.uid),
          [`memberNames.${member.uid}`]: member.name || "Jaanify User",
          [`memberPhotos.${member.uid}`]: member.photo || "",
          [`unreadBy.${member.uid}`]: 0,
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async leaveGroupChat(groupId, uid) {
      const path = `groupChats/${groupId}`;
      try {
        await updateDoc(doc(db, path), {
          memberUids: arrayRemove(uid),
          adminUids: arrayRemove(uid),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    // --- WhatsApp Message Actions ---
    async reactToMessage(scope, threadId, messageId, uid, emoji) {
      const path = `${resolveMessageCollectionPath(scope, threadId)}/${messageId}`;
      try {
        await updateDoc(doc(db, path), {
          [`reactions.${uid}`]: emoji,
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async toggleStarMessage(scope, threadId, messageId, uid, starred) {
      const path = `${resolveMessageCollectionPath(scope, threadId)}/${messageId}`;
      try {
        await updateDoc(doc(db, path), {
          starredBy: starred ? arrayUnion(uid) : arrayRemove(uid),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async toggleHideMessage(scope, threadId, messageId, uid, hidden) {
      const path = `${resolveMessageCollectionPath(scope, threadId)}/${messageId}`;
      try {
        await updateDoc(doc(db, path), {
          hiddenBy: hidden ? arrayUnion(uid) : arrayRemove(uid),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async deleteMessage(scope, threadId, messageId, uid, forEveryone) {
      const path = `${resolveMessageCollectionPath(scope, threadId)}/${messageId}`;
      try {
        if (forEveryone) {
          await updateDoc(doc(db, path), {
            text: "",
            imageUrl: "",
            audioUrl: "",
            deletedForEveryone: true,
          });
        } else {
          await updateDoc(doc(db, path), {
            deletedFor: arrayUnion(uid),
          });
        }
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async markMessagesRead(scope, threadId, uid, messageIds) {
      if (scope === "self" || !threadId || !uid || messageIds.length === 0) return;
      const basePath = resolveMessageCollectionPath(scope, threadId);
      const uniqueIds = Array.from(new Set(messageIds)).slice(0, 25);
      await Promise.all(
        uniqueIds.map((messageId) =>
          updateDoc(doc(db, `${basePath}/${messageId}`), {
            readBy: arrayUnion(uid),
          }).catch(() => {})
        )
      );
    },

    async editMessage(scope, threadId, messageId, _uid, newText) {
      const err = validateMessageText(newText, false);
      if (err) throw new Error(err);
      const path = `${resolveMessageCollectionPath(scope, threadId)}/${messageId}`;
      try {
        await updateDoc(doc(db, path), {
          text: newText.trim(),
          editedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    // --- Message Yourself ---
    subscribeSelfMessages(uid, cb) {
      const path = `couplePersonal/${uid}/selfMessages`;
      const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(100));
      return onSnapshot(
        q,
        (snap) => {
          const items: ChatMessage[] = snap.docs
            .map((item) => mapChatMessage(item.id, item.data(), uid))
            .reverse();
          cb(items);
        },
        () => cb([])
      );
    },

    async sendSelfMessage(uid, text, options) {
      const opts = normalizeSendOptions(options);
      const hasAttachment = Boolean(opts.imageUrl || opts.audioUrl);
      const err = validateMessageText(text, hasAttachment);
      if (err) throw new Error(err);
      if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) {
        throw new Error("Invalid image attachment.");
      }
      if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) {
        throw new Error("Invalid voice note attachment.");
      }
      const path = `couplePersonal/${uid}/selfMessages`;
      try {
        await addDoc(collection(db, path), {
          text: text.trim(),
          ...(opts.imageUrl ? { imageUrl: opts.imageUrl } : {}),
          ...(opts.audioUrl ? { audioUrl: opts.audioUrl, audioDurationSec: opts.audioDurationSec ?? 0 } : {}),
          ...(opts.replyTo
            ? {
                replyToId: opts.replyTo.id,
                replyToText: opts.replyTo.text.slice(0, 140),
                replyToAuthor: opts.replyTo.authorName.slice(0, 80),
              }
            : {}),
          ...(opts.forwarded ? { forwarded: true } : {}),
          author: uid,
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.CREATE, path);
      }
    },

    // --- Calls & WebRTC Signaling (Direct & Group Calls) ---
    subscribeCalls(uid, cb) {
      const q = query(
        collection(db, "calls"),
        where("participants", "array-contains", uid),
        limit(50)
      );
      return onSnapshot(
        q,
        (snap) => {
          const items = snap.docs
            .map((item) => mapCallRecord(item.id, item.data()))
            .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
          cb(items);
        },
        () => cb([])
      );
    },

    async startCall(params) {
      const ref = doc(collection(db, "calls"));
      const participants = Array.from(
        new Set(
          [params.callerUid, params.calleeUid, ...(params.extraParticipantUids ?? [])].filter(
            Boolean
          )
        )
      );
      if (participants.length < 2) {
        throw new Error("Select at least one other person to place a call.");
      }
      const payload = {
        participants,
        callerUid: params.callerUid,
        callerName: params.callerName,
        callerPhoto: params.callerPhoto,
        calleeUid: params.calleeUid,
        calleeName: params.calleeName,
        calleePhoto: params.calleePhoto,
        callType: params.callType,
        status: "ringing",
        isGroupCall: Boolean(params.isGroupCall),
        groupId: params.groupId || "",
        groupName: params.groupName || "",
        offer: params.offer,
        answer: "",
        createdAt: serverTimestamp(),
        durationSec: 0,
      };
      try {
        await setDoc(ref, payload);
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.CREATE, `calls/${ref.id}`);
      }
      return {
        id: ref.id,
        participants,
        callerUid: params.callerUid,
        callerName: params.callerName,
        callerPhoto: params.callerPhoto,
        calleeUid: params.calleeUid,
        calleeName: params.calleeName,
        calleePhoto: params.calleePhoto,
        callType: params.callType,
        status: "ringing",
        isGroupCall: Boolean(params.isGroupCall),
        groupId: params.groupId,
        groupName: params.groupName,
        offer: params.offer,
        createdAtMs: Date.now(),
        durationSec: 0,
      };
    },

    async answerCall(callId, answer) {
      const path = `calls/${callId}`;
      try {
        await updateDoc(doc(db, path), {
          status: "active",
          answer,
          startedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async endCall(callId, durationSec) {
      const path = `calls/${callId}`;
      try {
        await updateDoc(doc(db, path), {
          status: durationSec > 0 ? "ended" : "missed",
          durationSec: Math.max(0, Math.round(durationSec)),
          endedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async declineCall(callId, missed = false) {
      const path = `calls/${callId}`;
      try {
        await updateDoc(doc(db, path), {
          status: missed ? "missed" : "declined",
          endedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async addCallIceCandidate(callId, senderUid, candidateJson) {
      await addDoc(collection(db, "calls", callId, "candidates"), {
        senderUid,
        candidate: candidateJson,
        createdAt: serverTimestamp(),
      }).catch(() => {});
    },

    subscribeCallCandidates(callId, cb) {
      return onSnapshot(
        query(collection(db, "calls", callId, "candidates"), limit(100)),
        (snap) => {
          cb(
            snap.docs.map((d) => ({
              id: d.id,
              senderUid: String(d.data().senderUid ?? ""),
              candidate: String(d.data().candidate ?? ""),
            }))
          );
        },
        () => cb([])
      );
    },

    // --- Pairing & Mutual Consent Separation ---
    subscribeMembership(uid, cb) {
      const path = `coupleMemberships/${uid}`;
      return onSnapshot(
        doc(db, path),
        { includeMetadataChanges: true },
        (snap) => {
          if (snap.metadata.fromCache && !snap.exists()) return;
          if (!snap.exists()) {
            cb(null);
            return;
          }
          const coupleId = String(snap.data().coupleId ?? "");
          cb(coupleId ? { coupleId } : null);
        },
        (error) => {
          console.error("Membership listener error:", error);
          cb(null);
        }
      );
    },

    subscribeCouple(coupleId, cb) {
      const path = `couples/${coupleId}`;
      return onSnapshot(
        doc(db, path),
        { includeMetadataChanges: true },
        (snap) => {
          if (snap.metadata.fromCache) return;
          if (!snap.exists()) {
            cb(null);
            return;
          }
          const d = snap.data();
          cb({
            id: snap.id,
            first: String(d.first ?? ""),
            second: String(d.second ?? ""),
            active: Boolean(d.active),
            startDate: String(d.startDate ?? ""),
            createdAtMs: toMillis(d.createdAt),
            endedAtMs: toMillis(d.endedAt),
          });
        },
        () => cb(null)
      );
    },

    subscribeIncomingInvites(uid, cb, onError) {
      const path = `coupleInvites/${uid}/incoming`;
      const q = query(collection(db, path), limit(25));
      return onSnapshot(
        q,
        { includeMetadataChanges: true },
        (snap) => {
          if (snap.metadata.fromCache) return;
          cb(
            snap.docs.map((item) => ({
              senderUid: item.id,
              createdAtMs: toMillis(item.data().createdAt),
            }))
          );
        },
        () => {
          cb([]);
          onError("Could not load incoming invitations.");
        }
      );
    },

    subscribeOutgoingInvites(uid, cb, onError) {
      const path = `couplePersonal/${uid}/outgoingInvites`;
      const q = query(collection(db, path), limit(25));
      return onSnapshot(
        q,
        { includeMetadataChanges: true },
        (snap) => {
          if (snap.metadata.fromCache) return;
          cb(
            snap.docs.map((item) => ({
              recipientUid: item.id,
              createdAtMs: toMillis(item.data().createdAt),
            }))
          );
        },
        () => {
          cb([]);
          onError("Could not load sent invitations.");
        }
      );
    },

    async sendInvitation(senderUid, recipientUid) {
      const to = recipientUid.trim();
      if (!isValidAccountId(to) || to === senderUid) {
        throw new Error("Enter your partner’s valid account ID.");
      }
      const path = `coupleInvites/${to}/incoming/${senderUid}`;
      try {
        const batch = writeBatch(db);
        batch.set(doc(db, "coupleInvites", to, "incoming", senderUid), {
          createdAt: serverTimestamp(),
        });
        batch.set(doc(db, "couplePersonal", senderUid, "outgoingInvites", to), {
          recipientUid: to,
          createdAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.WRITE, path);
      }
    },

    async cancelOutgoingInvitation(senderUid, recipientUid) {
      const path = `coupleInvites/${recipientUid}/incoming/${senderUid}`;
      try {
        const batch = writeBatch(db);
        batch.delete(doc(db, "coupleInvites", recipientUid, "incoming", senderUid));
        batch.delete(doc(db, "couplePersonal", senderUid, "outgoingInvites", recipientUid));
        await batch.commit();
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.DELETE, path);
      }
    },

    async acceptInvitation(recipientUid, senderUid) {
      const pairRef = doc(collection(db, "couples"));
      try {
        const batch = writeBatch(db);
        batch.set(pairRef, {
          first: senderUid,
          second: recipientUid,
          active: true,
          createdAt: serverTimestamp(),
          startDate: dateText(),
        });
        batch.set(doc(db, "coupleMemberships", senderUid), { coupleId: pairRef.id });
        batch.set(doc(db, "coupleMemberships", recipientUid), { coupleId: pairRef.id });
        batch.delete(doc(db, "coupleInvites", recipientUid, "incoming", senderUid));
        await batch.commit();
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.WRITE, `couples/${pairRef.id}`);
      }
    },

    async declineInvitation(recipientUid, senderUid) {
      const path = `coupleInvites/${recipientUid}/incoming/${senderUid}`;
      try {
        await deleteDoc(doc(db, path));
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.DELETE, path);
      }
    },

    async disconnectCouple(coupleId) {
      const path = `couples/${coupleId}`;
      try {
        await updateDoc(doc(db, path), {
          active: false,
          endedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    subscribeSeparationRequest(coupleId, cb) {
      const path = `couples/${coupleId}/separation/current`;
      return onSnapshot(
        doc(db, path),
        (snap) => {
          if (!snap.exists()) {
            cb(null);
            return;
          }
          const d = snap.data();
          cb({
            coupleId,
            requestedBy: String(d.requestedBy ?? ""),
            status: (d.status ?? "pending") as SeparationRequest["status"],
            createdAtMs: toMillis(d.createdAt),
            expiresAtMs: typeof d.expiresAtMs === "number" ? d.expiresAtMs : Date.now() + 7 * 86_400_000,
            respondedBy: d.respondedBy ? String(d.respondedBy) : null,
            respondedAtMs: toMillis(d.respondedAt),
          });
        },
        () => cb(null)
      );
    },

    async sendSeparationRequest(coupleId, requestedByUid) {
      const path = `couples/${coupleId}/separation/current`;
      try {
        await setDoc(doc(db, path), {
          coupleId,
          requestedBy: requestedByUid,
          status: "pending",
          createdAt: serverTimestamp(),
          expiresAtMs: Date.now() + 7 * 86_400_000,
          respondedBy: null,
          respondedAt: null,
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.WRITE, path);
      }
    },

    async approveSeparationRequest(coupleId, responderUid) {
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, "couples", coupleId, "separation", "current"), {
          status: "approved",
          respondedBy: responderUid,
          respondedAt: serverTimestamp(),
        });
        batch.update(doc(db, "couples", coupleId), {
          active: false,
          endedAt: serverTimestamp(),
        });
        await batch.commit();
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, `couples/${coupleId}`);
      }
    },

    async declineSeparationRequest(coupleId, responderUid) {
      const path = `couples/${coupleId}/separation/current`;
      try {
        await updateDoc(doc(db, path), {
          status: "declined",
          respondedBy: responderUid,
          respondedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async cancelSeparationRequest(coupleId) {
      const path = `couples/${coupleId}/separation/current`;
      try {
        await deleteDoc(doc(db, path));
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.DELETE, path);
      }
    },

    // --- Profile, Verification & Settings ---
    subscribeProfile(uid, cb) {
      const path = `coupleProfiles/${uid}`;
      return onSnapshot(
        doc(db, path),
        { includeMetadataChanges: true },
        (snap) => {
          if (snap.metadata.fromCache && !snap.exists()) return;
          cb(snap.exists() ? mapProfile(snap.data()) : null);
        },
        () => cb(null)
      );
    },

    async saveProfile(uid, profile) {
      const err = validateProfile(profile);
      if (err) throw new Error(err);
      const path = `coupleProfiles/${uid}`;
      const cleanUsername = normalizeUsername(profile.username || "");
      try {
        await setDoc(doc(db, path), {
          name: profile.name.trim(),
          username: cleanUsername,
          nickname: profile.nickname.trim(),
          birthday: profile.birthday.trim(),
          bio: profile.bio.trim(),
          occupation: profile.occupation.trim(),
          hobbies: profile.hobbies.trim(),
          interests: profile.interests.trim(),
          food: profile.food.trim(),
          color: profile.color.trim(),
          music: profile.music.trim(),
          places: profile.places.trim(),
          phone: (profile.phone || "").trim(),
          email: (profile.email || "").trim(),
          city: (profile.city || "").trim(),
          website: (profile.website || "").trim(),
          relationshipStatus: (profile.relationshipStatus || "").trim(),
          photo: profile.photo.trim(),
          coverPhoto: (profile.coverPhoto || "").trim(),
          preferences: profile.preferences,
          shared: Boolean(profile.shared),
          updatedAt: serverTimestamp(),
        });
        await setDoc(
          doc(db, "userDirectory", uid),
          {
            uid,
            name: profile.name.trim(),
            username: cleanUsername,
            photo: profile.photo.trim(),
            bio: profile.bio.trim().slice(0, 200),
          },
          { merge: true }
        ).catch(() => {});
        // Keep active direct chats synced with latest avatar and display name
        const directSnap = await getDocs(
          query(collection(db, "directChats"), where("participants", "array-contains", uid), limit(30))
        ).catch(() => null);
        if (directSnap && !directSnap.empty) {
          await Promise.all(
            directSnap.docs.map((chatDoc) =>
              updateDoc(doc(db, "directChats", chatDoc.id), {
                [`participantNames.${uid}`]: profile.name.trim() || "Jaanify User",
                [`participantPhotos.${uid}`]: profile.photo.trim(),
              }).catch(() => {})
            )
          );
        }
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.WRITE, path);
      }
    },

    async getIdToken(forceRefresh = false) {
      if (typeof auth.authStateReady === "function") {
        await auth.authStateReady().catch(() => {});
      }
      if (!auth.currentUser) return null;
      try {
        return await auth.currentUser.getIdToken(forceRefresh);
      } catch {
        return null;
      }
    },

    subscribeEntitlement(uid, cb) {
      return onSnapshot(
        doc(db, "coupleEntitlements", uid),
        (snap) => {
          if (!snap.exists()) {
            cb(null);
            return;
          }
          const d = snap.data();
          cb({
            active: Boolean(d.active),
            planId: typeof d.planId === "string" ? d.planId : null,
            expiresAtMs: toMillis(d.expiresAt),
            status:
              typeof d.status === "string"
                ? (d.status as CoupleEntitlement["status"])
                : undefined,
            productId: typeof d.productId === "string" ? d.productId : null,
            orderId: typeof d.orderId === "string" ? d.orderId : null,
            autoRenewing: typeof d.autoRenewing === "boolean" ? d.autoRenewing : undefined,
            provider:
              d.provider === "google_play_billing" || d.provider === "preview"
                ? d.provider
                : undefined,
          });
        },
        () => cb(null)
      );
    },

    subscribeVerification(uid, cb) {
      return onSnapshot(
        doc(db, "userVerifications", uid),
        (snap) => {
          if (!snap.exists()) {
            cb(null);
            return;
          }
          const d = snap.data();
          cb({
            uid: snap.id,
            status: (d.status ?? "unverified") as VerificationRecord["status"],
            idDocType: String(d.idDocType ?? "CNIC / National ID"),
            idDocPreview: String(d.idDocPreview ?? ""),
            selfiePreview: String(d.selfiePreview ?? ""),
            submittedAtMs: toMillis(d.submittedAt),
            applicantName: typeof d.applicantName === "string" ? d.applicantName : undefined,
            applicantEmail: typeof d.applicantEmail === "string" ? d.applicantEmail : undefined,
            applicantPhone: typeof d.applicantPhone === "string" ? d.applicantPhone : undefined,
            emailVerified: typeof d.emailVerified === "boolean" ? d.emailVerified : undefined,
            phoneVerified: typeof d.phoneVerified === "boolean" ? d.phoneVerified : undefined,
            reviewedAtMs: toMillis(d.reviewedAt),
            reviewedBy: typeof d.reviewedBy === "string" ? d.reviewedBy : undefined,
            reviewNote: typeof d.reviewNote === "string" ? d.reviewNote : undefined,
          });
        },
        () => cb(null)
      );
    },

    async submitVerification(uid, idDocType, idDocPreview, selfiePreview, applicantSnapshot) {
      if (!isAcceptedImageSource(idDocPreview) || !isAcceptedImageSource(selfiePreview) || !idDocPreview || !selfiePreview) {
        throw new Error("Please upload valid ID and selfie images.");
      }
      const path = `userVerifications/${uid}`;
      const current = auth.currentUser;
      try {
        await setDoc(doc(db, path), {
          status: "pending",
          idDocType: idDocType.trim().slice(0, 60) || "CNIC / National ID",
          idDocPreview,
          selfiePreview,
          applicantName: (applicantSnapshot?.name ?? current?.displayName ?? "Jaanify User").trim().slice(0, 100),
          applicantEmail: (applicantSnapshot?.email ?? current?.email ?? "").trim().slice(0, 160),
          applicantPhone: (applicantSnapshot?.phone ?? current?.phoneNumber ?? "").trim().slice(0, 32),
          emailVerified: Boolean(applicantSnapshot?.emailVerified ?? current?.emailVerified),
          phoneVerified: Boolean(applicantSnapshot?.phoneVerified ?? Boolean(current?.phoneNumber)),
          reviewedBy: "",
          reviewNote: "",
          reviewedAt: null,
          submittedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.WRITE, path);
      }
    },

    subscribeAllVerifications(cb, onError) {
      const q = query(collection(db, "userVerifications"), limit(100));
      return onSnapshot(
        q,
        (snap) => {
          const items: VerificationRecord[] = snap.docs
            .map((d) => {
              const data = d.data();
              return {
                uid: d.id,
                status: (data.status ?? "pending") as VerificationRecord["status"],
                idDocType: String(data.idDocType ?? "CNIC / National ID"),
                idDocPreview: String(data.idDocPreview ?? ""),
                selfiePreview: String(data.selfiePreview ?? ""),
                submittedAtMs: toMillis(data.submittedAt),
                applicantName: typeof data.applicantName === "string" ? data.applicantName : "Jaanify User",
                applicantEmail: typeof data.applicantEmail === "string" ? data.applicantEmail : "",
                applicantPhone: typeof data.applicantPhone === "string" ? data.applicantPhone : "",
                emailVerified: Boolean(data.emailVerified),
                phoneVerified: Boolean(data.phoneVerified),
                reviewedAtMs: toMillis(data.reviewedAt),
                reviewedBy: typeof data.reviewedBy === "string" ? data.reviewedBy : "",
                reviewNote: typeof data.reviewNote === "string" ? data.reviewNote : "",
              };
            })
            .sort((a, b) => {
              const rank = { pending: 0, rejected: 1, unverified: 2, verified: 3 } as const;
              const diff = (rank[a.status] ?? 9) - (rank[b.status] ?? 9);
              if (diff !== 0) return diff;
              return (b.submittedAtMs ?? 0) - (a.submittedAtMs ?? 0);
            });
          cb(items);
        },
        () => {
          cb([]);
          onError(
            "Admin access to KYC queue requires a verified admin email and updated firestore.rules published in Firebase Console (jaanify-prod)."
          );
        }
      );
    },

    async reviewVerification(targetUid, decision, reviewNote = "", reviewerEmail = "") {
      const cleanUid = targetUid.trim();
      if (!isValidAccountId(cleanUid)) throw new Error("Invalid applicant user ID.");
      const cleanNote = reviewNote.trim().slice(0, 400);
      if (decision === "rejected" && cleanNote.length < 3) {
        throw new Error("Enter a brief reason before rejecting a KYC request.");
      }
      const path = `userVerifications/${cleanUid}`;
      try {
        const batch = writeBatch(db);
        batch.update(doc(db, "userVerifications", cleanUid), {
          status: decision,
          reviewNote: cleanNote,
          reviewedBy: (reviewerEmail || auth.currentUser?.email || "Admin").trim().slice(0, 160),
          reviewedAt: serverTimestamp(),
        });
        batch.set(
          doc(db, "userDirectory", cleanUid),
          {
            verified: decision === "verified",
            lastSeen: serverTimestamp(),
          },
          { merge: true }
        );
        await batch.commit();
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    subscribePrivacySettings(uid, cb) {
      return onSnapshot(
        doc(db, "userSettings", uid),
        (snap) => {
          if (!snap.exists()) {
            cb(DEFAULT_PRIVACY_SETTINGS);
            return;
          }
          const d = snap.data();
          cb({
            lastSeen: typeof d.lastSeen === "boolean" ? d.lastSeen : true,
            onlineStatus: typeof d.onlineStatus === "boolean" ? d.onlineStatus : true,
            readReceipts: typeof d.readReceipts === "boolean" ? d.readReceipts : true,
            hidePhoneNumber: typeof d.hidePhoneNumber === "boolean" ? d.hidePhoneNumber : false,
            chatAlerts: typeof d.chatAlerts === "boolean" ? d.chatAlerts : true,
            callAlerts: typeof d.callAlerts === "boolean" ? d.callAlerts : true,
            partnerAlerts: typeof d.partnerAlerts === "boolean" ? d.partnerAlerts : true,
            showPhoneOnProfile:
              typeof d.showPhoneOnProfile === "boolean" ? d.showPhoneOnProfile : true,
            showEmailOnProfile:
              typeof d.showEmailOnProfile === "boolean" ? d.showEmailOnProfile : true,
            showBioOnProfile: typeof d.showBioOnProfile === "boolean" ? d.showBioOnProfile : true,
            showBirthdayOnProfile:
              typeof d.showBirthdayOnProfile === "boolean" ? d.showBirthdayOnProfile : true,
            showOccupationOnProfile:
              typeof d.showOccupationOnProfile === "boolean" ? d.showOccupationOnProfile : true,
            showCityOnProfile:
              typeof d.showCityOnProfile === "boolean" ? d.showCityOnProfile : true,
            showFavoritesOnProfile:
              typeof d.showFavoritesOnProfile === "boolean" ? d.showFavoritesOnProfile : true,
            showPartnerOnProfile:
              typeof d.showPartnerOnProfile === "boolean" ? d.showPartnerOnProfile : true,
            showContactsCount:
              typeof d.showContactsCount === "boolean" ? d.showContactsCount : true,
            chatLockPin: typeof d.chatLockPin === "string" ? d.chatLockPin.slice(0, 6) : "",
            // Never trust client-writable userSettings for Premium in production Firebase mode.
            // Verified subscriptions come exclusively from server-written coupleEntitlements/{uid}.
            premiumPlanActive: false,
            premiumPlanId: null,
            premiumActivatedAtMs: null,
          });
        },
        () => cb(DEFAULT_PRIVACY_SETTINGS)
      );
    },

    async savePrivacySettings(uid, settings) {
      const path = `userSettings/${uid}`;
      try {
        await setDoc(doc(db, path), {
          ...settings,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.WRITE, path);
      }
    },

    // --- Partner Chat Messages (Instant Real-Time Firestore) ---
    subscribeMessages(coupleId, cb, onError) {
      const path = `couples/${coupleId}/messages`;
      const q = query(collection(db, path), orderBy("createdAt", "desc"), limit(100));
      return onSnapshot(
        q,
        (snap) => {
          const list: PartnerMessage[] = snap.docs
            .map((item) => mapChatMessage(item.id, item.data()))
            .reverse();
          cb(list);
        },
        () => {
          cb(undefined);
          onError("Could not load conversation. Check your connection and partner status.");
        }
      );
    },

    async sendMessage(coupleId, authorUid, text, options) {
      const opts = normalizeSendOptions(options);
      const hasAttachment = Boolean(opts.imageUrl || opts.audioUrl);
      const validationError = validateMessageText(text, hasAttachment);
      if (validationError) throw new Error(validationError);
      if (opts.imageUrl && !isAcceptedImageSource(opts.imageUrl)) {
        throw new Error("Invalid image attachment.");
      }
      if (opts.audioUrl && !isAcceptedAudioSource(opts.audioUrl)) {
        throw new Error("Invalid voice note attachment.");
      }
      const path = `couples/${coupleId}/messages`;
      try {
        await addDoc(collection(db, path), {
          text: text.trim(),
          ...(opts.imageUrl ? { imageUrl: opts.imageUrl } : {}),
          ...(opts.audioUrl ? { audioUrl: opts.audioUrl, audioDurationSec: opts.audioDurationSec ?? 0 } : {}),
          ...(opts.replyTo
            ? {
                replyToId: opts.replyTo.id,
                replyToText: opts.replyTo.text.slice(0, 140),
                replyToAuthor: opts.replyTo.authorName.slice(0, 80),
              }
            : {}),
          ...(opts.forwarded ? { forwarded: true } : {}),
          author: authorUid,
          createdAt: serverTimestamp(),
          readBy: [authorUid],
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.CREATE, path);
      }
    },

    // --- Couple Space Entries (Instant Real-Time Firestore) ---
    subscribeCoupleEntries(coupleId, section, cb, onError) {
      const path = `couples/${coupleId}/${section}`;
      const q = query(collection(db, path), limit(100));
      return onSnapshot(
        q,
        (snap) => {
          const items = snap.docs
            .map((d) => mapEntry(d.id, d.data()))
            .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
          cb(items);
        },
        () => {
          cb([]);
          onError("Could not load shared items. Verify your connection and partnership.");
        }
      );
    },

    async createCoupleEntry(coupleId, section, authorUid, payload) {
      const path = `couples/${coupleId}/${section}`;
      try {
        await addDoc(collection(db, path), {
          ...payload,
          author: authorUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.CREATE, path);
      }
    },

    async updateCoupleEntry(coupleId, section, entryId, expectedUpdatedAtMs, changes) {
      const path = `couples/${coupleId}/${section}/${entryId}`;
      const ref = doc(db, path);
      try {
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(ref);
          const latestMs = toMillis(snap.data()?.updatedAt);
          if (expectedUpdatedAtMs !== null && latestMs !== expectedUpdatedAtMs) {
            throw new Error("This item was updated by your partner. Reopen it to edit the latest version.");
          }
          tx.update(ref, { ...changes, updatedAt: serverTimestamp() });
        });
      } catch (error) {
        if (error instanceof Error && error.message.includes("updated by your partner")) {
          throw error;
        }
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async deleteCoupleEntry(coupleId, section, entryId) {
      const path = `couples/${coupleId}/${section}/${entryId}`;
      try {
        await deleteDoc(doc(db, path));
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.DELETE, path);
      }
    },

    // --- Reminders & Favorites ---
    subscribeReminders(uid, cb, onError) {
      const path = `couplePersonal/${uid}/reminders`;
      const q = query(collection(db, path), limit(100));
      return onSnapshot(
        q,
        (snap) => {
          const items: PersonalReminder[] = snap.docs
            .map((item) => {
              const d = item.data();
              return {
                id: item.id,
                title: String(d.title ?? ""),
                description: String(d.description ?? ""),
                author: String(d.author ?? uid),
                createdAtMs: toMillis(d.createdAt),
                updatedAtMs: toMillis(d.updatedAt),
                whenMs: toMillis(d.when) ?? Date.now(),
                snoozeUntilMs: toMillis(d.snoozeUntil),
                repeat: (d.repeat ?? "None") as PersonalReminder["repeat"],
                priority: (d.priority ?? "Normal") as PersonalReminder["priority"],
                notify: Boolean(d.notify),
                completed: Boolean(d.completed),
              };
            })
            .sort((a, b) => a.whenMs - b.whenMs);
          cb(items);
        },
        () => {
          cb([]);
          onError("Could not load private reminders.");
        }
      );
    },

    async createReminder(uid, payload) {
      const path = `couplePersonal/${uid}/reminders`;
      try {
        await addDoc(collection(db, path), {
          title: payload.title.trim(),
          description: payload.description.trim(),
          author: uid,
          when: Timestamp.fromMillis(payload.whenMs),
          snoozeUntil: payload.snoozeUntilMs ? Timestamp.fromMillis(payload.snoozeUntilMs) : null,
          repeat: payload.repeat,
          priority: payload.priority,
          notify: payload.notify,
          completed: payload.completed,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.CREATE, path);
      }
    },

    async updateReminder(uid, reminderId, expectedUpdatedAtMs, changes) {
      const path = `couplePersonal/${uid}/reminders/${reminderId}`;
      const ref = doc(db, path);
      try {
        const mapped: Record<string, unknown> = { ...changes };
        if ("whenMs" in changes && typeof changes.whenMs === "number") {
          mapped.when = Timestamp.fromMillis(changes.whenMs);
          delete mapped.whenMs;
        }
        if ("snoozeUntilMs" in changes) {
          mapped.snoozeUntil =
            typeof changes.snoozeUntilMs === "number"
              ? Timestamp.fromMillis(changes.snoozeUntilMs)
              : null;
          delete mapped.snoozeUntilMs;
        }
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(ref);
          const latestMs = toMillis(snap.data()?.updatedAt);
          if (expectedUpdatedAtMs !== null && latestMs !== expectedUpdatedAtMs) {
            throw new Error("Reminder changed on another device. Refresh and try again.");
          }
          tx.update(ref, { ...mapped, updatedAt: serverTimestamp() });
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.UPDATE, path);
      }
    },

    async deleteReminder(uid, reminderId) {
      const path = `couplePersonal/${uid}/reminders/${reminderId}`;
      try {
        await deleteDoc(doc(db, path));
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.DELETE, path);
      }
    },

    subscribeFavorites(uid, cb) {
      const path = `couplePersonal/${uid}/favorites`;
      return onSnapshot(
        query(collection(db, path), limit(100)),
        (snap) => {
          cb(
            snap.docs.map((item) => ({
              noteId: item.id,
              coupleId: String(item.data().coupleId ?? ""),
              createdAtMs: toMillis(item.data().createdAt),
            }))
          );
        },
        () => cb([])
      );
    },

    async toggleFavoriteNote(uid, coupleId, noteId, isCurrentlyFavorite) {
      const path = `couplePersonal/${uid}/favorites/${noteId}`;
      try {
        if (isCurrentlyFavorite) {
          await deleteDoc(doc(db, path));
        } else {
          await setDoc(doc(db, path), { coupleId, createdAt: serverTimestamp() });
        }
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.WRITE, path);
      }
    },

    async submitSupportTicket(uid, category, subject, message) {
      const err = validateSupportTicket(subject, message, category);
      if (err) throw new Error(err);
      const path = "supportTickets";
      try {
        await addDoc(collection(db, path), {
          author: uid,
          category,
          subject: subject.trim(),
          message: message.trim(),
          createdAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(auth, error, OperationType.CREATE, path);
      }
    },
  };
}
