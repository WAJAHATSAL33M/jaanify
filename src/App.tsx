import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Heart, MessageCircle, Phone, Star, User } from "lucide-react";
import { AuthGate } from "./components/AuthGate";
import { CallsView } from "./components/CallsView";
import { ChatsHomeView } from "./components/ChatsHomeView";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { NotificationBannerHost } from "./components/NotificationBannerHost";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { PartnerChatView } from "./components/PartnerChatView";
import type { ProfileSubTab } from "./components/ProfileSettingsView";
import type { SettingsPanel } from "./components/SettingsView";
import {
  createInitialAlertSnapshotState,
  diffIncomingAlerts,
  type JaanifyAlertItem,
  type NotificationRouteTarget,
} from "./notifications/notificationEngine";
import {
  installAudioUnlockListener,
  playMessageChime,
  showSystemNotification,
  triggerDeviceVibration,
} from "./notifications/soundAlerts";
import {
  resolvePublicComplianceRoute,
  type PublicComplianceRoute,
} from "./play/playCompliance";
import { resolveApiUrl } from "./config/apiBase";
import { claimDeviceForAccount } from "./auth/deviceGuardClient";
import {
  loadSavedContacts,
  mergeSavedContacts,
  resolveActivePlanId,
  resolveHasPremium,
  saveSavedContacts,
  type SavedMobileContact,
} from "./couple/contacts";
import { getUnreadPeerMessageIds } from "./couple/messageTicks";
import { resolvePeerPresence } from "./couple/presence";

const PublicLegalView = lazy(() =>
  import("./components/PublicLegalView").then((m) => ({ default: m.PublicLegalView }))
);

// Code-split secondary views so initial Chats load is instant like WhatsApp
const ActiveCallOverlay = lazy(() =>
  import("./components/ActiveCallOverlay").then((m) => ({ default: m.ActiveCallOverlay }))
);
const CoupleSpaceView = lazy(() =>
  import("./components/CoupleSpaceView").then((m) => ({ default: m.CoupleSpaceView }))
);
const NotificationsView = lazy(() =>
  import("./components/NotificationsView").then((m) => ({ default: m.NotificationsView }))
);
const PaymentPolicyView = lazy(() =>
  import("./components/PaymentPolicyView").then((m) => ({ default: m.PaymentPolicyView }))
);
const PeerProfileModal = lazy(() =>
  import("./components/PeerProfileModal").then((m) => ({ default: m.PeerProfileModal }))
);
const PremiumModal = lazy(() =>
  import("./components/PremiumModal").then((m) => ({ default: m.PremiumModal }))
);
const ProfileSettingsView = lazy(() =>
  import("./components/ProfileSettingsView").then((m) => ({ default: m.ProfileSettingsView }))
);
const RemindersView = lazy(() =>
  import("./components/RemindersView").then((m) => ({ default: m.RemindersView }))
);
const SeparationView = lazy(() =>
  import("./components/SeparationView").then((m) => ({ default: m.SeparationView }))
);
const SettingsView = lazy(() =>
  import("./components/SettingsView").then((m) => ({ default: m.SettingsView }))
);
const VerificationView = lazy(() =>
  import("./components/VerificationView").then((m) => ({ default: m.VerificationView }))
);
const AdminVerificationView = lazy(() =>
  import("./components/AdminVerificationView").then((m) => ({ default: m.AdminVerificationView }))
);
import {
  createFirebaseBackend,
  type AuthUser,
  type ChatFlagField,
  type JaanifyBackend,
  type SendMessageOptions,
} from "./couple/backend";
import {
  DEFAULT_PRIVACY_SETTINGS,
  derivePairingState,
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
  type JaanifyPremiumPlan,
  type OutgoingInvite,
  type PartnerMessage,
  type PersonalReminder,
  type SeparationRequest,
  type UserPrivacySettings,
  type VerificationRecord,
} from "./couple/model";
import {
  AgoraCallController,
  fetchAgoraJoinConfig,
  fetchAgoraServerStatus,
} from "./couple/agoraCall";
import { deriveAgoraChannelName } from "./couple/agoraChannel";
import { createTestBackend, resolveTestSessionPreset } from "./couple/testBackend";
import { WebRtcCallController, type CameraFacingMode } from "./couple/webrtc";

type CallController = WebRtcCallController | AgoraCallController;

type MainTab = "chats" | "calls" | "partner" | "profile";
type OverlayView =
  | "none"
  | "partner_chat"
  | "direct_chat"
  | "group_chat"
  | "self_chat"
  | "starred"
  | "notifications"
  | "settings"
  | "separation"
  | "verification"
  | "admin_verification"
  | "reminders"
  | "payment_policy";
type SharedCollectionSection = Exclude<CoupleSectionId, "about" | "likes">;

const EMPTY_ENTRIES: Record<SharedCollectionSection, CoupleEntry[]> = {
  dates: [],
  memories: [],
  wishlist: [],
  goals: [],
  notes: [],
};

function createBackendInstance(): JaanifyBackend {
  const testPreset = resolveTestSessionPreset();
  if (testPreset) {
    return createTestBackend(testPreset);
  }
  return createFirebaseBackend();
}

function JaanifyShell() {
  const backend = useMemo(() => createBackendInstance(), []);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [activeTab, setActiveTab] = useState<MainTab>("chats");
  const [overlayView, setOverlayView] = useState<OverlayView>("none");
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>("profile");
  const [settingsInitialPanel, setSettingsInitialPanel] = useState<SettingsPanel>("root");
  const [premiumModalOpen, setPremiumModalOpen] = useState(false);
  const [deviceLockNotice, setDeviceLockNotice] = useState("");
  const [publicRoute, setPublicRoute] = useState<PublicComplianceRoute | null>(() =>
    typeof window !== "undefined"
      ? resolvePublicComplianceRoute(window.location.pathname)
      : null
  );

  useEffect(() => {
    const syncRoute = () => {
      setPublicRoute(resolvePublicComplianceRoute(window.location.pathname));
    };
    window.addEventListener("popstate", syncRoute);
    return () => window.removeEventListener("popstate", syncRoute);
  }, []);

  function navigatePublicRoute(next: PublicComplianceRoute | null) {
    const targetPath =
      next === "privacy_policy"
        ? "/privacy-policy"
        : next === "terms_of_service"
          ? "/terms-of-service"
          : next === "payment_policy"
            ? "/payment-policy"
            : next === "delete_account"
              ? "/delete-account"
              : "/";
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, "", targetPath + window.location.search);
    }
    setPublicRoute(next);
  }

  // Pairing & Couple state
  const [membership, setMembership] = useState<CoupleMembership | null | undefined>(undefined);
  const [couple, setCouple] = useState<CoupleRecord | null | undefined>(undefined);
  const [incomingInvites, setIncomingInvites] = useState<IncomingInvite[]>([]);
  const [outgoingInvites, setOutgoingInvites] = useState<OutgoingInvite[]>([]);
  const [separationRequest, setSeparationRequest] = useState<SeparationRequest | null>(null);
  const [pairingBusy, setPairingBusy] = useState(false);
  const [coupleError, setCoupleError] = useState("");

  // Profiles, Entitlement, Verification, Settings
  const [ownProfile, setOwnProfile] = useState<CoupleProfile | null>(null);
  const [partnerProfile, setPartnerProfile] = useState<CoupleProfile | null>(null);
  const [entitlement, setEntitlement] = useState<CoupleEntitlement | null>(null);
  const [complimentaryPremium, setComplimentaryPremium] = useState<{
    active: boolean;
    needsEmailVerification: boolean;
    planId: string | null;
  }>({ active: false, needsEmailVerification: false, planId: null });
  const [verification, setVerification] = useState<VerificationRecord | null>(null);
  const [allVerifications, setAllVerifications] = useState<VerificationRecord[]>([]);
  const [adminStatus, setAdminStatus] = useState<{
    isAdmin: boolean;
    needsEmailVerification: boolean;
  }>({ isAdmin: false, needsEmailVerification: false });
  const [adminQueueError, setAdminQueueError] = useState("");
  const [privacySettings, setPrivacySettings] = useState<UserPrivacySettings>(
    DEFAULT_PRIVACY_SETTINGS
  );

  // Messaging (Partner Chat, Multi-User Direct Chats, Group Chats, Message Yourself)
  const [partnerMessages, setPartnerMessages] = useState<PartnerMessage[] | undefined>(undefined);
  const [partnerChatError, setPartnerChatError] = useState("");
  const [directChats, setDirectChats] = useState<DirectChat[]>([]);
  const [activeDirectChatId, setActiveDirectChatId] = useState<string | null>(null);
  const [directMessages, setDirectMessages] = useState<ChatMessage[] | undefined>(undefined);
  const [directMessagesByChatId, setDirectMessagesByChatId] = useState<
    Record<string, ChatMessage[]>
  >({});
  const [directChatError, setDirectChatError] = useState("");
  const [groupChats, setGroupChats] = useState<GroupChat[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [groupMessages, setGroupMessages] = useState<ChatMessage[] | undefined>(undefined);
  const [groupMessagesByGroupId, setGroupMessagesByGroupId] = useState<
    Record<string, ChatMessage[]>
  >({});
  const [groupChatError, setGroupChatError] = useState("");
  const [selfMessages, setSelfMessages] = useState<ChatMessage[]>([]);

  // Real-time directory, saved mobile contacts, peer profile & Calls / WebRTC state
  const [directoryUsers, setDirectoryUsers] = useState<DirectoryUser[]>([]);
  const [presenceNowMs, setPresenceNowMs] = useState<number>(() => Date.now());
  const [savedContacts, setSavedContacts] = useState<SavedMobileContact[]>([]);
  const [peerProfileTarget, setPeerProfileTarget] = useState<DirectoryUser | null>(null);
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [activeCallId, setActiveCallId] = useState<string | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [mediaWarning, setMediaWarning] = useState<string | null>(null);
  const [callConnectionState, setCallConnectionState] = useState<RTCPeerConnectionState | null>(
    null
  );
  const [callError, setCallError] = useState("");
  const [callMuted, setCallMuted] = useState(false);
  const [callVideoOn, setCallVideoOn] = useState(true);
  const [callFacingMode, setCallFacingMode] = useState<CameraFacingMode>("user");
  const [callEngineLabel, setCallEngineLabel] = useState("WebRTC");
  const [callMinimized, setCallMinimized] = useState(false);
  const [popupAlerts, setPopupAlerts] = useState<JaanifyAlertItem[]>([]);
  const rtcRef = useRef<CallController | null>(null);
  const alertStateRef = useRef(createInitialAlertSnapshotState());
  const prevLiveCallIdRef = useRef<string | null>(null);
  const alertTimersRef = useRef<Map<string, number>>(new Map());

  // Shared Entries, Personal Reminders & Favorites
  const [entriesBySection, setEntriesBySection] =
    useState<Record<SharedCollectionSection, CoupleEntry[]>>(EMPTY_ENTRIES);
  const [reminders, setReminders] = useState<PersonalReminder[]>([]);
  const [remindersError, setRemindersError] = useState("");
  const [favorites, setFavorites] = useState<FavoriteNote[]>([]);

  useEffect(() => {
    return installAudioUnlockListener();
  }, []);

  // 1. Auth readiness gate
  useEffect(() => {
    const unsubscribe = backend.subscribeAuth((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (!nextUser) {
        setOverlayView("none");
        setPremiumModalOpen(false);
        setMembership(undefined);
        setCouple(undefined);
        setIncomingInvites([]);
        setOutgoingInvites([]);
        setSeparationRequest(null);
        setOwnProfile(null);
        setPartnerProfile(null);
        setEntitlement(null);
        setComplimentaryPremium({ active: false, needsEmailVerification: false, planId: null });
        setVerification(null);
        setAllVerifications([]);
        setAdminStatus({ isAdmin: false, needsEmailVerification: false });
        setAdminQueueError("");
        setPrivacySettings(DEFAULT_PRIVACY_SETTINGS);
        setPartnerMessages(undefined);
        setDirectChats([]);
        setActiveDirectChatId(null);
        setDirectMessages(undefined);
        setDirectMessagesByChatId({});
        setGroupChats([]);
        setActiveGroupId(null);
        setGroupMessages(undefined);
        setGroupMessagesByGroupId({});
        setSelfMessages([]);
        setDirectoryUsers([]);
        setSavedContacts([]);
        setPeerProfileTarget(null);
        setCalls([]);
        setActiveCallId(null);
        setCallConnectionState(null);
        setCallError("");
        setEntriesBySection(EMPTY_ENTRIES);
        setReminders([]);
        setFavorites([]);
        setCoupleError("");
        setPartnerChatError("");
        setDirectChatError("");
        setGroupChatError("");
        setRemindersError("");
        setCallMinimized(false);
        setPopupAlerts([]);
        alertStateRef.current = createInitialAlertSnapshotState();
        prevLiveCallIdRef.current = null;
        for (const timer of alertTimersRef.current.values()) {
          window.clearTimeout(timer);
        }
        alertTimersRef.current.clear();
        rtcRef.current?.close();
        rtcRef.current = null;
      }
    });
    return unsubscribe;
  }, [backend]);

  const uid = user?.uid ?? null;

  // 2. Owner-scoped subscriptions
  useEffect(() => {
    if (!authReady || !uid) return;

    setSavedContacts(loadSavedContacts(uid));
    setMembership(undefined);
    const unsubMembership = backend.subscribeMembership(uid, setMembership);
    const unsubIncoming = backend.subscribeIncomingInvites(uid, setIncomingInvites, setCoupleError);
    const unsubOutgoing = backend.subscribeOutgoingInvites(uid, setOutgoingInvites, setCoupleError);
    const unsubProfile = backend.subscribeProfile(uid, setOwnProfile);
    const unsubEntitlement = backend.subscribeEntitlement(uid, setEntitlement);
    const unsubVerification = backend.subscribeVerification(uid, setVerification);
    const unsubSettings = backend.subscribePrivacySettings(uid, setPrivacySettings);
    const unsubDirectChats = backend.subscribeDirectChats(uid, setDirectChats);
    const unsubGroupChats = backend.subscribeGroupChats(uid, setGroupChats);
    const unsubSelfMessages = backend.subscribeSelfMessages(uid, setSelfMessages);
    const unsubCalls = backend.subscribeCalls(uid, setCalls);
    const unsubDirectory = backend.subscribeDirectoryUsers(uid, setDirectoryUsers);
    const unsubReminders = backend.subscribeReminders(uid, setReminders, setRemindersError);
    const unsubFavorites = backend.subscribeFavorites(uid, setFavorites);

    void backend.syncDirectoryProfile(uid, {
      name: user?.displayName || "Jaanify User",
    });

    return () => {
      unsubMembership();
      unsubIncoming();
      unsubOutgoing();
      unsubProfile();
      unsubEntitlement();
      unsubVerification();
      unsubSettings();
      unsubDirectChats();
      unsubGroupChats();
      unsubSelfMessages();
      unsubCalls();
      unsubDirectory();
      unsubReminders();
      unsubFavorites();
    };
  }, [authReady, backend, uid, user?.displayName]);

  // Real-time WhatsApp-style presence heartbeat (never stuck Online 24/7)
  useEffect(() => {
    if (!authReady || !uid) return;

    const tickPresenceClock = () => setPresenceNowMs(Date.now());
    const clockInterval = window.setInterval(tickPresenceClock, 30_000);

    const publishOnline = (online: boolean) => {
      void backend.syncDirectoryProfile(uid, { online });
    };

    const syncVisibility = () => {
      const isVisible =
        typeof document === "undefined" || document.visibilityState === "visible";
      publishOnline(isVisible && privacySettings.onlineStatus);
    };

    syncVisibility();

    const heartbeat = window.setInterval(() => {
      const isVisible =
        typeof document === "undefined" || document.visibilityState === "visible";
      if (isVisible && privacySettings.onlineStatus) {
        publishOnline(true);
      }
    }, 45_000);

    const markOffline = () => publishOnline(false);
    document.addEventListener("visibilitychange", syncVisibility);
    window.addEventListener("pagehide", markOffline);
    window.addEventListener("beforeunload", markOffline);

    return () => {
      window.clearInterval(clockInterval);
      window.clearInterval(heartbeat);
      document.removeEventListener("visibilitychange", syncVisibility);
      window.removeEventListener("pagehide", markOffline);
      window.removeEventListener("beforeunload", markOffline);
    };
  }, [authReady, backend, privacySettings.onlineStatus, uid]);

  // Keep real-time user directory synced with profile, email, phone & KYC badge changes
  useEffect(() => {
    if (!authReady || !uid) return;
    if (!ownProfile && !verification && !user) return;
    void backend.syncDirectoryProfile(uid, {
      name: ownProfile?.name?.trim() || user?.displayName || "Jaanify User",
      username: ownProfile?.username || "",
      photo: ownProfile?.photo || "",
      bio: ownProfile?.bio || "",
      verified: verification?.status === "verified",
      emailVerified: Boolean(user?.email && user?.emailVerified),
      phoneVerified: Boolean(user?.phoneNumber),
    });
  }, [
    authReady,
    backend,
    ownProfile?.bio,
    ownProfile?.name,
    ownProfile?.photo,
    ownProfile?.username,
    uid,
    user?.displayName,
    user?.email,
    user?.emailVerified,
    user?.phoneNumber,
    verification?.status,
  ]);

  // Verify admin privileges against server allowlist (never trust unverified email)
  useEffect(() => {
    if (!authReady || !user) {
      setAdminStatus({ isAdmin: false, needsEmailVerification: false });
      return;
    }
    let cancelled = false;
    if (backend.mode === "test") {
      const cleanEmail = user.email.trim().toLowerCase();
      const listed = cleanEmail === "wajahaturrehman2395@gmail.com";
      setAdminStatus({
        isAdmin: listed && user.emailVerified,
        needsEmailVerification: listed && !user.emailVerified,
      });
      return;
    }

    void (async () => {
      try {
        const token = await backend.getIdToken();
        if (!token || cancelled) return;
        let resp = await fetch(resolveApiUrl("/api/admin/status"), {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (resp.status === 401 && !cancelled) {
          const refreshedToken = await backend.getIdToken(true);
          if (refreshedToken && !cancelled) {
            resp = await fetch(resolveApiUrl("/api/admin/status"), {
              headers: { Authorization: `Bearer ${refreshedToken}` },
            });
          }
        }
        if (!resp.ok || cancelled) return;
        const data = (await resp.json()) as {
          isAdmin?: boolean;
          needsEmailVerification?: boolean;
        };
        if (!cancelled) {
          setAdminStatus({
            isAdmin: Boolean(data.isAdmin),
            needsEmailVerification: Boolean(data.needsEmailVerification),
          });
        }
      } catch {
        if (!cancelled) {
          setAdminStatus({ isAdmin: false, needsEmailVerification: false });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, backend, user, user?.email, user?.emailVerified, user?.uid]);

  // Enforce 1 Jaanify account per device in live Firebase mode (existing account can always re-login)
  useEffect(() => {
    if (!authReady || !user || backend.mode !== "firebase") {
      return;
    }
    let cancelled = false;
    void (async () => {
      try {
        const token = await backend.getIdToken();
        if (!token || cancelled) return;
        const result = await claimDeviceForAccount(token);
        if (cancelled) return;
        if (result.blocked) {
          setDeviceLockNotice(
            result.error ||
              "Only 1 Jaanify account is allowed per device. Please sign in with the account originally created on this phone."
          );
          await backend.logout().catch(() => {});
        } else {
          setDeviceLockNotice("");
        }
      } catch {
        // Ignore transient network failures so existing users are not locked out
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authReady, backend, user, user?.uid]);

  // Check server-verified complimentary VIP Premium allowlist (requires verified Firebase email)
  useEffect(() => {
    if (!authReady || !user || backend.mode === "test") {
      setComplimentaryPremium({ active: false, needsEmailVerification: false, planId: null });
      return;
    }
    let cancelled = false;

    void (async () => {
      try {
        const token = await backend.getIdToken();
        if (!token || cancelled) return;
        let resp = await fetch(resolveApiUrl("/api/billing/complimentary-status"), {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (resp.status === 401 && !cancelled) {
          const refreshedToken = await backend.getIdToken(true);
          if (refreshedToken && !cancelled) {
            resp = await fetch(resolveApiUrl("/api/billing/complimentary-status"), {
              headers: { Authorization: `Bearer ${refreshedToken}` },
            });
          }
        }
        if (!resp.ok || cancelled) return;
        const data = (await resp.json()) as {
          complimentary?: boolean;
          needsEmailVerification?: boolean;
          planId?: string | null;
        };
        if (!cancelled) {
          setComplimentaryPremium({
            active: Boolean(data.complimentary),
            needsEmailVerification: Boolean(data.needsEmailVerification),
            planId: data.complimentary && typeof data.planId === "string" ? data.planId : null,
          });
        }
      } catch {
        if (!cancelled) {
          setComplimentaryPremium({ active: false, needsEmailVerification: false, planId: null });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, backend, user, user?.email, user?.emailVerified, user?.uid]);

  // Subscribe to all user KYC submissions ONLY when verified admin status is active
  useEffect(() => {
    if (!authReady || !uid || !adminStatus.isAdmin) {
      setAllVerifications([]);
      setAdminQueueError("");
      return;
    }
    return backend.subscribeAllVerifications(setAllVerifications, setAdminQueueError);
  }, [adminStatus.isAdmin, authReady, backend, uid]);

  // 3. Couple record subscription
  const membershipCoupleId = membership?.coupleId ?? null;
  useEffect(() => {
    if (!authReady || !uid || !membershipCoupleId) {
      setCouple(null);
      return;
    }
    setCouple(undefined);
    return backend.subscribeCouple(membershipCoupleId, setCouple);
  }, [authReady, backend, membershipCoupleId, uid]);

  const pairing = useMemo(() => {
    if (!uid) return { status: "checking" as const };
    return derivePairingState(uid, membership, couple, outgoingInvites, incomingInvites);
  }, [uid, membership, couple, outgoingInvites, incomingInvites]);

  const activeCoupleId = pairing.status === "connected" ? pairing.couple.id : null;
  const partnerUid = pairing.status === "connected" ? pairing.partnerUid : null;

  // 4. Shared partner data subscriptions
  useEffect(() => {
    if (!authReady || !activeCoupleId || !partnerUid) {
      setPartnerProfile(null);
      setPartnerMessages(undefined);
      setSeparationRequest(null);
      setEntriesBySection(EMPTY_ENTRIES);
      setPartnerChatError("");
      setOverlayView((prev) =>
        prev === "partner_chat" || prev === "separation" ? "none" : prev
      );
      return;
    }

    setPartnerMessages(undefined);
    setPartnerChatError("");
    const unsubPartnerProfile = backend.subscribeProfile(partnerUid, setPartnerProfile);
    const unsubMessages = backend.subscribeMessages(
      activeCoupleId,
      setPartnerMessages,
      setPartnerChatError
    );
    const unsubSeparation = backend.subscribeSeparationRequest(
      activeCoupleId,
      setSeparationRequest
    );

    const sections: SharedCollectionSection[] = ["dates", "memories", "wishlist", "goals", "notes"];
    const unsubSections = sections.map((section) =>
      backend.subscribeCoupleEntries(
        activeCoupleId,
        section,
        (items) => {
          setEntriesBySection((prev) => ({ ...prev, [section]: items }));
        },
        setCoupleError
      )
    );

    return () => {
      unsubPartnerProfile();
      unsubMessages();
      unsubSeparation();
      unsubSections.forEach((fn) => fn());
    };
  }, [activeCoupleId, authReady, backend, partnerUid]);

  // Keep directory phone, email, and partner status synced respecting privacy settings
  useEffect(() => {
    if (!authReady || !uid) return;
    const rawPhone = ownProfile?.phone?.trim() || user?.phoneNumber || "";
    const rawEmail = ownProfile?.email?.trim() || user?.email || "";
    const isPaired = pairing.status === "connected" && Boolean(partnerUid);
    const resolvedPartnerName =
      isPaired && partnerProfile?.shared && partnerProfile.name
        ? partnerProfile.name
        : isPaired
          ? "Partner"
          : "";
    const resolvedPartnerPhoto =
      isPaired && partnerProfile?.shared ? partnerProfile.photo || "" : "";

    void backend.syncDirectoryProfile(uid, {
      phone: privacySettings.hidePhoneNumber ? "" : rawPhone,
      email: privacySettings.showEmailOnProfile === false ? "" : rawEmail,
      hasPartner: isPaired,
      partnerUid: isPaired && partnerUid ? partnerUid : "",
      partnerName: resolvedPartnerName,
      partnerPhoto: resolvedPartnerPhoto,
      showPartnerOnProfile: privacySettings.showPartnerOnProfile,
      coupleStartDate: isPaired && couple?.startDate ? couple.startDate : "",
    });
  }, [
    authReady,
    backend,
    couple?.startDate,
    ownProfile?.email,
    ownProfile?.phone,
    pairing.status,
    partnerProfile?.name,
    partnerProfile?.photo,
    partnerProfile?.shared,
    partnerUid,
    privacySettings.hidePhoneNumber,
    privacySettings.showEmailOnProfile,
    privacySettings.showPartnerOnProfile,
    uid,
    user?.email,
    user?.phoneNumber,
  ]);

  // 5. Active direct chat messages subscription (instant cached paint, zero flicker)
  useEffect(() => {
    if (!authReady || !uid || !activeDirectChatId || overlayView !== "direct_chat") {
      setDirectMessages(undefined);
      setDirectChatError("");
      return;
    }
    setDirectMessages((prev) => directMessagesByChatId[activeDirectChatId] ?? prev);
    setDirectChatError("");
    void backend.markDirectChatRead(activeDirectChatId, uid);
    return backend.subscribeDirectMessages(
      activeDirectChatId,
      (list) => {
        setDirectMessages(list);
        if (list) {
          setDirectMessagesByChatId((prev) => ({ ...prev, [activeDirectChatId]: list }));
        }
      },
      setDirectChatError
    );
  }, [activeDirectChatId, authReady, backend, overlayView, uid]);

  // 6. Active group chat messages subscription (instant cached paint, zero flicker)
  useEffect(() => {
    if (!authReady || !uid || !activeGroupId || overlayView !== "group_chat") {
      setGroupMessages(undefined);
      setGroupChatError("");
      return;
    }
    setGroupMessages((prev) => groupMessagesByGroupId[activeGroupId] ?? prev);
    setGroupChatError("");
    void backend.markGroupChatRead(activeGroupId, uid);
    return backend.subscribeGroupMessages(
      activeGroupId,
      (list) => {
        setGroupMessages(list);
        if (list) {
          setGroupMessagesByGroupId((prev) => ({ ...prev, [activeGroupId]: list }));
        }
      },
      setGroupChatError
    );
  }, [activeGroupId, authReady, backend, overlayView, uid]);

  // 5b. Mark visible unread peer messages as read (respects Read Receipts privacy toggle)
  useEffect(() => {
    if (!authReady || !uid || !privacySettings.readReceipts) return;
    if (overlayView === "partner_chat" && activeCoupleId && partnerMessages?.length) {
      const ids = getUnreadPeerMessageIds(partnerMessages, uid);
      if (ids.length > 0) {
        void backend.markMessagesRead("partner", activeCoupleId, uid, ids);
      }
    } else if (overlayView === "direct_chat" && activeDirectChatId && directMessages?.length) {
      const ids = getUnreadPeerMessageIds(directMessages, uid);
      if (ids.length > 0) {
        void backend.markMessagesRead("direct", activeDirectChatId, uid, ids);
      }
    } else if (overlayView === "group_chat" && activeGroupId && groupMessages?.length) {
      const ids = getUnreadPeerMessageIds(groupMessages, uid);
      if (ids.length > 0) {
        void backend.markMessagesRead("group", activeGroupId, uid, ids);
      }
    }
  }, [
    activeCoupleId,
    activeDirectChatId,
    activeGroupId,
    authReady,
    backend,
    directMessages,
    groupMessages,
    overlayView,
    partnerMessages,
    privacySettings.readReceipts,
    uid,
  ]);

  // 7. Live call detection & WebRTC signaling sync (supports direct & group incoming calls)
  const liveCall = useMemo(() => {
    if (!uid) return null;
    if (activeCallId) {
      const found = calls.find((c) => c.id === activeCallId);
      if (found && (found.status === "ringing" || found.status === "active")) {
        return found;
      }
    }
    return (
      calls.find(
        (c) =>
          (c.status === "ringing" || c.status === "active") &&
          c.callerUid !== uid &&
          (c.calleeUid === uid || c.participants.includes(uid)) &&
          (c.createdAtMs === null || Date.now() - c.createdAtMs < 120_000)
      ) ?? null
    );
  }, [activeCallId, calls, uid]);

  useEffect(() => {
    if (!liveCall || !uid) return;
    if (liveCall.offer === "agora_rtc" || !(rtcRef.current instanceof WebRtcCallController)) {
      return;
    }
    if (liveCall.callerUid === uid && liveCall.answer) {
      void rtcRef.current.applyRemoteAnswer(liveCall.answer);
    }
    const unsubCandidates = backend.subscribeCallCandidates(liveCall.id, (candidates) => {
      const remoteOnly = candidates.filter((c) => c.senderUid !== uid);
      if (remoteOnly.length > 0 && rtcRef.current instanceof WebRtcCallController) {
        void rtcRef.current.addRemoteCandidates(remoteOnly);
      }
    });
    return unsubCandidates;
  }, [backend, liveCall, uid]);

  // Auto-timeout unanswered outgoing ringing calls after 45 seconds
  useEffect(() => {
    if (!liveCall || !uid) return;
    if (liveCall.callerUid !== uid || liveCall.status !== "ringing") return;
    const callId = liveCall.id;
    const timer = window.setTimeout(() => {
      rtcRef.current?.close();
      rtcRef.current = null;
      setActiveCallId(null);
      setCallConnectionState(null);
      void backend.declineCall(callId, true);
    }, 45_000);
    return () => window.clearTimeout(timer);
  }, [backend, liveCall, uid]);

  useEffect(() => {
    const nextCallId = liveCall?.id ?? null;
    if (nextCallId !== prevLiveCallIdRef.current) {
      prevLiveCallIdRef.current = nextCallId;
      setCallMinimized(false);
    }
    if (!liveCall && rtcRef.current) {
      rtcRef.current.close();
      rtcRef.current = null;
      setActiveCallId(null);
      setLocalStream(null);
      setRemoteStream(null);
      setMediaWarning(null);
      setCallConnectionState(null);
      setCallMuted(false);
      setCallVideoOn(true);
    }
  }, [liveCall]);

  function dismissPopupAlert(id: string) {
    const existingTimer = alertTimersRef.current.get(id);
    if (existingTimer !== undefined) {
      window.clearTimeout(existingTimer);
      alertTimersRef.current.delete(id);
    }
    setPopupAlerts((prev) => prev.filter((item) => item.id !== id));
  }

  function pushPopupAlert(alert: JaanifyAlertItem) {
    setPopupAlerts((prev) => {
      const deduped = prev.filter((item) => item.tag !== alert.tag);
      return [alert, ...deduped].slice(0, 3);
    });
    const timer = window.setTimeout(() => {
      alertTimersRef.current.delete(alert.id);
      setPopupAlerts((prev) => prev.filter((item) => item.id !== alert.id));
    }, 5500);
    alertTimersRef.current.set(alert.id, timer);
  }

  function navigateNotificationTarget(target: NotificationRouteTarget | null | undefined) {
    if (!target) return;
    if (target.kind === "incoming_call") {
      setCallMinimized(false);
      return;
    }
    if (target.kind === "direct_chat") {
      setActiveDirectChatId(target.chatId);
      setOverlayView("direct_chat");
      return;
    }
    if (target.kind === "group_chat") {
      setActiveGroupId(target.groupId);
      setOverlayView("group_chat");
      return;
    }
    if (target.kind === "partner_chat") {
      setOverlayView("partner_chat");
      return;
    }
    if (target.kind === "separation") {
      setOverlayView("separation");
      return;
    }
    if (target.kind === "reminders") {
      if (
        resolveHasPremium(
          backend.mode,
          Boolean(entitlement?.active || complimentaryPremium.active),
          privacySettings.premiumPlanActive
        )
      ) {
        setOverlayView("reminders");
      } else {
        setPremiumModalOpen(true);
      }
      return;
    }
    setOverlayView("notifications");
  }

  function handleOpenPopupAlert(alert: JaanifyAlertItem) {
    dismissPopupAlert(alert.id);
    navigateNotificationTarget(alert.target);
  }

  function handleSendTestPopup() {
    const testAlert: JaanifyAlertItem = {
      id: `test-popup-${Date.now()}`,
      tag: "jaanify-test-popup",
      kind: "partner_message",
      title: "Jaanify Alerts Active",
      body: "Incoming calls, messages, and reminders will pop up right here.",
      vibrate: [160, 80, 160],
      target: { kind: "notifications" },
      createdAtMs: Date.now(),
    };
    pushPopupAlert(testAlert);
    playMessageChime("alert");
    if (testAlert.vibrate) triggerDeviceVibration(testAlert.vibrate);
    void showSystemNotification(testAlert, () => handleOpenPopupAlert(testAlert));
  }

  const swClickHandlerRef = useRef<(event: MessageEvent) => void>(() => {});
  swClickHandlerRef.current = (event: MessageEvent) => {
    const payload = event.data as
      | { type?: string; action?: string; target?: NotificationRouteTarget | null }
      | undefined;
    if (!payload || payload.type !== "JAANIFY_NOTIFICATION_CLICK") return;
    navigateNotificationTarget(payload.target);
    if (
      payload.action === "answer" &&
      liveCall &&
      liveCall.status === "ringing" &&
      liveCall.callerUid !== uid
    ) {
      void handleAcceptIncomingCall();
    }
  };

  // Listen for Service Worker notification clicks (e.g., tapping Android/Desktop system popup)
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    const listener = (event: MessageEvent) => swClickHandlerRef.current(event);
    navigator.serviceWorker.addEventListener("message", listener);
    return () => navigator.serviceWorker.removeEventListener("message", listener);
  }, []);

  const nativePushActionRef = useRef<(detail: unknown) => void>(() => {});
  nativePushActionRef.current = (detail: unknown) => {
    if (!detail || typeof detail !== "object") return;
    const data = detail as Record<string, unknown>;
    let target: unknown = data.target;
    if (typeof target === "string") {
      try {
        target = JSON.parse(target) as unknown;
      } catch {
        return;
      }
    }
    if (!target || typeof target !== "object") return;
    const route = target as Record<string, unknown>;
    if (route.kind === "incoming_call" && typeof route.callId === "string") {
      navigateNotificationTarget({ kind: "incoming_call", callId: route.callId });
    } else if (route.kind === "direct_chat" && typeof route.chatId === "string") {
      navigateNotificationTarget({ kind: "direct_chat", chatId: route.chatId });
    } else if (route.kind === "group_chat" && typeof route.groupId === "string") {
      navigateNotificationTarget({ kind: "group_chat", groupId: route.groupId });
    } else if (route.kind === "partner_chat") {
      navigateNotificationTarget({ kind: "partner_chat" });
    } else if (route.kind === "separation") {
      navigateNotificationTarget({ kind: "separation" });
    } else if (route.kind === "reminders") {
      navigateNotificationTarget({ kind: "reminders" });
    } else if (route.kind === "notifications") {
      navigateNotificationTarget({ kind: "notifications" });
    }
  };

  useEffect(() => {
    const listener = (event: Event) => {
      nativePushActionRef.current((event as CustomEvent<unknown>).detail);
    };
    window.addEventListener("jaanify-push-action", listener);
    return () => window.removeEventListener("jaanify-push-action", listener);
  }, []);

  // Real-time alert & popup dispatcher for calls, direct/group/partner chats, invites & reminders
  useEffect(() => {
    if (!authReady || !uid) return;
    const resolvedPartnerName =
      partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : "Your Partner";
    const { next, alerts } = diffIncomingAlerts(alertStateRef.current, {
      currentUid: uid,
      privacySettings,
      calls,
      directChats,
      groupChats,
      partnerMessages,
      partnerDisplayName: resolvedPartnerName,
      incomingInvites,
      separationRequest,
      reminders,
      activeOverlayView: overlayView,
      activeDirectChatId,
      activeGroupId,
    });
    alertStateRef.current = next;
    if (alerts.length === 0) return;

    for (const alert of alerts) {
      if (alert.kind === "incoming_call") {
        if (alert.vibrate) triggerDeviceVibration(alert.vibrate);
        void showSystemNotification(alert, () => handleOpenPopupAlert(alert));
      } else {
        pushPopupAlert(alert);
        playMessageChime(
          alert.kind === "reminder" || alert.kind === "separation_request" ? "alert" : "message"
        );
        if (alert.vibrate) triggerDeviceVibration(alert.vibrate);
        if (typeof document !== "undefined" && document.hidden) {
          void showSystemNotification(alert, () => handleOpenPopupAlert(alert));
        }
      }
    }
  }, [
    activeDirectChatId,
    activeGroupId,
    authReady,
    calls,
    directChats,
    groupChats,
    incomingInvites,
    overlayView,
    partnerMessages,
    partnerProfile?.name,
    partnerProfile?.shared,
    privacySettings,
    reminders,
    separationRequest,
    uid,
  ]);

  if (publicRoute) {
    return (
      <>
        <PublicLegalView
          route={publicRoute}
          onNavigateApp={() => navigatePublicRoute(null)}
          onNavigateRoute={(next) => navigatePublicRoute(next)}
        />
        <OfflineIndicator />
      </>
    );
  }

  if (!authReady) {
    return (
      <main className="min-h-[100dvh] jaanify-auth-canvas flex items-center justify-center p-6">
        <div className="jaanify-card rounded-[24px] px-7 py-5 flex flex-col items-center gap-2.5 text-center">
          <div className="h-12 w-12 rounded-[14px] overflow-hidden shadow-[0_6px_18px_rgba(227,0,118,0.24)]">
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-12-10_at_3.14.19_PM_19dccda3.jpeg"
              alt="Jaanify"
              className="h-full w-full object-cover scale-[1.06]"
            />
          </div>
          <p className="text-sm font-bold text-[#E30076]">Opening Jaanify…</p>
        </div>
      </main>
    );
  }

  if (!user || user.needsProfileSetup) {
    return (
      <>
        <AuthGate
          backend={backend}
          pendingPhoneUser={user?.needsProfileSetup ? user : null}
          initialError={deviceLockNotice}
          onClearInitialError={() => setDeviceLockNotice("")}
          onOpenPublicRoute={(next) => navigatePublicRoute(next)}
        />
        <OfflineIndicator />
      </>
    );
  }

  const hasPremium = resolveHasPremium(
    backend.mode,
    Boolean(entitlement?.active || complimentaryPremium.active),
    privacySettings.premiumPlanActive
  );
  const activePlanId = resolveActivePlanId(
    backend.mode,
    entitlement?.planId ?? complimentaryPremium.planId,
    privacySettings.premiumPlanId
  );

  const upcomingRemindersCount = reminders.filter((r) => !r.completed).length;
  const pendingInvitesCount =
    pairing.status === "invitation_pending"
      ? pairing.incoming.length + pairing.outgoing.length
      : 0;
  const pendingSeparationAlert = separationRequest?.status === "pending" ? 1 : 0;
  const totalAlerts = upcomingRemindersCount + pendingInvitesCount + pendingSeparationAlert;

  const myDisplayName = ownProfile?.name?.trim() || user.displayName || "You";
  const myPhoto = ownProfile?.photo || "";
  const partnerDisplayName =
    partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : "Your Partner";
  const partnerPhoto = partnerProfile?.shared ? partnerProfile.photo : "";

  const activeDirectChat = activeDirectChatId
    ? directChats.find((c) => c.id === activeDirectChatId) ?? null
    : null;
  const activeGroup = activeGroupId
    ? groupChats.find((g) => g.id === activeGroupId) ?? null
    : null;

  const forwardTargets = {
    hasPartner: pairing.status === "connected" && Boolean(activeCoupleId),
    partnerLabel: `${myDisplayName} & ${partnerDisplayName}`,
    directChats,
    groupChats,
  };

  function openSettings(panel: SettingsPanel = "root") {
    setSettingsInitialPanel(panel);
    setOverlayView("settings");
  }

  function handleImportContacts(incoming: SavedMobileContact[]) {
    if (!uid || incoming.length === 0) return;
    setSavedContacts((prev) => {
      const merged = mergeSavedContacts(prev, incoming);
      saveSavedContacts(uid, merged);
      return merged;
    });
  }

  function handleViewMemberProfileByUid(targetUid: string, fallbackName = "Jaanify User", fallbackPhoto = "") {
    if (!targetUid) return;
    const found = directoryUsers.find((u) => u.uid === targetUid);
    if (found) {
      setPeerProfileTarget(found);
      return;
    }
    setPeerProfileTarget({
      uid: targetUid,
      name: fallbackName,
      username: "",
      photo: fallbackPhoto,
      bio: "",
      verified: false,
      online: false,
      lastSeenMs: null,
      showPartnerOnProfile: true,
    });
  }

  async function handleActivatePremium(planId: JaanifyPremiumPlan["id"]) {
    if (!uid || backend.mode !== "test") return;
    await backend.savePrivacySettings(uid, {
      ...privacySettings,
      premiumPlanActive: true,
      premiumPlanId: planId,
      premiumActivatedAtMs: Date.now(),
    });
  }

  async function handleCancelPremium() {
    if (!uid || backend.mode !== "test") return;
    await backend.savePrivacySettings(uid, {
      ...privacySettings,
      premiumPlanActive: false,
      premiumPlanId: null,
      premiumActivatedAtMs: null,
    });
  }

  async function refreshAgoraTokenForChannel(channelName: string): Promise<string | null> {
    const token = await backend.getIdToken();
    const cfg = await fetchAgoraJoinConfig(channelName, token, () => backend.getIdToken(true)).catch(() => null);
    return cfg?.token ?? null;
  }

  async function handleStartCall(
    target: { uid: string; name: string; photo: string },
    callType: CallType
  ) {
    if (!uid) return;
    setCallError("");
    rtcRef.current?.close();
    setMediaWarning(null);
    setCallConnectionState(null);
    setCallMuted(false);
    setCallVideoOn(callType === "video");
    setCallFacingMode("user");

    let createdCallId = "";
    const agoraStatus =
      backend.mode === "firebase"
        ? await fetchAgoraServerStatus()
        : { configured: false, tokenAuthEnabled: false, provider: "agora" as const };

    if (agoraStatus.configured && backend.mode === "firebase") {
      setCallEngineLabel("Agora HD");
      const controller = new AgoraCallController({
        onLocalStream: setLocalStream,
        onRemoteStream: setRemoteStream,
        onConnectionStateChange: setCallConnectionState,
        onRefreshToken: refreshAgoraTokenForChannel,
      });
      rtcRef.current = controller;

      try {
        const { warning } = await controller.prepareLocalMedia(callType);
        if (warning) setMediaWarning(warning);

        const record = await backend.startCall({
          callerUid: uid,
          callerName: myDisplayName,
          callerPhoto: myPhoto,
          calleeUid: target.uid,
          calleeName: target.name,
          calleePhoto: target.photo,
          callType,
          offer: "agora_rtc",
        });
        createdCallId = record.id;
        setActiveCallId(record.id);

        const idToken = await backend.getIdToken();
        const joinCfg = await fetchAgoraJoinConfig(
          deriveAgoraChannelName(record.id),
          idToken,
          () => backend.getIdToken(true)
        );
        if (!joinCfg) {
          throw new Error("Could not initialize Agora voice/video token for this call.");
        }
        await controller.joinChannel({
          appId: joinCfg.appId,
          channelName: joinCfg.channelName,
          token: joinCfg.token,
          uid: joinCfg.uid,
        });
      } catch (cause) {
        controller.close();
        rtcRef.current = null;
        setActiveCallId(null);
        setCallConnectionState(null);
        if (createdCallId) {
          void backend.endCall(createdCallId, 0).catch(() => {});
        }
        setCallError(
          cause instanceof Error ? cause.message : "Could not place Agora call. Please try again."
        );
      }
      return;
    }

    setCallEngineLabel("WebRTC");
    const pendingLocalCandidates: RTCIceCandidateInit[] = [];
    const controller = new WebRtcCallController({
      onLocalStream: setLocalStream,
      onRemoteStream: setRemoteStream,
      onConnectionStateChange: setCallConnectionState,
      onIceCandidate: async (cand) => {
        if (createdCallId) {
          await backend.addCallIceCandidate(createdCallId, uid, JSON.stringify(cand));
        } else {
          pendingLocalCandidates.push(cand);
        }
      },
    });
    rtcRef.current = controller;

    try {
      const { warning } = await controller.prepareLocalMedia(callType);
      if (warning) setMediaWarning(warning);

      const offer = await controller.createOfferSdp(callType).catch(() => "");
      const record = await backend.startCall({
        callerUid: uid,
        callerName: myDisplayName,
        callerPhoto: myPhoto,
        calleeUid: target.uid,
        calleeName: target.name,
        calleePhoto: target.photo,
        callType,
        offer,
      });
      createdCallId = record.id;
      setActiveCallId(record.id);
      if (pendingLocalCandidates.length > 0) {
        const queued = pendingLocalCandidates.splice(0, pendingLocalCandidates.length);
        await Promise.all(
          queued.map((cand) =>
            backend.addCallIceCandidate(createdCallId, uid, JSON.stringify(cand)).catch(() => {})
          )
        );
      }
    } catch (cause) {
      controller.close();
      rtcRef.current = null;
      setActiveCallId(null);
      setCallConnectionState(null);
      setCallError(cause instanceof Error ? cause.message : "Could not place call. Please try again.");
    }
  }

  async function handleStartGroupCall(params: {
    groupId?: string;
    groupName: string;
    participantUids: string[];
    callType: CallType;
  }) {
    if (!uid) return;
    const others = params.participantUids.filter((id) => id && id !== uid);
    if (others.length === 0) {
      setCallError("Add at least one other member before starting a group call.");
      return;
    }
    const primaryCallee = others[0];
    setCallError("");
    rtcRef.current?.close();
    setMediaWarning(null);
    setCallConnectionState(null);
    setCallMuted(false);
    setCallVideoOn(params.callType === "video");
    setCallFacingMode("user");

    let createdCallId = "";
    const agoraStatus =
      backend.mode === "firebase"
        ? await fetchAgoraServerStatus()
        : { configured: false, tokenAuthEnabled: false, provider: "agora" as const };

    if (agoraStatus.configured && backend.mode === "firebase") {
      setCallEngineLabel("Agora HD");
      const controller = new AgoraCallController({
        onLocalStream: setLocalStream,
        onRemoteStream: setRemoteStream,
        onConnectionStateChange: setCallConnectionState,
        onRefreshToken: refreshAgoraTokenForChannel,
      });
      rtcRef.current = controller;

      try {
        const { warning } = await controller.prepareLocalMedia(params.callType);
        if (warning) setMediaWarning(warning);

        const record = await backend.startCall({
          callerUid: uid,
          callerName: myDisplayName,
          callerPhoto: myPhoto,
          calleeUid: primaryCallee,
          calleeName: params.groupName,
          calleePhoto: "",
          callType: params.callType,
          offer: "agora_rtc",
          isGroupCall: true,
          groupId: params.groupId,
          groupName: params.groupName,
          extraParticipantUids: others.slice(1),
        });
        createdCallId = record.id;
        setActiveCallId(record.id);

        const idToken = await backend.getIdToken();
        const joinCfg = await fetchAgoraJoinConfig(
          deriveAgoraChannelName(record.id),
          idToken,
          () => backend.getIdToken(true)
        );
        if (!joinCfg) {
          throw new Error("Could not initialize Agora voice/video token for this group call.");
        }
        await controller.joinChannel({
          appId: joinCfg.appId,
          channelName: joinCfg.channelName,
          token: joinCfg.token,
          uid: joinCfg.uid,
        });
      } catch (cause) {
        controller.close();
        rtcRef.current = null;
        setActiveCallId(null);
        setCallConnectionState(null);
        if (createdCallId) {
          void backend.endCall(createdCallId, 0).catch(() => {});
        }
        setCallError(
          cause instanceof Error ? cause.message : "Could not start Agora group call. Please try again."
        );
      }
      return;
    }

    setCallEngineLabel("WebRTC");
    const pendingLocalCandidates: RTCIceCandidateInit[] = [];
    const controller = new WebRtcCallController({
      onLocalStream: setLocalStream,
      onRemoteStream: setRemoteStream,
      onConnectionStateChange: setCallConnectionState,
      onIceCandidate: async (cand) => {
        if (createdCallId) {
          await backend.addCallIceCandidate(createdCallId, uid, JSON.stringify(cand));
        } else {
          pendingLocalCandidates.push(cand);
        }
      },
    });
    rtcRef.current = controller;

    try {
      const { warning } = await controller.prepareLocalMedia(params.callType);
      if (warning) setMediaWarning(warning);

      const offer = await controller.createOfferSdp(params.callType).catch(() => "");
      const record = await backend.startCall({
        callerUid: uid,
        callerName: myDisplayName,
        callerPhoto: myPhoto,
        calleeUid: primaryCallee,
        calleeName: params.groupName,
        calleePhoto: "",
        callType: params.callType,
        offer,
        isGroupCall: true,
        groupId: params.groupId,
        groupName: params.groupName,
        extraParticipantUids: others.slice(1),
      });
      createdCallId = record.id;
      setActiveCallId(record.id);
      if (pendingLocalCandidates.length > 0) {
        const queued = pendingLocalCandidates.splice(0, pendingLocalCandidates.length);
        await Promise.all(
          queued.map((cand) =>
            backend.addCallIceCandidate(createdCallId, uid, JSON.stringify(cand)).catch(() => {})
          )
        );
      }
    } catch (cause) {
      controller.close();
      rtcRef.current = null;
      setActiveCallId(null);
      setCallConnectionState(null);
      setCallError(
        cause instanceof Error ? cause.message : "Could not start group call. Please try again."
      );
    }
  }

  async function handleAcceptIncomingCall() {
    if (!liveCall || !uid) return;
    setCallError("");
    rtcRef.current?.close();
    setMediaWarning(null);
    setCallConnectionState(null);
    setCallMuted(false);
    setCallVideoOn(liveCall.callType === "video");
    setCallFacingMode("user");

    const useAgora =
      liveCall.offer === "agora_rtc" ||
      (backend.mode === "firebase" && !liveCall.offer && (await fetchAgoraServerStatus()).configured);

    if (useAgora) {
      setCallEngineLabel("Agora HD");
      const controller = new AgoraCallController({
        onLocalStream: setLocalStream,
        onRemoteStream: setRemoteStream,
        onConnectionStateChange: setCallConnectionState,
        onRefreshToken: refreshAgoraTokenForChannel,
      });
      rtcRef.current = controller;

      try {
        const { warning } = await controller.prepareLocalMedia(liveCall.callType);
        if (warning) setMediaWarning(warning);

        const idToken = await backend.getIdToken();
        const joinCfg = await fetchAgoraJoinConfig(
          deriveAgoraChannelName(liveCall.id),
          idToken,
          () => backend.getIdToken(true)
        );
        if (!joinCfg) {
          throw new Error(
            "Agora is not configured on this server yet. Add AGORA_APP_ID in server secrets."
          );
        }
        setActiveCallId(liveCall.id);
        await Promise.all([
          backend.answerCall(liveCall.id, "agora_rtc"),
          controller.joinChannel({
            appId: joinCfg.appId,
            channelName: joinCfg.channelName,
            token: joinCfg.token,
            uid: joinCfg.uid,
          }),
        ]);
      } catch (cause) {
        controller.close();
        rtcRef.current = null;
        setCallConnectionState(null);
        setCallError(
          cause instanceof Error ? cause.message : "Could not answer Agora call. Please try again."
        );
      }
      return;
    }

    setCallEngineLabel("WebRTC");
    const controller = new WebRtcCallController({
      onLocalStream: setLocalStream,
      onRemoteStream: setRemoteStream,
      onConnectionStateChange: setCallConnectionState,
      onIceCandidate: async (cand) => {
        await backend.addCallIceCandidate(liveCall.id, uid, JSON.stringify(cand));
      },
    });
    rtcRef.current = controller;

    try {
      const { warning } = await controller.prepareLocalMedia(liveCall.callType);
      if (warning) setMediaWarning(warning);

      const answer = liveCall.offer
        ? await controller
            .acceptOfferAndCreateAnswer(liveCall.offer, liveCall.callType)
            .catch(() => "")
        : "";
      setActiveCallId(liveCall.id);
      await backend.answerCall(liveCall.id, answer);
    } catch (cause) {
      controller.close();
      rtcRef.current = null;
      setCallConnectionState(null);
      setCallError(
        cause instanceof Error ? cause.message : "Could not answer call. Please check permissions."
      );
    }
  }

  async function handleEndCall(durationSec: number) {
    if (!liveCall) return;
    const id = liveCall.id;
    rtcRef.current?.close();
    rtcRef.current = null;
    setActiveCallId(null);
    setCallConnectionState(null);
    try {
      await backend.endCall(id, durationSec);
    } catch {
      // Call already closed locally
    }
  }

  async function handleDeclineCall() {
    if (!liveCall) return;
    const id = liveCall.id;
    rtcRef.current?.close();
    rtcRef.current = null;
    setActiveCallId(null);
    setCallConnectionState(null);
    try {
      await backend.declineCall(id, false);
    } catch {
      // Call already dismissed locally
    }
  }

  async function handleSendInvite(recipientUid: string) {
    if (!uid) return;
    setPairingBusy(true);
    setCoupleError("");
    try {
      await backend.sendInvitation(uid, recipientUid);
    } catch (cause) {
      setCoupleError(cause instanceof Error ? cause.message : "Could not send invitation.");
    } finally {
      setPairingBusy(false);
    }
  }

  async function handleCancelInvite(recipientUid: string) {
    if (!uid) return;
    setPairingBusy(true);
    setCoupleError("");
    try {
      await backend.cancelOutgoingInvitation(uid, recipientUid);
    } catch (cause) {
      setCoupleError(cause instanceof Error ? cause.message : "Could not cancel invitation.");
    } finally {
      setPairingBusy(false);
    }
  }

  async function handleAcceptInvite(senderUid: string) {
    if (!uid) return;
    setPairingBusy(true);
    setCoupleError("");
    try {
      await backend.acceptInvitation(uid, senderUid);
    } catch (cause) {
      setCoupleError(cause instanceof Error ? cause.message : "Could not accept invitation.");
    } finally {
      setPairingBusy(false);
    }
  }

  async function handleDeclineInvite(senderUid: string) {
    if (!uid) return;
    setPairingBusy(true);
    setCoupleError("");
    try {
      await backend.declineInvitation(uid, senderUid);
    } catch (cause) {
      setCoupleError(cause instanceof Error ? cause.message : "Could not decline invitation.");
    } finally {
      setPairingBusy(false);
    }
  }

  async function handleSendSeparation(coupleId: string) {
    if (!uid) return;
    setPairingBusy(true);
    setCoupleError("");
    try {
      await backend.sendSeparationRequest(coupleId, uid);
    } catch (cause) {
      setCoupleError(cause instanceof Error ? cause.message : "Could not send separation request.");
    } finally {
      setPairingBusy(false);
    }
  }

  async function handleApproveSeparation(coupleId: string) {
    if (!uid) return;
    setPairingBusy(true);
    setCoupleError("");
    try {
      await backend.approveSeparationRequest(coupleId, uid);
      setOverlayView("none");
      setActiveTab("partner");
    } catch (cause) {
      setCoupleError(cause instanceof Error ? cause.message : "Could not complete separation.");
    } finally {
      setPairingBusy(false);
    }
  }

  async function handleDeclineSeparation(coupleId: string) {
    if (!uid) return;
    setPairingBusy(true);
    setCoupleError("");
    try {
      await backend.declineSeparationRequest(coupleId, uid);
      setOverlayView("none");
    } catch (cause) {
      setCoupleError(cause instanceof Error ? cause.message : "Could not decline separation request.");
    } finally {
      setPairingBusy(false);
    }
  }

  async function handleCancelSeparation(coupleId: string) {
    setPairingBusy(true);
    setCoupleError("");
    try {
      await backend.cancelSeparationRequest(coupleId);
    } catch (cause) {
      setCoupleError(cause instanceof Error ? cause.message : "Could not cancel separation request.");
    } finally {
      setPairingBusy(false);
    }
  }

  async function handleStartDirectChat(target: DirectoryUser) {
    if (!uid) return;
    const chat = await backend.openOrCreateDirectChat(uid, myDisplayName, myPhoto, target);
    setActiveDirectChatId(chat.id);
    setOverlayView("direct_chat");
  }

  async function handleCreateGroupChat(
    name: string,
    description: string,
    members: DirectoryUser[]
  ) {
    if (!uid) return;
    const created = await backend.createGroupChat({
      creatorUid: uid,
      creatorName: myDisplayName,
      creatorPhoto: myPhoto,
      name,
      description,
      members,
    });
    setActiveGroupId(created.id);
    setOverlayView("group_chat");
  }

  async function handleForwardMessage(
    target: { scope: "partner" | "direct" | "group"; id: string; recipientUid?: string },
    msg: ChatMessage
  ) {
    if (!uid) return;
    const opts: SendMessageOptions = {
      imageUrl: msg.imageUrl,
      audioUrl: msg.audioUrl,
      audioDurationSec: msg.audioDurationSec,
      forwarded: true,
    };
    if (target.scope === "partner" && activeCoupleId) {
      await backend.sendMessage(activeCoupleId, uid, msg.text, opts);
    } else if (target.scope === "direct" && target.recipientUid) {
      await backend.sendDirectMessage(target.id, uid, target.recipientUid, msg.text, opts);
    } else if (target.scope === "group") {
      await backend.sendGroupMessage(target.id, uid, myDisplayName, msg.text, opts);
    }
  }

  const navItems: Array<{
    id: MainTab;
    label: string;
    icon: typeof Heart;
  }> = [
    { id: "chats", label: "Chats", icon: MessageCircle },
    { id: "calls", label: "Calls", icon: Phone },
    { id: "partner", label: "Partner", icon: Heart },
    { id: "profile", label: "Profile", icon: User },
  ];

  const notificationBannerHost = (
    <NotificationBannerHost
      alerts={popupAlerts}
      onOpenAlert={handleOpenPopupAlert}
      onDismissAlert={dismissPopupAlert}
    />
  );

  const callOverlay = (
    <>
      {notificationBannerHost}
      {liveCall ? (
        <Suspense fallback={null}>
          <ActiveCallOverlay
            currentUid={user.uid}
            call={liveCall}
            localStream={localStream}
            remoteStream={remoteStream}
            mediaWarning={mediaWarning}
            connectionState={callConnectionState}
            muted={callMuted}
            videoEnabled={callVideoOn}
            facingMode={callFacingMode}
            engineLabel={callEngineLabel}
            minimized={callMinimized}
            onToggleMinimize={() => setCallMinimized((prev) => !prev)}
            onToggleMute={() => {
              const next = !callMuted;
              setCallMuted(next);
              rtcRef.current?.setMuted(next);
            }}
            onToggleVideo={() => {
              const next = !callVideoOn;
              setCallVideoOn(next);
              rtcRef.current?.setVideoEnabled(next);
            }}
            onSwitchCamera={async () => {
              const nextMode = await rtcRef.current?.switchCamera();
              if (nextMode) setCallFacingMode(nextMode);
            }}
            onAccept={handleAcceptIncomingCall}
            onDecline={handleDeclineCall}
            onEnd={handleEndCall}
          />
        </Suspense>
      ) : callError && overlayView !== "none" ? (
        <div
          role="alert"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[min(92vw,32rem)] rounded-2xl border border-[#FFD1E3] bg-white px-4 py-3 shadow-[0_14px_34px_rgba(227,0,118,0.18)] flex items-start justify-between gap-3"
        >
          <p className="text-xs font-semibold text-[#C4005C] leading-relaxed">{callError}</p>
          <button
            type="button"
            onClick={() => setCallError("")}
            aria-label="Dismiss call error"
            className="text-xs font-bold text-[#6A7282] hover:text-[#101828] shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      ) : null}
    </>
  );

  const premiumModal = (
    <PremiumModal
      open={premiumModalOpen}
      userId={user.uid}
      hasPremium={hasPremium}
      activePlanId={activePlanId}
      entitlement={entitlement}
      complimentaryActive={complimentaryPremium.active}
      complimentaryNeedsVerification={complimentaryPremium.needsEmailVerification}
      allowPreviewSandbox={backend.mode === "test"}
      onGetIdToken={() => backend.getIdToken(true)}
      onVerifiedEntitlement={async (verified) => {
        setEntitlement(verified);
      }}
      onActivateSandboxPlan={backend.mode === "test" ? handleActivatePremium : undefined}
      onCancelSandboxPlan={
        backend.mode === "test" && !entitlement?.active && !complimentaryPremium.active
          ? handleCancelPremium
          : undefined
      }
      onOpenPaymentPolicy={() => setOverlayView("payment_policy")}
      onClose={() => setPremiumModalOpen(false)}
    />
  );

  const peerProfileModal = (
    <PeerProfileModal
      target={peerProfileTarget}
      currentUid={user.uid}
      hasPremium={hasPremium}
      onClose={() => setPeerProfileTarget(null)}
      onOpenPremium={() => setPremiumModalOpen(true)}
      onStartChat={(target) => {
        void handleStartDirectChat(target);
      }}
      onStartCall={(target, callType) => {
        void handleStartCall(
          { uid: target.uid, name: target.name, photo: target.photo },
          callType
        );
      }}
    />
  );

  // Full-screen Partner Chat Thread
  if (overlayView === "partner_chat" && pairing.status === "connected" && activeCoupleId) {
    const partnerPresence = resolvePeerPresence({
      user: directoryUsers.find((u) => u.uid === partnerUid),
      nowMs: presenceNowMs,
      showOnlineStatus: privacySettings.onlineStatus,
      showLastSeen: privacySettings.lastSeen,
    });
    return (
      <>
        <div
          className="h-[100dvh] w-full flex flex-col overflow-hidden jaanify-canvas"
          data-pairing-state={pairing.status}
        >
          <div className="mx-auto w-full max-w-3xl flex-1 min-h-0 flex flex-col bg-[#FFF8FB] lg:shadow-[0_0_40px_-14px_rgba(227,0,118,0.14)]">
            <PartnerChatView
              mode="partner"
              currentUid={user.uid}
              threadTitle={`${myDisplayName} & ${partnerDisplayName}`}
              threadSubtitle={partnerPresence.text}
              peerIsOnline={partnerPresence.isOnline}
              peerName={partnerDisplayName}
              peerPhoto={partnerPhoto}
              messages={partnerMessages}
              error={partnerChatError}
              readReceiptsEnabled={privacySettings.readReceipts}
              forwardTargets={forwardTargets}
              onSendMessage={async (text, opts) => {
                await backend.sendMessage(activeCoupleId, user.uid, text, opts);
              }}
              onReactMessage={(msgId, emoji) =>
                backend.reactToMessage("partner", activeCoupleId, msgId, user.uid, emoji)
              }
              onToggleStarMessage={(msgId, starred) =>
                backend.toggleStarMessage("partner", activeCoupleId, msgId, user.uid, starred)
              }
              onToggleHideMessage={(msgId, hidden) =>
                backend.toggleHideMessage("partner", activeCoupleId, msgId, user.uid, hidden)
              }
              onEditMessage={(msgId, newText) =>
                backend.editMessage("partner", activeCoupleId, msgId, user.uid, newText)
              }
              onDeleteMessage={(msgId, forEveryone) =>
                backend.deleteMessage("partner", activeCoupleId, msgId, user.uid, forEveryone)
              }
              onForwardMessage={handleForwardMessage}
              onStartCall={async (callType) => {
                if (!partnerUid) return;
                await handleStartCall(
                  { uid: partnerUid, name: partnerDisplayName, photo: partnerPhoto },
                  callType
                );
              }}
              onOpenCoupleSpace={() => {
                setOverlayView("none");
                setActiveTab("partner");
              }}
              onOpenSeparation={() => setOverlayView("separation")}
              onBack={() => setOverlayView("none")}
            />
          </div>
        </div>
        {callOverlay}
        {premiumModal}
      </>
    );
  }

  // Full-screen Direct User Chat Thread
  if (overlayView === "direct_chat" && activeDirectChat) {
    const peerUid = activeDirectChat.participants.find((id) => id !== user.uid) ?? "";
    const peerName = activeDirectChat.participantNames[peerUid] || "Jaanify User";
    const peerPhoto = activeDirectChat.participantPhotos[peerUid] || "";
    const peerPresence = resolvePeerPresence({
      user: directoryUsers.find((u) => u.uid === peerUid),
      nowMs: presenceNowMs,
      showOnlineStatus: privacySettings.onlineStatus,
      showLastSeen: privacySettings.lastSeen,
    });

    return (
      <>
        <div
          className="h-[100dvh] w-full flex flex-col overflow-hidden jaanify-canvas"
          data-pairing-state={pairing.status}
        >
          <div className="mx-auto w-full max-w-3xl flex-1 min-h-0 flex flex-col bg-[#FFF8FB] lg:shadow-[0_0_40px_-14px_rgba(227,0,118,0.14)]">
            <PartnerChatView
              mode="direct"
              currentUid={user.uid}
              threadTitle={peerName}
              threadSubtitle={peerPresence.text}
              peerIsOnline={peerPresence.isOnline}
              peerName={peerName}
              peerPhoto={peerPhoto}
              messages={directMessages}
              error={directChatError}
              isArchived={activeDirectChat.archivedBy.includes(user.uid)}
              isLocked={activeDirectChat.lockedBy.includes(user.uid)}
              isHidden={(activeDirectChat.hiddenBy ?? []).includes(user.uid)}
              isMuted={(activeDirectChat.mutedBy ?? []).includes(user.uid)}
              isPinned={(activeDirectChat.pinnedBy ?? []).includes(user.uid)}
              readReceiptsEnabled={privacySettings.readReceipts}
              forwardTargets={forwardTargets}
              onSendMessage={async (text, opts) => {
                await backend.sendDirectMessage(
                  activeDirectChat.id,
                  user.uid,
                  peerUid,
                  text,
                  opts
                );
              }}
              onReactMessage={(msgId, emoji) =>
                backend.reactToMessage("direct", activeDirectChat.id, msgId, user.uid, emoji)
              }
              onToggleStarMessage={(msgId, starred) =>
                backend.toggleStarMessage("direct", activeDirectChat.id, msgId, user.uid, starred)
              }
              onToggleHideMessage={(msgId, hidden) =>
                backend.toggleHideMessage("direct", activeDirectChat.id, msgId, user.uid, hidden)
              }
              onEditMessage={(msgId, newText) =>
                backend.editMessage("direct", activeDirectChat.id, msgId, user.uid, newText)
              }
              onDeleteMessage={(msgId, forEveryone) =>
                backend.deleteMessage("direct", activeDirectChat.id, msgId, user.uid, forEveryone)
              }
              onForwardMessage={handleForwardMessage}
              onStartCall={async (callType) => {
                await handleStartCall({ uid: peerUid, name: peerName, photo: peerPhoto }, callType);
              }}
              onToggleFlag={(field: ChatFlagField, enabled: boolean) =>
                backend.toggleDirectChatFlag(activeDirectChat.id, user.uid, field, enabled)
              }
              onViewPeerProfile={() =>
                handleViewMemberProfileByUid(peerUid, peerName, peerPhoto)
              }
              onBack={() => {
                setOverlayView("none");
                setActiveDirectChatId(null);
              }}
            />
          </div>
        </div>
        {callOverlay}
        {peerProfileModal}
        {premiumModal}
      </>
    );
  }

  // Full-screen WhatsApp Group Chat Thread
  if (overlayView === "group_chat" && activeGroup) {
    return (
      <>
        <div
          className="h-[100dvh] w-full flex flex-col overflow-hidden jaanify-canvas"
          data-pairing-state={pairing.status}
        >
          <div className="mx-auto w-full max-w-3xl flex-1 min-h-0 flex flex-col bg-[#FFF8FB] lg:shadow-[0_0_40px_-14px_rgba(227,0,118,0.14)]">
            <PartnerChatView
              mode="group"
              currentUid={user.uid}
              threadTitle={activeGroup.name}
              threadSubtitle={`${activeGroup.memberUids.length} members · tap for group info`}
              peerName={activeGroup.name}
              peerPhoto={activeGroup.photo}
              messages={groupMessages}
              error={groupChatError}
              isArchived={activeGroup.archivedBy.includes(user.uid)}
              isLocked={activeGroup.lockedBy.includes(user.uid)}
              isHidden={(activeGroup.hiddenBy ?? []).includes(user.uid)}
              isMuted={(activeGroup.mutedBy ?? []).includes(user.uid)}
              isPinned={(activeGroup.pinnedBy ?? []).includes(user.uid)}
              readReceiptsEnabled={privacySettings.readReceipts}
              group={activeGroup}
              forwardTargets={forwardTargets}
              onSendMessage={async (text, opts) => {
                await backend.sendGroupMessage(
                  activeGroup.id,
                  user.uid,
                  myDisplayName,
                  text,
                  opts
                );
              }}
              onReactMessage={(msgId, emoji) =>
                backend.reactToMessage("group", activeGroup.id, msgId, user.uid, emoji)
              }
              onToggleStarMessage={(msgId, starred) =>
                backend.toggleStarMessage("group", activeGroup.id, msgId, user.uid, starred)
              }
              onToggleHideMessage={(msgId, hidden) =>
                backend.toggleHideMessage("group", activeGroup.id, msgId, user.uid, hidden)
              }
              onEditMessage={(msgId, newText) =>
                backend.editMessage("group", activeGroup.id, msgId, user.uid, newText)
              }
              onDeleteMessage={(msgId, forEveryone) =>
                backend.deleteMessage("group", activeGroup.id, msgId, user.uid, forEveryone)
              }
              onForwardMessage={handleForwardMessage}
              onStartCall={async (callType) => {
                await handleStartGroupCall({
                  groupId: activeGroup.id,
                  groupName: activeGroup.name,
                  participantUids: activeGroup.memberUids.filter((id) => id !== user.uid),
                  callType,
                });
              }}
              onToggleFlag={(field: ChatFlagField, enabled: boolean) =>
                backend.toggleGroupFlag(activeGroup.id, user.uid, field, enabled)
              }
              onAddGroupMember={(member) => backend.addGroupMember(activeGroup.id, member)}
              onLeaveGroup={async () => {
                await backend.leaveGroupChat(activeGroup.id, user.uid);
                setOverlayView("none");
                setActiveGroupId(null);
              }}
              onSearchUsers={(q) => backend.searchUsers(q, user.uid)}
              onViewMemberProfile={(memberUid) =>
                handleViewMemberProfileByUid(
                  memberUid,
                  activeGroup.memberNames[memberUid] || "Member",
                  activeGroup.memberPhotos[memberUid] || ""
                )
              }
              savedContacts={savedContacts}
              existingChatPeerUids={
                new Set(
                  directChats
                    .map((c) => c.participants.find((id) => id !== user.uid) ?? "")
                    .filter(Boolean)
                )
              }
              partnerUid={partnerUid}
              onBack={() => {
                setOverlayView("none");
                setActiveGroupId(null);
              }}
            />
          </div>
        </div>
        {callOverlay}
        {peerProfileModal}
        {premiumModal}
      </>
    );
  }

  // Full-screen Message Yourself Thread
  if (overlayView === "self_chat") {
    return (
      <>
        <div
          className="h-[100dvh] w-full flex flex-col overflow-hidden jaanify-canvas"
          data-pairing-state={pairing.status}
        >
          <div className="mx-auto w-full max-w-3xl flex-1 min-h-0 flex flex-col bg-[#FFF8FB] lg:shadow-[0_0_40px_-14px_rgba(227,0,118,0.14)]">
            <PartnerChatView
              mode="self"
              currentUid={user.uid}
              threadTitle="Message yourself"
              threadSubtitle="Personal notes & files"
              peerName={myDisplayName}
              peerPhoto={myPhoto}
              messages={selfMessages}
              error=""
              forwardTargets={forwardTargets}
              onSendMessage={async (text, opts) => {
                await backend.sendSelfMessage(user.uid, text, opts);
              }}
              onReactMessage={(msgId, emoji) =>
                backend.reactToMessage("self", user.uid, msgId, user.uid, emoji)
              }
              onToggleStarMessage={(msgId, starred) =>
                backend.toggleStarMessage("self", user.uid, msgId, user.uid, starred)
              }
              onToggleHideMessage={(msgId, hidden) =>
                backend.toggleHideMessage("self", user.uid, msgId, user.uid, hidden)
              }
              onEditMessage={(msgId, newText) =>
                backend.editMessage("self", user.uid, msgId, user.uid, newText)
              }
              onDeleteMessage={(msgId, forEveryone) =>
                backend.deleteMessage("self", user.uid, msgId, user.uid, forEveryone)
              }
              onForwardMessage={handleForwardMessage}
              onBack={() => setOverlayView("none")}
            />
          </div>
        </div>
        {callOverlay}
        {premiumModal}
      </>
    );
  }

  // Full-screen Mutual Consent Separation Request screen
  if (overlayView === "separation" && pairing.status === "connected") {
    return (
      <>
        <SeparationView
          coupleId={pairing.couple.id}
          currentUid={user.uid}
          myName={myDisplayName}
          partnerName={partnerDisplayName}
          ownProfile={ownProfile}
          partnerProfile={partnerProfile}
          separationRequest={separationRequest}
          busy={pairingBusy}
          error={coupleError}
          onSendRequest={handleSendSeparation}
          onApproveRequest={handleApproveSeparation}
          onDeclineRequest={handleDeclineSeparation}
          onCancelRequest={handleCancelSeparation}
          onCancel={() => setOverlayView("none")}
        />
        {callOverlay}
        {premiumModal}
      </>
    );
  }

  // Full-screen Trust & Verification Hub (Email, Phone SMS & Admin-reviewed KYC)
  if (overlayView === "verification") {
    return (
      <>
        <VerificationView
          user={user}
          verification={verification}
          onGetCustomVerificationConfig={() => backend.getCustomVerificationConfig()}
          onSendEmailVerification={() => backend.sendEmailVerificationLink()}
          onSendEmailOtp={(email) => backend.sendEmailVerificationOtp(email)}
          onConfirmEmailOtp={(code, email) => backend.confirmEmailVerificationOtp(code, email)}
          onSendCustomPhoneOtp={(e164Phone) => backend.sendCustomPhoneOtp(e164Phone)}
          onConfirmCustomPhoneOtp={(e164Phone, code) =>
            backend.confirmCustomPhoneOtp(e164Phone, code)
          }
          onRefreshAuthUser={() => backend.refreshAuthUser()}
          onLinkEmailPassword={(nextEmail, nextPassword) =>
            backend.linkOptionalEmailPassword(nextEmail, nextPassword)
          }
          onLinkGoogle={() => backend.linkGoogleAccount()}
          onStartLinkPhone={(e164Phone, containerId) =>
            backend.startLinkPhoneNumber(e164Phone, containerId)
          }
          onConfirmLinkPhone={(vid, code) => backend.confirmLinkPhoneNumber(vid, code)}
          onSubmitVerification={(docType, idImg, selfieImg) =>
            backend.submitVerification(user.uid, docType, idImg, selfieImg, {
              name: myDisplayName,
              email: user.email,
              phone: user.phoneNumber || ownProfile?.phone || "",
              emailVerified: user.emailVerified,
              phoneVerified: Boolean(user.phoneNumber),
            })
          }
          onBack={() => setOverlayView("none")}
        />
        {callOverlay}
        {premiumModal}
      </>
    );
  }

  // Full-screen Admin KYC Verification Console
  if (overlayView === "admin_verification" && adminStatus.isAdmin) {
    return (
      <>
        <AdminVerificationView
          records={allVerifications}
          error={adminQueueError}
          reviewerEmail={user.email}
          onReview={async (targetUid, decision, reviewNote) => {
            if (backend.mode === "firebase") {
              const token = await backend.getIdToken();
              if (!token) {
                throw new Error("Please sign in again before reviewing KYC submissions.");
              }
              let resp = await fetch(resolveApiUrl("/api/admin/verifications/review"), {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ targetUid, decision, reviewNote }),
              });
              if (resp.status === 401) {
                const freshToken = await backend.getIdToken(true);
                if (freshToken) {
                  resp = await fetch(resolveApiUrl("/api/admin/verifications/review"), {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${freshToken}`,
                    },
                    body: JSON.stringify({ targetUid, decision, reviewNote }),
                  });
                }
              }
              const payload = (await resp.json().catch(() => ({}))) as { error?: string };
              if (!resp.ok) {
                throw new Error(payload.error || "Admin verification authorization failed.");
              }
            }
            await backend.reviewVerification(targetUid, decision, reviewNote, user.email);
          }}
          onBack={() => setOverlayView("settings")}
        />
        {callOverlay}
        {premiumModal}
      </>
    );
  }

  // Aggregated Starred Messages from all loaded threads
  const starredItems: Array<{ source: string; msg: ChatMessage }> = [
    ...(partnerMessages ?? [])
      .filter((m) => (m.starredBy ?? []).includes(user.uid) && !m.deletedForEveryone)
      .map((msg) => ({ source: `${myDisplayName} & ${partnerDisplayName}`, msg })),
    ...selfMessages
      .filter((m) => (m.starredBy ?? []).includes(user.uid) && !m.deletedForEveryone)
      .map((msg) => ({ source: "Message yourself", msg })),
    ...Object.entries(directMessagesByChatId).flatMap(([chatId, msgs]) => {
      const chat = directChats.find((c) => c.id === chatId);
      const otherId = chat?.participants.find((id) => id !== user.uid) ?? "";
      const label = (otherId && chat?.participantNames[otherId]) || "Direct Chat";
      return msgs
        .filter((m) => (m.starredBy ?? []).includes(user.uid) && !m.deletedForEveryone)
        .map((msg) => ({ source: label, msg }));
    }),
    ...Object.entries(groupMessagesByGroupId).flatMap(([groupId, msgs]) => {
      const grp = groupChats.find((g) => g.id === groupId);
      const label = grp?.name || "Group Chat";
      return msgs
        .filter((m) => (m.starredBy ?? []).includes(user.uid) && !m.deletedForEveryone)
        .map((msg) => ({ source: label, msg }));
    }),
  ];

  const contactsCount =
    directChats.length + groupChats.length + (pairing.status === "connected" ? 1 : 0);

  return (
    <div
      className="h-[100dvh] w-full flex flex-col overflow-hidden jaanify-canvas text-[#101828]"
      data-pairing-state={pairing.status}
    >
      <main className="flex-1 min-h-0 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl min-h-full">
          {overlayView === "notifications" ? (
            <NotificationsView
              currentUid={user.uid}
              pairing={pairing}
              calls={calls}
              separationRequest={separationRequest}
              verification={verification}
              reminders={reminders}
              busy={pairingBusy}
              onBack={() => setOverlayView("none")}
              onAcceptInvite={handleAcceptInvite}
              onDeclineInvite={handleDeclineInvite}
              onOpenPartnerHub={() => {
                setOverlayView("none");
                setActiveTab("partner");
              }}
              onOpenCalls={() => {
                setOverlayView("none");
                setActiveTab("calls");
              }}
              onOpenSeparation={() => setOverlayView("separation")}
              onOpenReminders={() => {
                if (!hasPremium) {
                  setPremiumModalOpen(true);
                  return;
                }
                setOverlayView("reminders");
              }}
              onOpenVerification={() => setOverlayView("verification")}
            />
          ) : overlayView === "settings" ? (
            <SettingsView
              user={user}
              profile={ownProfile}
              activeCoupleId={activeCoupleId}
              hasPremium={hasPremium}
              privacySettings={privacySettings}
              isAdmin={adminStatus.isAdmin}
              adminNeedsEmailVerification={adminStatus.needsEmailVerification}
              pendingKycCount={allVerifications.filter((r) => r.status === "pending").length}
              initialPanel={settingsInitialPanel}
              onSaveProfile={(next) => backend.saveProfile(user.uid, next)}
              onSavePrivacySettings={(next) => backend.savePrivacySettings(user.uid, next)}
              onLinkEmailPassword={(nextEmail, nextPass) =>
                backend.linkOptionalEmailPassword(nextEmail, nextPass)
              }
              onDeleteAccount={(currentPassword) =>
                backend.deleteAccount(user.uid, currentPassword, activeCoupleId)
              }
              onBack={() => setOverlayView("none")}
              onOpenPrivacyPolicy={() => {
                setOverlayView("none");
                setProfileSubTab("privacy");
                setActiveTab("profile");
              }}
              onOpenReminders={() => {
                if (!hasPremium) {
                  setPremiumModalOpen(true);
                  return;
                }
                setOverlayView("reminders");
              }}
              onOpenPreferences={() => {
                setOverlayView("none");
                setProfileSubTab("preferences");
                setActiveTab("profile");
              }}
              onOpenVerification={() => setOverlayView("verification")}
              onOpenAdminVerification={() => setOverlayView("admin_verification")}
              onOpenHelpCenter={() => {
                setOverlayView("none");
                setProfileSubTab("support");
                setActiveTab("profile");
              }}
              onOpenPremium={() => setPremiumModalOpen(true)}
              onOpenPaymentPolicy={() => setOverlayView("payment_policy")}
              onOpenTermsOfService={() => navigatePublicRoute("terms_of_service")}
              onOpenFullPrivacyPolicy={() => navigatePublicRoute("privacy_policy")}
              onOpenStarredMessages={() => setOverlayView("starred")}
              onTestNotification={handleSendTestPopup}
              onLogout={async () => {
                await backend.syncDirectoryProfile(user.uid, { online: false }).catch(() => {});
                await backend.logout();
              }}
            />
          ) : overlayView === "payment_policy" ? (
            <PaymentPolicyView onBack={() => setOverlayView("none")} />
          ) : overlayView === "starred" ? (
            <div className="px-4 sm:px-6 pt-3.5 pb-6 space-y-4">
              <header className="flex items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => setOverlayView("none")}
                  aria-label="Back"
                  className="h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <div>
                  <h1 className="text-[22px] font-extrabold tracking-tight text-[#101828]">
                    Starred Messages
                  </h1>
                  <p className="text-xs text-[#6A7282]">Bookmarked messages across your chats</p>
                </div>
              </header>

              {starredItems.length === 0 ? (
                <div className="jaanify-card rounded-[24px] p-7 text-center space-y-2">
                  <div className="mx-auto h-12 w-12 rounded-full bg-[#FFF0F7] text-[#E30076] flex items-center justify-center">
                    <Star className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="text-sm font-extrabold text-[#101828]">No starred messages yet</p>
                  <p className="text-xs text-[#6A7282]">
                    Tap the options button next to any message in a chat or group and choose Star
                    Message.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {starredItems.map(({ source, msg }) => (
                    <article
                      key={`${source}-${msg.id}`}
                      className="jaanify-card rounded-2xl p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-extrabold text-[#C4005C]">{source}</span>
                        <span className="inline-flex items-center gap-1 text-[#6A7282]">
                          <Star
                            className="h-3.5 w-3.5 text-[#E30076] fill-[#E30076]"
                            aria-hidden="true"
                          />
                          Starred
                        </span>
                      </div>
                      <p className="text-sm text-[#101828] leading-relaxed">
                        {msg.text || (msg.audioUrl ? "🎤 Voice note" : "📷 Shared photo")}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          ) : overlayView === "reminders" ? (
            <div className="space-y-1">
              <div className="px-4 sm:px-6 pt-3.5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setOverlayView("none")}
                  aria-label="Back"
                  className="h-10 w-10 rounded-full bg-white shadow-sm text-[#E30076] flex items-center justify-center cursor-pointer"
                >
                  <ArrowLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <span className="text-sm font-bold text-[#6A7282]">Back</span>
              </div>
              <RemindersView
                reminders={reminders}
                error={remindersError}
                onCreateReminder={(payload) => backend.createReminder(user.uid, payload)}
                onUpdateReminder={(id, expectedMs, changes) =>
                  backend.updateReminder(user.uid, id, expectedMs, changes)
                }
                onDeleteReminder={(id) => backend.deleteReminder(user.uid, id)}
              />
            </div>
          ) : (
            <>
              {activeTab === "chats" && (
                <ChatsHomeView
                  currentUid={user.uid}
                  currentUserName={user.displayName}
                  ownProfile={ownProfile}
                  partnerProfile={partnerProfile}
                  pairing={pairing}
                  separationRequest={separationRequest}
                  verification={verification}
                  partnerMessages={partnerMessages}
                  selfMessages={selfMessages}
                  directChats={directChats}
                  groupChats={groupChats}
                  liveDirectoryUsers={directoryUsers}
                  presenceNowMs={presenceNowMs}
                  onlineStatusEnabled={privacySettings.onlineStatus}
                  savedContacts={savedContacts}
                  chatLockPin={privacySettings.chatLockPin}
                  alertCount={totalAlerts}
                  onImportContacts={handleImportContacts}
                  onViewUserProfile={(target) => setPeerProfileTarget(target)}
                  onSearchUsers={(q) => backend.searchUsers(q, user.uid)}
                  onStartDirectChat={handleStartDirectChat}
                  onCreateGroupChat={handleCreateGroupChat}
                  onOpenDirectChat={(chat) => {
                    setActiveDirectChatId(chat.id);
                    setOverlayView("direct_chat");
                  }}
                  onOpenGroupChat={(group) => {
                    setActiveGroupId(group.id);
                    setOverlayView("group_chat");
                  }}
                  onOpenSelfChat={() => setOverlayView("self_chat")}
                  onOpenPartnerChat={() => setOverlayView("partner_chat")}
                  onOpenPartnerHub={() => setActiveTab("partner")}
                  onOpenSeparation={() => setOverlayView("separation")}
                  onOpenVerification={() => setOverlayView("verification")}
                  onOpenNotifications={() => setOverlayView("notifications")}
                  onOpenSettings={() => openSettings("root")}
                  onOpenStarredMessages={() => setOverlayView("starred")}
                />
              )}

              {activeTab === "calls" && (
                <CallsView
                  currentUid={user.uid}
                  calls={calls}
                  groupChats={groupChats}
                  liveDirectoryUsers={directoryUsers}
                  savedContacts={savedContacts}
                  existingChatPeerUids={
                    new Set(
                      directChats
                        .map((c) => c.participants.find((id) => id !== user.uid) ?? "")
                        .filter(Boolean)
                    )
                  }
                  callError={callError}
                  onClearCallError={() => setCallError("")}
                  alertCount={totalAlerts}
                  partnerContact={
                    pairing.status === "connected" && partnerUid
                      ? { uid: partnerUid, name: partnerDisplayName, photo: partnerPhoto }
                      : null
                  }
                  onImportContacts={handleImportContacts}
                  onStartCall={handleStartCall}
                  onStartGroupCall={handleStartGroupCall}
                  onSearchUsers={(q) => backend.searchUsers(q, user.uid)}
                  onOpenNotifications={() => setOverlayView("notifications")}
                  onOpenSettings={() => openSettings("root")}
                />
              )}

              {activeTab === "partner" && (
                <CoupleSpaceView
                  currentUid={user.uid}
                  pairing={pairing}
                  ownProfile={ownProfile}
                  partnerProfile={partnerProfile}
                  entriesBySection={entriesBySection}
                  favorites={favorites}
                  remindersCount={upcomingRemindersCount}
                  busy={pairingBusy}
                  error={coupleError}
                  hasPremium={hasPremium}
                  onOpenPremium={() => setPremiumModalOpen(true)}
                  onSendInvite={handleSendInvite}
                  onCancelInvite={handleCancelInvite}
                  onAcceptInvite={handleAcceptInvite}
                  onDeclineInvite={handleDeclineInvite}
                  onSearchUsers={(q) => backend.searchUsers(q, user.uid)}
                  onOpenSeparation={() => setOverlayView("separation")}
                  onCreateEntry={async (section, payload) => {
                    if (!activeCoupleId) return;
                    await backend.createCoupleEntry(activeCoupleId, section, user.uid, payload);
                  }}
                  onUpdateEntry={async (section, entryId, expectedUpdatedAtMs, changes) => {
                    if (!activeCoupleId) return;
                    await backend.updateCoupleEntry(
                      activeCoupleId,
                      section,
                      entryId,
                      expectedUpdatedAtMs,
                      changes
                    );
                  }}
                  onDeleteEntry={async (section, entryId) => {
                    if (!activeCoupleId) return;
                    await backend.deleteCoupleEntry(activeCoupleId, section, entryId);
                  }}
                  onToggleFavoriteNote={async (noteId, isFav) => {
                    if (!activeCoupleId) return;
                    await backend.toggleFavoriteNote(user.uid, activeCoupleId, noteId, isFav);
                  }}
                  onOpenReminders={() => {
                    if (!hasPremium) {
                      setPremiumModalOpen(true);
                      return;
                    }
                    setOverlayView("reminders");
                  }}
                  onOpenProfile={(sub = "profile") => {
                    if (sub === "profile") {
                      openSettings("edit_profile");
                      return;
                    }
                    setProfileSubTab(sub);
                    setActiveTab("profile");
                  }}
                />
              )}

              {activeTab === "profile" && (
                <ProfileSettingsView
                  user={user}
                  profile={ownProfile}
                  partnerProfile={partnerProfile}
                  pairing={pairing}
                  verification={verification}
                  privacySettings={privacySettings}
                  hasPremium={hasPremium}
                  contactsCount={contactsCount}
                  remindersCount={upcomingRemindersCount}
                  activeCoupleId={activeCoupleId}
                  initialSubTab={profileSubTab}
                  onBack={() => setActiveTab("chats")}
                  onOpenSettings={(panel = "root") => openSettings(panel)}
                  onOpenPartnerHub={() => setActiveTab("partner")}
                  onOpenVerification={() => setOverlayView("verification")}
                  onOpenPremium={() => setPremiumModalOpen(true)}
                  onSaveProfile={(next) => backend.saveProfile(user.uid, next)}
                  onSubmitSupport={(category, subject, message) =>
                    backend.submitSupportTicket(user.uid, category, subject, message)
                  }
                  onLogout={async () => {
                    await backend.syncDirectoryProfile(user.uid, { online: false }).catch(() => {});
                    await backend.logout();
                  }}
                />
              )}
            </>
          )}
        </div>
      </main>

      {/* Crisp Pure-White 4-Tab Bottom Navigation Bar */}
      {overlayView === "none" && (
        <nav
          aria-label="Main navigation"
          className="shrink-0 bg-white border-t border-pink-100/80 pb-safe z-30"
        >
          <div className="mx-auto max-w-md grid grid-cols-4 h-[62px]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    setOverlayView("none");
                    if (item.id === "profile") setProfileSubTab("profile");
                    setActiveTab(item.id);
                  }}
                  className={`min-h-[48px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                    active ? "text-[#E30076]" : "text-[#4B5563] hover:text-[#101828]"
                  }`}
                >
                  <Icon
                    className={`h-[22px] w-[22px] ${active ? "stroke-[2.3]" : "stroke-[1.9]"}`}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-[11px] leading-none whitespace-nowrap ${
                      active ? "font-bold" : "font-semibold"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
      {callOverlay}
      {peerProfileModal}
      {premiumModal}
      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <Suspense
        fallback={
          <main className="min-h-[100dvh] jaanify-canvas flex items-center justify-center p-6">
            <div className="jaanify-card rounded-[24px] px-7 py-5 flex flex-col items-center gap-2.5 text-center">
              <div className="h-12 w-12 rounded-[14px] overflow-hidden shadow-[0_6px_18px_rgba(227,0,118,0.24)]">
                <img
                  src="/assets/aistudio/WhatsApp_Image_2026-12-10_at_3.14.19_PM_19dccda3.jpeg"
                  alt="Jaanify"
                  className="h-full w-full object-cover scale-[1.06]"
                />
              </div>
              <p className="text-sm font-bold text-[#E30076]">Opening Jaanify…</p>
            </div>
          </main>
        }
      >
        <JaanifyShell />
      </Suspense>
    </ErrorBoundary>
  );
}
