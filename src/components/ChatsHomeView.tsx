import { useState } from "react";
import {
  Archive,
  BadgeCheck,
  Bell,
  BellOff,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  EyeOff,
  Heart,
  Lock,
  MessageSquarePlus,
  Pin,
  Search,
  Settings,
  ShieldCheck,
  Star,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  isDirectoryUserSavedContact,
  matchDirectoryUserByQuery,
  resolveDirectoryPickerList,
  sortChatThreadsWhatsAppStyle,
  type SavedMobileContact,
} from "../couple/contacts";
import {
  validateGroupName,
  type ChatMessage,
  type CoupleProfile,
  type DirectChat,
  type DirectoryUser,
  type GroupChat,
  type PairingState,
  type PartnerMessage,
  type SeparationRequest,
  type VerificationRecord,
} from "../couple/model";
import { isUserEffectivelyOnline } from "../couple/presence";
import { UserAvatar } from "./UserAvatar";

interface ChatsHomeViewProps {
  currentUid: string;
  currentUserName: string;
  ownProfile: CoupleProfile | null;
  partnerProfile: CoupleProfile | null;
  pairing: PairingState;
  separationRequest: SeparationRequest | null;
  verification: VerificationRecord | null;
  partnerMessages: PartnerMessage[] | undefined;
  selfMessages: ChatMessage[];
  directChats: DirectChat[];
  groupChats: GroupChat[];
  liveDirectoryUsers?: DirectoryUser[];
  presenceNowMs?: number;
  onlineStatusEnabled?: boolean;
  savedContacts: SavedMobileContact[];
  chatLockPin: string;
  alertCount: number;
  onImportContacts: (incoming: SavedMobileContact[]) => void;
  onViewUserProfile: (target: DirectoryUser) => void;
  onSearchUsers: (queryText: string) => Promise<DirectoryUser[]>;
  onStartDirectChat: (target: DirectoryUser) => Promise<void>;
  onCreateGroupChat: (name: string, description: string, members: DirectoryUser[]) => Promise<void>;
  onOpenDirectChat: (chat: DirectChat) => void;
  onOpenGroupChat: (group: GroupChat) => void;
  onOpenSelfChat: () => void;
  onOpenPartnerChat: () => void;
  onOpenPartnerHub: () => void;
  onOpenSeparation: () => void;
  onOpenVerification: () => void;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  onOpenStarredMessages: () => void;
}

function formatPreviewTime(ms: number | null): string {
  if (!ms) return "";
  const date = new Date(ms);
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return "Yesterday";
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

type UnifiedThread =
  | { kind: "direct"; chat: DirectChat; pinned: boolean; lastAtMs: number }
  | { kind: "group"; group: GroupChat; pinned: boolean; lastAtMs: number }
  | { kind: "self"; pinned: boolean; lastAtMs: number };

export function ChatsHomeView({
  currentUid,
  currentUserName,
  ownProfile,
  partnerProfile,
  pairing,
  separationRequest,
  verification,
  partnerMessages,
  selfMessages,
  directChats,
  groupChats,
  liveDirectoryUsers,
  presenceNowMs,
  onlineStatusEnabled = true,
  savedContacts,
  chatLockPin,
  alertCount,
  onImportContacts,
  onViewUserProfile,
  onSearchUsers,
  onStartDirectChat,
  onCreateGroupChat,
  onOpenDirectChat,
  onOpenGroupChat,
  onOpenSelfChat,
  onOpenPartnerChat,
  onOpenPartnerHub,
  onOpenSeparation,
  onOpenVerification,
  onOpenNotifications,
  onOpenSettings,
  onOpenStarredMessages,
}: ChatsHomeViewProps) {
  const [partnerCardExpanded, setPartnerCardExpanded] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewFilter, setViewFilter] = useState<"all" | "groups" | "archived" | "locked">("all");
  const [brandFailed, setBrandFailed] = useState(false);

  // PIN unlock state for Locked/Hidden chats when a 4-digit Secret PIN is configured
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [pinEntry, setPinEntry] = useState("");
  const [pinError, setPinError] = useState("");

  // + New Chat / + New Group modal
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [modalTab, setModalTab] = useState<"chat" | "group">("chat");
  const [directoryQuery, setDirectoryQuery] = useState("");
  const [directoryUsers, setDirectoryUsers] = useState<DirectoryUser[]>([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [selectedGroupMembers, setSelectedGroupMembers] = useState<DirectoryUser[]>([]);
  const [groupBusy, setGroupBusy] = useState(false);
  const [groupError, setGroupError] = useState("");

  const myName = ownProfile?.name?.trim() || currentUserName || "You";
  const partnerName =
    partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : "Your Partner";
  const nowMs = presenceNowMs ?? Date.now();
  const directoryByUid = new Map<string, DirectoryUser>();
  for (const u of liveDirectoryUsers ?? []) {
    directoryByUid.set(u.uid, u);
  }
  const partnerIsOnline =
    pairing.status === "connected" &&
    isUserEffectivelyOnline(directoryByUid.get(pairing.partnerUid), nowMs);

  const latestPartnerMsg =
    partnerMessages && partnerMessages.length > 0
      ? partnerMessages[partnerMessages.length - 1]
      : null;
  const latestSelfMsg =
    selfMessages.length > 0 ? selfMessages[selfMessages.length - 1] : null;

  const isDirectArchived = (c: DirectChat) => c.archivedBy.includes(currentUid);
  const isDirectHiddenOrLocked = (c: DirectChat) =>
    c.lockedBy.includes(currentUid) || (c.hiddenBy ?? []).includes(currentUid);
  const isGroupArchived = (g: GroupChat) => g.archivedBy.includes(currentUid);
  const isGroupHiddenOrLocked = (g: GroupChat) =>
    g.lockedBy.includes(currentUid) || (g.hiddenBy ?? []).includes(currentUid);

  const archivedCount =
    directChats.filter(isDirectArchived).length + groupChats.filter(isGroupArchived).length;
  const lockedCount =
    directChats.filter(isDirectHiddenOrLocked).length +
    groupChats.filter(isGroupHiddenOrLocked).length;
  const activeGroupCount = groupChats.filter(
    (g) => !isGroupArchived(g) && !isGroupHiddenOrLocked(g)
  ).length;

  const queryText = searchQuery.trim().toLowerCase();

  const needsPinUnlock = viewFilter === "locked" && Boolean(chatLockPin) && !pinUnlocked;

  const visibleThreads: UnifiedThread[] = [];

  if (!needsPinUnlock) {
    for (const chat of directChats) {
      if (viewFilter === "groups") continue;
      const archived = isDirectArchived(chat);
      const lockedOrHidden = isDirectHiddenOrLocked(chat);
      if (viewFilter === "archived" && !archived) continue;
      if (viewFilter === "locked" && !lockedOrHidden) continue;
      if (viewFilter === "all" && (archived || lockedOrHidden)) continue;

      const peerUid = chat.participants.find((id) => id !== currentUid) ?? "";
      const peerName = chat.participantNames[peerUid] || "Jaanify User";
      if (
        queryText &&
        !peerName.toLowerCase().includes(queryText) &&
        !chat.lastMessageText.toLowerCase().includes(queryText)
      ) {
        continue;
      }
      visibleThreads.push({
        kind: "direct",
        chat,
        pinned: (chat.pinnedBy ?? []).includes(currentUid),
        lastAtMs: chat.lastMessageAtMs ?? 0,
      });
    }

    for (const group of groupChats) {
      const archived = isGroupArchived(group);
      const lockedOrHidden = isGroupHiddenOrLocked(group);
      if (viewFilter === "archived" && !archived) continue;
      if (viewFilter === "locked" && !lockedOrHidden) continue;
      if ((viewFilter === "all" || viewFilter === "groups") && (archived || lockedOrHidden)) continue;

      if (
        queryText &&
        !group.name.toLowerCase().includes(queryText) &&
        !group.lastMessageText.toLowerCase().includes(queryText)
      ) {
        continue;
      }
      visibleThreads.push({
        kind: "group",
        group,
        pinned: (group.pinnedBy ?? []).includes(currentUid),
        lastAtMs: group.lastMessageAtMs ?? group.createdAtMs ?? 0,
      });
    }
  }

  const matchesSelf =
    viewFilter === "all" &&
    (!queryText ||
      "message yourself personal notes files".includes(queryText) ||
      (latestSelfMsg?.text.toLowerCase().includes(queryText) ?? false));

  if (!needsPinUnlock && matchesSelf) {
    visibleThreads.push({
      kind: "self",
      pinned: false,
      lastAtMs: latestSelfMsg?.createdAtMs ?? 0,
    });
  }

  const orderedThreads = sortChatThreadsWhatsAppStyle(visibleThreads);

  const partnerThreadTitle =
    pairing.status === "connected" ? `${myName} & ${partnerName}` : "Partner Chat";
  const matchesPartner =
    viewFilter === "all" &&
    (!queryText ||
      partnerThreadTitle.toLowerCase().includes(queryText) ||
      (latestPartnerMsg?.text.toLowerCase().includes(queryText) ?? false));

  const matchesSystem =
    viewFilter === "all" &&
    (!queryText || "system kyc verification".includes(queryText));

  const hasIncomingSeparation =
    separationRequest?.status === "pending" && separationRequest.requestedBy !== currentUid;

  const connectedPartnerUid = pairing.status === "connected" ? pairing.partnerUid : null;
  const existingChatPeerUids = new Set<string>();
  for (const chat of directChats) {
    const peer = chat.participants.find((id) => id !== currentUid);
    if (peer) existingChatPeerUids.add(peer);
  }
  const homePeopleResults =
    searchQuery.trim().length >= 2
      ? (liveDirectoryUsers ?? []).filter((u) => matchDirectoryUserByQuery(u, searchQuery))
      : [];

  async function openNewChatModal(initialTab: "chat" | "group" = "chat") {
    setNewChatOpen(true);
    setModalTab(initialTab);
    setDirectoryQuery("");
    setGroupName("");
    setGroupDesc("");
    setSelectedGroupMembers([]);
    setGroupError("");
    const source = liveDirectoryUsers ?? [];
    setDirectoryUsers(
      resolveDirectoryPickerList({
        directoryUsers: source,
        queryText: "",
        savedContacts,
        existingChatPeerUids,
        partnerUid: connectedPartnerUid,
      })
    );
    if (source.length === 0) {
      setDirectoryLoading(true);
      try {
        const list = await onSearchUsers("");
        setDirectoryUsers(
          resolveDirectoryPickerList({
            directoryUsers: list,
            queryText: "",
            savedContacts,
            existingChatPeerUids,
            partnerUid: connectedPartnerUid,
          })
        );
      } finally {
        setDirectoryLoading(false);
      }
    }
  }

  async function handleDirectorySearch(next: string) {
    setDirectoryQuery(next);
    if (liveDirectoryUsers && liveDirectoryUsers.length > 0) {
      setDirectoryUsers(
        resolveDirectoryPickerList({
          directoryUsers: liveDirectoryUsers,
          queryText: next,
          savedContacts,
          existingChatPeerUids,
          partnerUid: connectedPartnerUid,
        })
      );
      return;
    }
    setDirectoryLoading(true);
    try {
      const list = await onSearchUsers(next);
      setDirectoryUsers(
        resolveDirectoryPickerList({
          directoryUsers: list,
          queryText: next,
          savedContacts,
          existingChatPeerUids,
          partnerUid: connectedPartnerUid,
        })
      );
    } finally {
      setDirectoryLoading(false);
    }
  }

  function toggleGroupMember(person: DirectoryUser) {
    setSelectedGroupMembers((prev) =>
      prev.some((m) => m.uid === person.uid)
        ? prev.filter((m) => m.uid !== person.uid)
        : [...prev, person]
    );
  }

  async function handleCreateGroupSubmit() {
    const err = validateGroupName(groupName);
    if (err) {
      setGroupError(err);
      return;
    }
    if (selectedGroupMembers.length === 0) {
      setGroupError("Select at least one member for the group.");
      return;
    }
    setGroupBusy(true);
    setGroupError("");
    try {
      await onCreateGroupChat(groupName.trim(), groupDesc.trim(), selectedGroupMembers);
      setNewChatOpen(false);
    } catch (cause) {
      setGroupError(cause instanceof Error ? cause.message : "Could not create group.");
    } finally {
      setGroupBusy(false);
    }
  }

  function handleUnlockLockedChats() {
    if (pinEntry.trim() === chatLockPin.trim()) {
      setPinUnlocked(true);
      setPinError("");
      setPinEntry("");
    } else {
      setPinError("Incorrect 4-digit Secret PIN.");
    }
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* Top Brand Bar matching ref-mobile-1.png */}
      <header className="px-4 sm:px-6 pt-3.5 pb-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {!brandFailed ? (
            <div className="h-10 w-10 rounded-[12px] overflow-hidden shadow-[0_4px_12px_rgba(227,0,118,0.22)] shrink-0">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-10_at_3.14.19_PM_19dccda3.jpeg"
                alt="Jaanify"
                onError={() => setBrandFailed(true)}
                className="h-full w-full object-cover scale-[1.06]"
              />
            </div>
          ) : (
            <div className="h-10 w-10 rounded-[12px] bg-[#E30076] text-white font-extrabold text-lg flex items-center justify-center shrink-0">
              J
            </div>
          )}
          <h1 className="text-[22px] font-extrabold tracking-tight text-[#E30076]">Jaanify</h1>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-label="New group"
            onClick={() => void openNewChatModal("group")}
            className="h-10 w-10 rounded-full hover:bg-white/75 text-[#E30076] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Users className="h-[20px] w-[20px] stroke-[2.1]" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="New chat"
            onClick={() => void openNewChatModal("chat")}
            className="h-10 w-10 rounded-full hover:bg-white/75 text-[#E30076] flex items-center justify-center transition-colors cursor-pointer"
          >
            <MessageSquarePlus className="h-[22px] w-[22px] stroke-[2]" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Notifications"
            onClick={onOpenNotifications}
            className="relative h-10 w-10 rounded-full hover:bg-white/75 text-[#1F2937] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Bell className="h-[22px] w-[22px] stroke-[1.9]" aria-hidden="true" />
            {alertCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {alertCount > 9 ? "9+" : alertCount}
              </span>
            )}
          </button>
          <button
            type="button"
            aria-label="Settings"
            onClick={onOpenSettings}
            className="h-10 w-10 rounded-full hover:bg-white/75 text-[#1F2937] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Settings className="h-[22px] w-[22px] stroke-[1.9]" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="px-4 sm:px-6 pb-6 space-y-3.5">
        {/* Incoming Separation Consent Banner when partner requested separation */}
        {hasIncomingSeparation && (
          <button
            type="button"
            onClick={onOpenSeparation}
            className="w-full rounded-2xl bg-[#FFF1F5] border border-[#FECDD3] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#BE123C]">
                Separation Request from {partnerName}
              </p>
              <p className="text-[11px] text-[#9F1239] mt-0.5">
                Tap to review and approve or decline with mutual consent.
              </p>
            </div>
            <span className="rounded-full bg-[#BE123C] text-white px-3 py-1 text-[11px] font-bold shrink-0">
              Review
            </span>
          </button>
        )}

        {/* Collapsible Pure-White Partner Card matching ref-mobile-1.png */}
        <section
          aria-label="Partner card"
          className="jaanify-card rounded-[24px] relative overflow-hidden"
        >
          <button
            type="button"
            aria-expanded={partnerCardExpanded}
            aria-label={partnerCardExpanded ? "Hide Partner card" : "Show Partner card"}
            onClick={() => setPartnerCardExpanded((prev) => !prev)}
            className="absolute top-3 right-3 z-10 h-7 w-7 rounded-full hover:bg-[#FFF0F7] text-[#C4005C] flex items-center justify-center transition-colors cursor-pointer"
          >
            {partnerCardExpanded ? (
              <ChevronUp className="h-4 w-4 stroke-[2.4]" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 stroke-[2.4]" aria-hidden="true" />
            )}
          </button>

          {!partnerCardExpanded ? (
            <button
              type="button"
              onClick={onOpenPartnerHub}
              className="w-full px-5 py-3.5 pr-12 flex items-center gap-3 text-left cursor-pointer"
            >
              <Heart className="h-5 w-5 text-[#E30076] fill-current shrink-0" aria-hidden="true" />
              <span className="text-sm font-bold text-[#101828] truncate">
                {pairing.status === "connected"
                  ? `${myName} & ${partnerName} · Couple`
                  : pairing.status === "invitation_pending"
                    ? "Partner invite pending · View"
                    : "Add partner · Unlock space"}
              </span>
            </button>
          ) : pairing.status === "connected" ? (
            <button
              type="button"
              onClick={onOpenPartnerHub}
              className="w-full px-4 sm:px-6 pt-5 pb-5 text-center cursor-pointer hover:bg-[#FFFCFE] transition-colors"
            >
              <div className="grid grid-cols-3 items-center gap-1.5">
                <div className="flex flex-col items-center min-w-0">
                  <div className="relative">
                    <UserAvatar name={myName} photoUrl={ownProfile?.photo} size="lg" />
                    {onlineStatusEnabled && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-[#22C55E] ring-2 ring-white"
                      />
                    )}
                  </div>
                  <h3 className="mt-2 text-[14px] font-extrabold text-[#101828] truncate max-w-full">
                    {myName}
                  </h3>
                  <span className="text-[11px] text-[#6A7282]">Verified User</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-1.5">
                  <Heart
                    className="h-7 w-7 text-[#EE007A] fill-[#EE007A]"
                    aria-hidden="true"
                  />
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[10px] sm:text-[11px] font-bold text-[#008138] whitespace-nowrap">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Verified Couple
                  </span>
                  <span className="text-[11px] font-bold text-[#007030] whitespace-nowrap">
                    Exclusive Partner
                  </span>
                </div>

                <div className="flex flex-col items-center min-w-0 pr-2">
                  <div className="relative">
                    <UserAvatar
                      name={partnerName}
                      photoUrl={partnerProfile?.shared ? partnerProfile.photo : ""}
                      size="lg"
                      tone="rose"
                    />
                    {partnerIsOnline && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-[#22C55E] ring-2 ring-white"
                      />
                    )}
                  </div>
                  <h3 className="mt-2 text-[14px] font-extrabold text-[#101828] truncate max-w-full">
                    {partnerName}
                  </h3>
                  <span className="text-[11px] text-[#6A7282]">Verified User</span>
                </div>
              </div>
            </button>
          ) : pairing.status === "invitation_pending" ? (
            <button
              type="button"
              onClick={onOpenPartnerHub}
              className="w-full px-4 sm:px-6 pt-5 pb-5 text-center cursor-pointer hover:bg-[#FFFCFE] transition-colors"
            >
              <div className="grid grid-cols-3 items-center gap-1.5">
                <div className="flex flex-col items-center min-w-0">
                  <UserAvatar name={myName} photoUrl={ownProfile?.photo} size="lg" />
                  <h3 className="mt-2 text-[14px] font-extrabold text-[#101828] truncate max-w-full">
                    {myName}
                  </h3>
                  <span className="text-[11px] text-[#6A7282]">Verified User</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-1.5">
                  <Clock className="h-7 w-7 text-[#E30076]" aria-hidden="true" />
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF0F7] px-2.5 py-1 text-[10px] sm:text-[11px] font-bold text-[#C4005C] whitespace-nowrap">
                    Invitation Pending
                  </span>
                  <span className="text-[11px] font-medium text-[#6A7282]">Tap to respond</span>
                </div>

                <div className="flex flex-col items-center min-w-0 pr-2">
                  <div className="h-16 w-16 rounded-full border-2 border-dashed border-pink-300 bg-[#FFF5FA] text-[#E30076] flex items-center justify-center">
                    <Heart className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-2 text-[14px] font-extrabold text-[#101828]">Waiting</h3>
                  <span className="text-[11px] text-[#6A7282]">Partner Hub</span>
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenPartnerHub}
              className="w-full px-4 sm:px-5 py-3.5 text-center cursor-pointer hover:bg-[#FFFCFE] transition-colors"
            >
              <div className="grid grid-cols-3 items-center gap-1.5">
                <div className="flex flex-col items-center min-w-0">
                  <UserAvatar name={myName} photoUrl={ownProfile?.photo} size="md" />
                  <h3 className="mt-1.5 text-[13px] font-extrabold text-[#101828] truncate max-w-full">
                    {myName}
                  </h3>
                  <span className="text-[10.5px] text-[#6A7282]">Verified</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-1">
                  <Heart className="h-6 w-6 text-[#E30076]" aria-hidden="true" />
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE7F3] px-2.5 py-0.5 text-[10.5px] font-bold text-[#C4005C] whitespace-nowrap">
                    Add Partner
                  </span>
                  <span className="text-[10.5px] text-[#6A7282]">Invite to unlock space</span>
                </div>

                <div className="flex flex-col items-center min-w-0 pr-2">
                  <div className="h-12 w-12 rounded-full border-2 border-dashed border-pink-300 bg-[#FFF5FA] text-[#E30076] flex items-center justify-center">
                    <UserPlus className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-1.5 text-[13px] font-extrabold text-[#101828]">Partner</h3>
                  <span className="text-[10.5px] text-[#6A7282]">Not paired</span>
                </div>
              </div>
            </button>
          )}
        </section>

        {/* Pure White Search Bar matching ref-mobile-1.png */}
        <div className="relative">
          <Search
            className="h-5 w-5 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Search chats and groups"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats or exact @username..."
            className="w-full min-h-[50px] rounded-2xl bg-white shadow-[0_4px_18px_-4px_rgba(227,0,118,0.08)] pl-11 pr-4 text-[14px] text-[#101828] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#E30076]/20 transition-all"
          />
        </div>

        {/* WhatsApp Filter Chips: 4-column grid so zero horizontal scrolling or clipping */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
          <button
            type="button"
            aria-pressed={viewFilter === "groups"}
            onClick={() => setViewFilter((prev) => (prev === "groups" ? "all" : "groups"))}
            className={`min-h-[40px] px-1.5 sm:px-3 rounded-xl shadow-[0_3px_12px_-3px_rgba(227,0,118,0.08)] border text-[11.5px] sm:text-[12.5px] font-bold inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
              viewFilter === "groups"
                ? "bg-[#FFEAF4] border-[#F6B4D5] text-[#C4005C]"
                : "bg-white border-pink-100/60 hover:border-pink-200 text-[#101828]"
            }`}
          >
            <Users className="h-3.5 w-3.5 text-[#E30076] shrink-0" aria-hidden="true" />
            <span className="truncate">Groups</span>
            {activeGroupCount > 0 && (
              <span className="text-[10.5px] font-bold text-[#E30076] tabular-nums">
                {activeGroupCount}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-pressed={viewFilter === "archived"}
            onClick={() => setViewFilter((prev) => (prev === "archived" ? "all" : "archived"))}
            className={`min-h-[40px] px-1.5 sm:px-3 rounded-xl shadow-[0_3px_12px_-3px_rgba(227,0,118,0.08)] border text-[11.5px] sm:text-[12.5px] font-bold inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
              viewFilter === "archived"
                ? "bg-[#FFEAF4] border-[#F6B4D5] text-[#C4005C]"
                : "bg-white border-pink-100/60 hover:border-pink-200 text-[#101828]"
            }`}
          >
            <Archive className="h-3.5 w-3.5 text-[#E30076] shrink-0" aria-hidden="true" />
            <span className="truncate">Archived</span>
            {archivedCount > 0 && (
              <span className="text-[10.5px] font-bold text-[#E30076] tabular-nums">
                {archivedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-pressed={viewFilter === "locked"}
            onClick={() => {
              setPinError("");
              setViewFilter((prev) => (prev === "locked" ? "all" : "locked"));
            }}
            className={`min-h-[40px] px-1.5 sm:px-3 rounded-xl shadow-[0_3px_12px_-3px_rgba(227,0,118,0.08)] border text-[11.5px] sm:text-[12.5px] font-bold inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
              viewFilter === "locked"
                ? "bg-[#FFEAF4] border-[#F6B4D5] text-[#C4005C]"
                : "bg-white border-pink-100/60 hover:border-pink-200 text-[#101828]"
            }`}
          >
            <Lock className="h-3.5 w-3.5 text-[#E30076] shrink-0" aria-hidden="true" />
            <span className="truncate">Hidden</span>
            {lockedCount > 0 && (
              <span className="text-[10.5px] font-bold text-[#E30076] tabular-nums">
                {lockedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenStarredMessages}
            className="min-h-[40px] px-1.5 sm:px-3 rounded-xl shadow-[0_3px_12px_-3px_rgba(227,0,118,0.08)] border border-pink-100/60 bg-white hover:border-pink-200 text-[11.5px] sm:text-[12.5px] font-bold text-[#101828] inline-flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
          >
            <Star className="h-3.5 w-3.5 text-[#E30076] shrink-0" aria-hidden="true" />
            <span className="truncate">Starred</span>
          </button>
        </div>

        {/* Secret PIN Unlock Gate for Hidden/Locked Chats */}
        {needsPinUnlock && (
          <div className="jaanify-card rounded-2xl p-5 text-center space-y-3">
            <div className="mx-auto h-11 w-11 rounded-full bg-[#FFF0F7] text-[#E30076] flex items-center justify-center">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[#101828]">Hidden Chats are Locked</h3>
              <p className="text-xs text-[#6A7282] mt-0.5">
                Enter your 4-digit Chat Lock PIN to view hidden chats and groups.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 max-w-[240px] mx-auto">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                aria-label="Chat Lock Secret PIN"
                value={pinEntry}
                onChange={(e) => setPinEntry(e.target.value.replace(/\D/g, "").slice(0, 4))}
                placeholder="4-digit PIN"
                className="w-full min-h-[42px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3 text-center text-sm font-bold tracking-widest text-[#101828] focus:border-[#E30076] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleUnlockLockedChats}
                className="min-h-[42px] px-4 rounded-xl jaanify-pink-btn text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Unlock
              </button>
            </div>
            {pinError && (
              <p role="alert" className="text-xs font-semibold text-[#9F1239]">
                {pinError}
              </p>
            )}
          </div>
        )}

        {/* Full WhatsApp-Style Chat & Group List */}
        {!needsPinUnlock && (
          <div className="space-y-2.5">
            {/* 1. Pinned Exclusive Partner Chat — ALWAYS #1, nothing above it */}
            {matchesPartner && (
              <button
                type="button"
                data-testid={
                  pairing.status === "connected"
                    ? "chat-row-partner-connected"
                    : "chat-row-partner-locked"
                }
                onClick={pairing.status === "connected" ? onOpenPartnerChat : onOpenPartnerHub}
                className={`w-full rounded-2xl p-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer ${
                  pairing.status === "connected"
                    ? "bg-[#FFEAF4] border border-[#F9C6DF] shadow-[0_6px_20px_-6px_rgba(227,0,118,0.16)] hover:bg-[#FFE3F0]"
                    : "bg-white border border-pink-100 shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)]"
                }`}
              >
                <div className="relative shrink-0">
                  {pairing.status === "connected" ? (
                    <UserAvatar
                      name={partnerName}
                      photoUrl={partnerProfile?.shared ? partnerProfile.photo : ""}
                      size="md"
                      tone="rose"
                      ring={false}
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-[#FCE7F3] text-[#E30076] flex items-center justify-center">
                      <Lock className="h-5 w-5" aria-hidden="true" />
                    </div>
                  )}
                  {pairing.status === "connected" && (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-0.5 -left-0.5 h-5 w-5 rounded-full bg-[#E30076] text-white flex items-center justify-center ring-2 ring-[#FFEAF4]"
                      >
                        <Lock className="h-2.5 w-2.5" />
                      </span>
                      {partnerIsOnline && (
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-[#22C55E] ring-2 ring-[#FFEAF4]"
                        />
                      )}
                    </>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h4 className="text-[15px] font-bold text-[#101828] truncate">
                        {partnerThreadTitle}
                      </h4>
                      <Pin
                        className="h-3.5 w-3.5 text-[#E30076] shrink-0"
                        aria-label="Pinned at top"
                      />
                      <Lock className="h-3.5 w-3.5 text-[#E30076] shrink-0" aria-hidden="true" />
                    </div>
                    {pairing.status === "connected" && latestPartnerMsg ? (
                      <span className="text-[11px] font-bold text-[#E30076] whitespace-nowrap shrink-0 tabular-nums">
                        {formatPreviewTime(latestPartnerMsg.createdAtMs)}
                      </span>
                    ) : (
                      <span className="text-[10.5px] font-bold text-[#C4005C] whitespace-nowrap shrink-0">
                        Pinned
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] text-[#6A7282] truncate mt-0.5">
                    {pairing.status === "connected"
                      ? latestPartnerMsg
                        ? latestPartnerMsg.text ||
                          (latestPartnerMsg.audioUrl ? "🎤 Voice message" : "📷 Photo")
                        : `Say hi to ${partnerName}`
                      : pairing.status === "invitation_pending"
                        ? "Invite sent · Awaiting reply"
                        : "Invite partner to chat privately"}
                  </p>
                </div>
              </button>
            )}

            {/* 2. WhatsApp-Style Latest-First Chats, Groups & Message Yourself (strictly below Partner) */}
            {orderedThreads.map((entry) => {
              if (entry.kind === "self") {
                return (
                  <button
                    key="self-chat"
                    type="button"
                    data-testid="chat-row-self"
                    onClick={onOpenSelfChat}
                    className="w-full rounded-2xl bg-white shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)] p-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer"
                  >
                    <UserAvatar name={myName} photoUrl={ownProfile?.photo} size="md" ring={false} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-[15px] font-bold text-[#101828] truncate">
                          Message yourself
                        </h4>
                        {latestSelfMsg && (
                          <span className="text-[11px] font-medium text-[#9CA3AF] shrink-0 tabular-nums">
                            {formatPreviewTime(latestSelfMsg.createdAtMs)}
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-[#6A7282] truncate mt-0.5">
                        {latestSelfMsg
                          ? latestSelfMsg.text ||
                            (latestSelfMsg.audioUrl ? "🎤 Voice note" : "Photo note")
                          : "Personal notes and files"}
                      </p>
                    </div>
                  </button>
                );
              }
              if (entry.kind === "group") {
                const { group } = entry;
                const unread = group.unreadBy[currentUid] ?? 0;
                const isLocked = isGroupHiddenOrLocked(group);
                const isMuted = (group.mutedBy ?? []).includes(currentUid);

                return (
                  <button
                    key={`grp-${group.id}`}
                    type="button"
                    data-testid={`group-row-${group.id}`}
                    onClick={() => onOpenGroupChat(group)}
                    className="w-full rounded-2xl bg-white shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)] p-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer"
                  >
                    <div className="relative shrink-0">
                      <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#FCE7F3] to-[#F5D0E6] text-[#C4005C] flex items-center justify-center font-extrabold">
                        <Users className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="absolute -bottom-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E30076] text-white text-[9.5px] font-extrabold flex items-center justify-center ring-2 ring-white tabular-nums">
                        {group.memberUids.length}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <h4 className="text-[15px] font-bold text-[#101828] truncate">
                            {group.name}
                          </h4>
                          {entry.pinned && (
                            <Pin className="h-3 w-3 text-[#E30076] shrink-0" aria-hidden="true" />
                          )}
                          {isMuted && (
                            <BellOff className="h-3 w-3 text-[#9CA3AF] shrink-0" aria-hidden="true" />
                          )}
                          {isLocked && (
                            <EyeOff className="h-3.5 w-3.5 text-[#E30076] shrink-0" aria-hidden="true" />
                          )}
                        </div>
                        <span className="text-[11px] font-medium text-[#9CA3AF] shrink-0 tabular-nums">
                          {formatPreviewTime(group.lastMessageAtMs ?? group.createdAtMs)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p className="text-[13px] text-[#6A7282] truncate">
                          {group.lastMessageAuthorName && group.lastMessageText
                            ? `${group.lastMessageAuthor === currentUid ? "You" : group.lastMessageAuthorName}: ${group.lastMessageText}`
                            : `${group.memberUids.length} members · Tap to chat`}
                        </p>
                        {unread > 0 && (
                          <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#FCE7F3] text-[#C4005C] text-[11px] font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                            {unread > 99 ? "99+" : unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              }

              const { chat } = entry;
              const peerUid = chat.participants.find((id) => id !== currentUid) ?? "";
              const peerName = chat.participantNames[peerUid] || "Jaanify User";
              const peerPhoto = chat.participantPhotos[peerUid] || "";
              const unread = chat.unreadBy[currentUid] ?? 0;
              const isLocked = isDirectHiddenOrLocked(chat);
              const isMuted = (chat.mutedBy ?? []).includes(currentUid);

              return (
                <button
                  key={chat.id}
                  type="button"
                  onClick={() => onOpenDirectChat(chat)}
                  className="w-full rounded-2xl bg-white shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)] p-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer"
                >
                  <div className="relative shrink-0">
                    <UserAvatar name={peerName} photoUrl={peerPhoto} size="md" ring={false} />
                    {isUserEffectivelyOnline(directoryByUid.get(peerUid), nowMs) && (
                      <span
                        aria-hidden="true"
                        className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-[#22C55E] ring-2 ring-white"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h4 className="text-[15px] font-bold text-[#101828] truncate">
                          {peerName}
                        </h4>
                        {entry.pinned && (
                          <Pin className="h-3 w-3 text-[#E30076] shrink-0" aria-hidden="true" />
                        )}
                        {isMuted && (
                          <BellOff className="h-3 w-3 text-[#9CA3AF] shrink-0" aria-hidden="true" />
                        )}
                        {isLocked && (
                          <EyeOff className="h-3.5 w-3.5 text-[#E30076] shrink-0" aria-hidden="true" />
                        )}
                      </div>
                      <span className="text-[11px] font-medium text-[#9CA3AF] shrink-0 tabular-nums">
                        {formatPreviewTime(chat.lastMessageAtMs)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p className="text-[13px] text-[#6A7282] truncate">
                        {chat.lastMessageText || "Tap to start chatting"}
                      </p>
                      {unread > 0 && (
                        <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#FCE7F3] text-[#C4005C] text-[11px] font-extrabold flex items-center justify-center shrink-0 tabular-nums">
                          {unread > 99 ? "99+" : unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}

            {/* 3. System / KYC Verification Row (stays below active conversations) */}
            {matchesSystem && (
              <button
                type="button"
                onClick={onOpenVerification}
                className="w-full rounded-2xl bg-white shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)] p-3.5 flex items-center gap-3.5 text-left transition-all cursor-pointer"
              >
                <div className="h-12 w-12 rounded-full bg-[#FFF0F7] text-[#E30076] flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h4 className="text-[15px] font-bold text-[#101828]">System</h4>
                      <BadgeCheck className="h-4 w-4 text-[#3B82F6] shrink-0" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-medium text-[#9CA3AF] shrink-0">
                      {verification?.status === "verified"
                        ? "Verified"
                        : verification?.status === "pending"
                          ? "Pending"
                          : verification?.status === "rejected"
                            ? "Resubmit"
                            : "Action"}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#6A7282] truncate mt-0.5">
                    {verification?.status === "verified"
                      ? "Identity verified · Badge active"
                      : verification?.status === "pending"
                        ? "KYC submitted · Awaiting admin approval"
                        : verification?.status === "rejected"
                          ? "KYC needs clearer photos · Tap to resubmit"
                          : "Verify email, phone & KYC for badge"}
                  </p>
                </div>
              </button>
            )}

            {/* 4. Exact @username Directory Search Results (privacy-first: no email/phone shown) */}
            {homePeopleResults.length > 0 && (
              <div className="pt-2 space-y-2">
                <p className="px-1 text-[11px] font-extrabold uppercase tracking-wider text-[#8C6A7B]">
                  Username Match ({homePeopleResults.length})
                </p>
                {homePeopleResults.map((person) => (
                  <div
                    key={`search-${person.uid}`}
                    className="w-full rounded-2xl bg-white border border-pink-100 shadow-[0_4px_16px_-4px_rgba(227,0,118,0.08)] p-3 flex items-center justify-between gap-2.5"
                  >
                    <button
                      type="button"
                      onClick={() => onViewUserProfile(person)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <UserAvatar name={person.name} photoUrl={person.photo} size="sm" ring={false} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1">
                          <p className="text-sm font-bold text-[#101828] truncate">{person.name}</p>
                          {person.verified && (
                            <ShieldCheck
                              className="h-3.5 w-3.5 text-[#E30076] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <p className="text-xs text-[#6A7282] truncate">
                          {person.username ? `@${person.username}` : "Jaanify member"}
                        </p>
                      </div>
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`View ${person.name} profile`}
                        onClick={() => onViewUserProfile(person)}
                        className="h-8 px-2.5 rounded-full bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#C4005C] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Chat with ${person.name}`}
                        onClick={() => void onStartDirectChat(person)}
                        className="h-8 px-3 rounded-full jaanify-pink-btn text-white text-[11px] font-bold cursor-pointer"
                      >
                        Chat
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!matchesSelf &&
              !matchesPartner &&
              visibleThreads.length === 0 &&
              homePeopleResults.length === 0 && (
              <div className="rounded-2xl bg-white shadow-sm p-6 text-center space-y-2.5">
                <p className="text-sm font-bold text-[#101828]">
                  {viewFilter === "archived"
                    ? "No archived chats or groups"
                    : viewFilter === "locked"
                      ? "No hidden or locked chats"
                      : viewFilter === "groups"
                        ? "No groups yet"
                        : "No matching chats"}
                </p>
                <p className="text-xs text-[#6A7282]">
                  {viewFilter === "groups"
                    ? "Create a group to message friends, family, or teams together."
                    : viewFilter === "all"
                      ? "Tap New Chat or search by exact @username."
                      : "You can archive or hide any chat or group from its chat menu."}
                </p>
                {viewFilter === "groups" && (
                  <button
                    type="button"
                    onClick={() => void openNewChatModal("group")}
                    className="min-h-[40px] px-4 rounded-full jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Users className="h-3.5 w-3.5" aria-hidden="true" />
                    Create a Group
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* New Chat & New Group Modal */}
      {newChatOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modalTab === "group" ? "Create a new group" : "Start a new chat"}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white p-5 space-y-4 max-h-[88dvh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] font-extrabold text-[#101828]">
                {modalTab === "group" ? "New Group" : "New Chat"}
              </h2>
              <button
                type="button"
                onClick={() => setNewChatOpen(false)}
                aria-label="Close new chat modal"
                className="h-9 w-9 rounded-full hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Tab Switcher: New Chat | New Group */}
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#FFF0F7] p-1">
              <button
                type="button"
                onClick={() => {
                  setModalTab("chat");
                  setGroupError("");
                }}
                className={`min-h-[38px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  modalTab === "chat"
                    ? "bg-white text-[#C4005C] shadow-sm"
                    : "text-[#6A7282] hover:text-[#101828]"
                }`}
              >
                Direct Chat
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalTab("group");
                  setGroupError("");
                }}
                className={`min-h-[38px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  modalTab === "group"
                    ? "bg-white text-[#C4005C] shadow-sm"
                    : "text-[#6A7282] hover:text-[#101828]"
                }`}
              >
                New Group
              </button>
            </div>

            {modalTab === "group" && (
              <div className="space-y-2.5">
                <input
                  type="text"
                  aria-label="Group name"
                  maxLength={60}
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Group name (e.g., Family Circle, Weekend Squad)"
                  className="w-full min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm font-semibold text-[#101828] focus:border-[#E30076] focus:outline-none"
                />
                <input
                  type="text"
                  aria-label="Group description"
                  maxLength={140}
                  value={groupDesc}
                  onChange={(e) => setGroupDesc(e.target.value)}
                  placeholder="Optional group description..."
                  className="w-full min-h-[40px] rounded-xl border border-gray-200 bg-white px-3.5 text-xs text-[#101828] focus:border-[#E30076] focus:outline-none"
                />
                {selectedGroupMembers.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedGroupMembers.map((m) => (
                      <button
                        key={m.uid}
                        type="button"
                        onClick={() => toggleGroupMember(m)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#FFEAF4] px-2.5 py-1 text-[11px] font-bold text-[#C4005C] cursor-pointer"
                      >
                        <span>{m.name}</span>
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="relative">
              <Search
                className="h-4 w-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={directoryQuery}
                onChange={(e) => void handleDirectorySearch(e.target.value)}
                placeholder="Search exact @username..."
                className="w-full min-h-[44px] rounded-xl border border-gray-200 bg-[#FFF8FB] pl-10 pr-3.5 text-sm text-[#101828] focus:border-[#E30076] focus:outline-none"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 min-h-[160px]">
              {directoryQuery.trim() && (
                <p className="px-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#8C6A7B]">
                  Search Results
                </p>
              )}
              {directoryLoading ? (
                <p className="text-xs text-center text-[#6A7282] py-8">Searching Jaanify users…</p>
              ) : directoryUsers.length === 0 ? (
                <p className="text-xs text-center text-[#6A7282] py-6 px-3 leading-relaxed">
                  {directoryQuery.trim()
                    ? "No user found with that exact @username."
                    : "For privacy, contacts stay hidden until you search by exact @username."}
                </p>
              ) : (
                directoryUsers.map((person) => {
                  const isPicked = selectedGroupMembers.some((m) => m.uid === person.uid);
                  const isSaved = isDirectoryUserSavedContact(person, savedContacts);
                  return (
                    <div
                      key={person.uid}
                      className={`w-full rounded-2xl border p-3 flex items-center justify-between gap-2 text-left transition-colors ${
                        modalTab === "group" && isPicked
                          ? "border-[#E30076] bg-[#FFF0F7]"
                          : "border-gray-100 hover:border-pink-200 hover:bg-[#FFF9FC]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (modalTab === "group") {
                            toggleGroupMember(person);
                          } else {
                            setNewChatOpen(false);
                            void onStartDirectChat(person);
                          }
                        }}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <UserAvatar name={person.name} photoUrl={person.photo} size="sm" ring={false} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <p className="text-sm font-bold text-[#101828] truncate">{person.name}</p>
                            {person.verified && (
                              <ShieldCheck
                                className="h-3.5 w-3.5 text-[#E30076] shrink-0"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                          <p className="text-xs text-[#6A7282] truncate">
                            {isSaved
                              ? "Saved contact"
                              : person.username
                                ? `@${person.username}`
                                : "Jaanify member"}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {modalTab === "chat" && (
                          <button
                            type="button"
                            aria-label={`View ${person.name} profile and partner status`}
                            onClick={() => {
                              setNewChatOpen(false);
                              onViewUserProfile(person);
                            }}
                            className="h-8 px-2.5 rounded-full bg-white border border-pink-200 hover:bg-[#FFF0F7] text-[11px] font-bold text-[#C4005C] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View</span>
                          </button>
                        )}
                        {modalTab === "group" ? (
                          <button
                            type="button"
                            onClick={() => toggleGroupMember(person)}
                            aria-label={isPicked ? `Remove ${person.name}` : `Select ${person.name}`}
                            className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                              isPicked
                                ? "bg-[#E30076] text-white"
                                : "border border-pink-200 bg-white text-transparent"
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setNewChatOpen(false);
                              void onStartDirectChat(person);
                            }}
                            className="rounded-full bg-[#FFF0F7] hover:bg-[#FCE7F3] px-3 py-1.5 text-[11px] font-bold text-[#E30076] shrink-0 cursor-pointer"
                          >
                            Chat
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {modalTab === "group" && (
              <div className="space-y-2 pt-1">
                {groupError && (
                  <p role="alert" className="text-xs font-semibold text-[#9F1239]">
                    {groupError}
                  </p>
                )}
                <button
                  type="button"
                  disabled={groupBusy}
                  onClick={() => void handleCreateGroupSubmit()}
                  className="w-full min-h-[46px] rounded-2xl jaanify-pink-btn text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <Users className="h-4 w-4" aria-hidden="true" />
                  {groupBusy
                    ? "Creating group…"
                    : `Create Group${selectedGroupMembers.length > 0 ? ` (${selectedGroupMembers.length + 1})` : ""}`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
