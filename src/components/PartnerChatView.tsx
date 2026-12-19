import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  Archive,
  ArrowDown,
  ArrowLeft,
  BellOff,
  Check,
  CheckCheck,
  Copy,
  Eye,
  EyeOff,
  Forward,
  Heart,
  Lock,
  LogOut,
  Mic,
  MoreHorizontal,
  MoreVertical,
  Pencil,
  Phone,
  Pin,
  Plus,
  Reply,
  Search,
  Send,
  Smile,
  Square,
  Star,
  Trash2,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";
import {
  resolveDirectoryPickerList,
  type SavedMobileContact,
} from "../couple/contacts";
import {
  validateMessageText,
  type CallType,
  type ChatMessage,
  type DirectChat,
  type DirectoryUser,
  type GroupChat,
  type MessageReplyPreview,
} from "../couple/model";
import type { ChatFlagField, SendMessageOptions } from "../couple/backend";
import { resolveMessageTickStatus } from "../couple/messageTicks";
import { compressImageFileToDataUrl } from "../utils/imageUpload";
import { UserAvatar } from "./UserAvatar";

export type ChatThreadMode = "partner" | "direct" | "group" | "self";

interface PartnerChatViewProps {
  mode: ChatThreadMode;
  currentUid: string;
  threadTitle: string;
  threadSubtitle: string;
  peerIsOnline?: boolean;
  peerName: string;
  peerPhoto: string;
  messages: ChatMessage[] | undefined;
  error: string;
  isArchived?: boolean;
  isLocked?: boolean;
  isHidden?: boolean;
  isMuted?: boolean;
  isPinned?: boolean;
  readReceiptsEnabled?: boolean;
  group?: GroupChat | null;
  forwardTargets?: {
    hasPartner: boolean;
    partnerLabel: string;
    directChats: DirectChat[];
    groupChats: GroupChat[];
  };
  onSendMessage: (text: string, options?: SendMessageOptions) => Promise<void>;
  onReactMessage?: (messageId: string, emoji: string) => Promise<void>;
  onToggleStarMessage?: (messageId: string, starred: boolean) => Promise<void>;
  onToggleHideMessage?: (messageId: string, hidden: boolean) => Promise<void>;
  onDeleteMessage?: (messageId: string, forEveryone: boolean) => Promise<void>;
  onEditMessage?: (messageId: string, newText: string) => Promise<void>;
  onForwardMessage?: (
    target: { scope: "partner" | "direct" | "group"; id: string; recipientUid?: string },
    msg: ChatMessage
  ) => Promise<void>;
  onStartCall?: (callType: CallType) => Promise<void>;
  onToggleFlag?: (field: ChatFlagField, enabled: boolean) => Promise<void>;
  onAddGroupMember?: (member: DirectoryUser) => Promise<void>;
  onLeaveGroup?: () => Promise<void>;
  onSearchUsers?: (queryText: string) => Promise<DirectoryUser[]>;
  onViewPeerProfile?: () => void;
  onViewMemberProfile?: (memberUid: string) => void;
  savedContacts?: SavedMobileContact[];
  existingChatPeerUids?: ReadonlySet<string>;
  partnerUid?: string | null;
  onOpenCoupleSpace?: () => void;
  onOpenSeparation?: () => void;
  onBack: () => void;
}

const QUICK_EMOJIS = ["😊", "❤️", "😂", "👍", "🥰", "🎉", "🙏", "✨"];
const REACTION_EMOJIS = ["❤️", "😂", "😮", "😢", "🙏", "👍"];

function formatMessageTime(ms: number | null): string {
  if (ms === null) return "Sending…";
  return new Date(ms).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function formatDateHeading(ms: number | null): string {
  if (ms === null) return "Today";
  const d = new Date(ms);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return "Today";
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

function formatRecTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function PartnerChatView({
  mode,
  currentUid,
  threadTitle,
  threadSubtitle,
  peerIsOnline = false,
  peerName,
  peerPhoto,
  messages,
  error,
  isArchived = false,
  isLocked = false,
  isHidden = false,
  isMuted = false,
  isPinned = false,
  readReceiptsEnabled = true,
  group,
  forwardTargets,
  onSendMessage,
  onReactMessage,
  onToggleStarMessage,
  onToggleHideMessage,
  onDeleteMessage,
  onEditMessage,
  onForwardMessage,
  onStartCall,
  onToggleFlag,
  onAddGroupMember,
  onLeaveGroup,
  onSearchUsers,
  onViewPeerProfile,
  onViewMemberProfile,
  savedContacts,
  existingChatPeerUids,
  partnerUid,
  onOpenCoupleSpace,
  onOpenSeparation,
  onBack,
}: PartnerChatViewProps) {
  const [draft, setDraft] = useState("");
  const [pendingImage, setPendingImage] = useState("");
  const [pendingAudio, setPendingAudio] = useState<{ url: string; durationSec: number } | null>(
    null
  );
  const [replyTo, setReplyTo] = useState<MessageReplyPreview | null>(null);
  const [editingMsg, setEditingMsg] = useState<ChatMessage | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);

  // In-chat Search
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Per-message action sheet & hidden reveal
  const [activeActionMsg, setActiveActionMsg] = useState<ChatMessage | null>(null);
  const [revealedHiddenIds, setRevealedHiddenIds] = useState<Record<string, boolean>>({});
  const [showHiddenMessages, setShowHiddenMessages] = useState(true);

  // Forward modal
  const [forwardingMsg, setForwardingMsg] = useState<ChatMessage | null>(null);
  const [forwardQuery, setForwardQuery] = useState("");
  const [forwardNotice, setForwardNotice] = useState("");

  // Group Info drawer
  const [groupInfoOpen, setGroupInfoOpen] = useState(false);
  const [addingMembers, setAddingMembers] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [memberResults, setMemberResults] = useState<DirectoryUser[]>([]);

  // Voice Note recording
  const [recording, setRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recTimerRef = useRef<number | null>(null);

  const feedRef = useRef<HTMLDivElement | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.length]);

  useEffect(() => {
    return () => {
      if (recTimerRef.current) window.clearInterval(recTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  async function handleImagePick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSendError("");
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.78,
        maxChars: 220_000,
      });
      setPendingImage(compressed);
    } catch (cause) {
      setSendError(cause instanceof Error ? cause.message : "Could not attach image.");
    } finally {
      event.target.value = "";
    }
  }

  async function startVoiceRecording() {
    setSendError("");
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setSendError("Voice note recording is not supported in this browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      let secs = 0;
      setRecSeconds(0);
      setRecording(true);
      recTimerRef.current = window.setInterval(() => {
        secs += 1;
        setRecSeconds(secs);
        if (secs >= 45 && recorder.state === "recording") {
          recorder.stop();
        }
      }, 1000);

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        if (recTimerRef.current) {
          window.clearInterval(recTimerRef.current);
          recTimerRef.current = null;
        }
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        const blob = new Blob(audioChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (blob.size === 0) return;
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = typeof reader.result === "string" ? reader.result : "";
          if (!dataUrl || dataUrl.length > 315_000) {
            setSendError("Voice note is too long. Keep voice notes under 30 seconds.");
            return;
          }
          setPendingAudio({ url: dataUrl, durationSec: Math.max(1, secs) });
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
    } catch {
      setRecording(false);
      setSendError("Microphone access is blocked. Allow microphone permission to record a voice note.");
    }
  }

  function stopVoiceRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  }

  async function submitMessage() {
    const hasAttachment = Boolean(pendingImage || pendingAudio);
    const validation = validateMessageText(draft, hasAttachment);
    if (validation) {
      setSendError(validation);
      return;
    }
    if (sending || messages === undefined) return;
    setSending(true);
    setSendError("");
    const textToSend = draft;

    // Handle Edit Message mode in real-time Firestore
    if (editingMsg && onEditMessage) {
      try {
        await onEditMessage(editingMsg.id, textToSend);
        setDraft("");
        setEditingMsg(null);
        setEmojiOpen(false);
      } catch (cause) {
        setSendError(
          cause instanceof Error ? cause.message : "Could not update message. Try again."
        );
      } finally {
        setSending(false);
      }
      return;
    }

    const opts: SendMessageOptions = {
      imageUrl: pendingImage || undefined,
      audioUrl: pendingAudio?.url,
      audioDurationSec: pendingAudio?.durationSec,
      replyTo,
    };
    try {
      await onSendMessage(textToSend, opts);
      setDraft("");
      setPendingImage("");
      setPendingAudio(null);
      setReplyTo(null);
      setEmojiOpen(false);
    } catch (cause) {
      setSendError(
        cause instanceof Error ? cause.message : "Could not send message. Check your connection."
      );
    } finally {
      setSending(false);
    }
  }

  function handleFormSubmit(event: FormEvent) {
    event.preventDefault();
    void submitMessage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitMessage();
    }
  }

  async function openAddMemberSearch() {
    setAddingMembers(true);
    setMemberSearch("");
    if (onSearchUsers) {
      const all = await onSearchUsers("");
      const filtered = resolveDirectoryPickerList({
        directoryUsers: all.filter((u) => !(group?.memberUids ?? []).includes(u.uid)),
        queryText: "",
        savedContacts: savedContacts ?? [],
        existingChatPeerUids: existingChatPeerUids ?? new Set(),
        partnerUid: partnerUid ?? null,
      });
      setMemberResults(filtered);
    }
  }

  async function handleMemberSearchChange(next: string) {
    setMemberSearch(next);
    if (onSearchUsers) {
      const all = await onSearchUsers(next);
      const filtered = resolveDirectoryPickerList({
        directoryUsers: all.filter((u) => !(group?.memberUids ?? []).includes(u.uid)),
        queryText: next,
        savedContacts: savedContacts ?? [],
        existingChatPeerUids: existingChatPeerUids ?? new Set(),
        partnerUid: partnerUid ?? null,
      });
      setMemberResults(filtered);
    }
  }

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const visibleMessages = (messages ?? []).filter((msg) => {
    if ((msg.deletedFor ?? []).includes(currentUid)) return false;
    const isHiddenForMe = (msg.hiddenBy ?? []).includes(currentUid);
    if (isHiddenForMe && !showHiddenMessages) return false;
    if (normalizedSearch) {
      const hay = `${msg.text} ${msg.authorName ?? ""}`.toLowerCase();
      if (!hay.includes(normalizedSearch)) return false;
    }
    return true;
  });

  const hiddenCount = (messages ?? []).filter(
    (m) => !(m.deletedFor ?? []).includes(currentUid) && (m.hiddenBy ?? []).includes(currentUid)
  ).length;

  let lastDateLabel = "";

  return (
    <section
      data-testid="partner-chat-connected"
      className="flex flex-col h-full min-h-0 bg-[#FFF8FB]"
    >
      {/* WhatsApp-Style Crisp White Header */}
      <header className="relative px-3 sm:px-5 py-3 bg-white border-b border-pink-100/80 flex items-center justify-between gap-2 shrink-0 z-20">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to chats"
            className="h-10 w-10 rounded-full hover:bg-[#FFF0F7] text-[#101828] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              if (mode === "group") setGroupInfoOpen(true);
              else if (mode === "direct" && onViewPeerProfile) onViewPeerProfile();
            }}
            className={`flex items-center gap-2.5 min-w-0 text-left ${
              mode === "group" || (mode === "direct" && onViewPeerProfile)
                ? "cursor-pointer"
                : "cursor-default"
            }`}
          >
            <div className="relative shrink-0">
              {mode === "group" ? (
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#FCE7F3] to-[#F5D0E6] text-[#C4005C] flex items-center justify-center">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </div>
              ) : (
                <UserAvatar
                  name={peerName}
                  photoUrl={peerPhoto}
                  size="sm"
                  tone={mode === "partner" ? "rose" : "pink"}
                  ring={false}
                />
              )}
              {mode !== "self" && mode !== "group" && peerIsOnline && (
                <span
                  aria-hidden="true"
                  data-testid="chat-header-online-dot"
                  className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#22C55E] ring-2 ring-white"
                />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-[15px] sm:text-[16px] font-extrabold text-[#101828] leading-tight truncate">
                {threadTitle}
              </h2>
              {threadSubtitle && (
                <p
                  data-testid="chat-header-presence"
                  className={`text-[11px] sm:text-[12px] leading-tight whitespace-nowrap truncate ${
                    peerIsOnline
                      ? "font-bold text-[#00A859]"
                      : "font-medium text-[#6A7282]"
                  }`}
                >
                  {threadSubtitle}
                </p>
              )}
            </div>
          </button>
        </div>

        {/* Audio Call + Video Call + Search + More Menu */}
        <div className="flex items-center gap-0 sm:gap-0.5 shrink-0 relative">
          {mode !== "self" && onStartCall && (
            <>
              <button
                type="button"
                aria-label={`Voice call ${threadTitle}`}
                onClick={() => void onStartCall("audio")}
                className="h-8 w-8 sm:h-10 sm:w-10 rounded-full hover:bg-[#FFF0F7] text-[#E30076] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`Video call ${threadTitle}`}
                onClick={() => void onStartCall("video")}
                className="h-8 w-8 sm:h-10 sm:w-10 rounded-full hover:bg-[#FFF0F7] text-[#E30076] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Video className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            </>
          )}

          <button
            type="button"
            aria-label="Search messages"
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen((prev) => !prev);
              setSearchQuery("");
            }}
            className="h-8 w-8 sm:h-10 sm:w-10 rounded-full hover:bg-[#FFF0F7] text-[#374151] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Search className="h-[17px] w-[17px]" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="Chat options"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="h-8 w-8 sm:h-10 sm:w-10 rounded-full hover:bg-[#FFF0F7] text-[#374151] flex items-center justify-center transition-colors cursor-pointer"
          >
            <MoreVertical className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-11 w-56 rounded-2xl bg-white shadow-xl border border-pink-100 py-1.5 z-30">
              {mode === "direct" && onViewPeerProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onViewPeerProfile();
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5 text-[#E30076]" aria-hidden="true" />
                  View Profile &amp; Partner
                </button>
              )}

              {mode === "group" && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setGroupInfoOpen(true);
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer"
                >
                  <Users className="h-3.5 w-3.5 text-[#E30076]" aria-hidden="true" />
                  Group Info &amp; Members
                </button>
              )}

              {mode === "partner" && onOpenCoupleSpace && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenCoupleSpace();
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer"
                >
                  <Heart className="h-3.5 w-3.5 text-[#E30076]" aria-hidden="true" />
                  Open Partner Hub
                </button>
              )}

              {mode === "partner" && onOpenSeparation && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenSeparation();
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-bold text-[#BE123C] hover:bg-[#FFF1F5] flex items-center gap-2 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Separation Request
                </button>
              )}

              {(mode === "direct" || mode === "group") && onToggleFlag && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void onToggleFlag("pinnedBy", !isPinned);
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer"
                  >
                    <Pin className="h-3.5 w-3.5 text-[#E30076]" aria-hidden="true" />
                    {isPinned ? "Unpin Chat" : "Pin to Top"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void onToggleFlag("mutedBy", !isMuted);
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer"
                  >
                    <BellOff className="h-3.5 w-3.5 text-[#E30076]" aria-hidden="true" />
                    {isMuted ? "Unmute Notifications" : "Mute Notifications"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void onToggleFlag("archivedBy", !isArchived);
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer"
                  >
                    <Archive className="h-3.5 w-3.5 text-[#E30076]" aria-hidden="true" />
                    {isArchived
                      ? mode === "group"
                        ? "Unarchive Group"
                        : "Unarchive Chat"
                      : mode === "group"
                        ? "Archive Group"
                        : "Archive Chat"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void onToggleFlag("lockedBy", !(isLocked || isHidden));
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 cursor-pointer"
                  >
                    <EyeOff className="h-3.5 w-3.5 text-[#E30076]" aria-hidden="true" />
                    {isLocked || isHidden
                      ? mode === "group"
                        ? "Unhide / Unlock Group"
                        : "Unhide / Unlock Chat"
                      : mode === "group"
                        ? "Hide / Lock Group"
                        : "Hide / Lock Chat"}
                  </button>
                </>
              )}

              {hiddenCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setShowHiddenMessages((prev) => !prev);
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-bold text-[#101828] hover:bg-[#FFF5FA] flex items-center gap-2 border-t border-pink-50 cursor-pointer"
                >
                  {showHiddenMessages ? (
                    <EyeOff className="h-3.5 w-3.5 text-[#E30076]" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5 text-[#E30076]" aria-hidden="true" />
                  )}
                  {showHiddenMessages
                    ? `Conceal Hidden Messages (${hiddenCount})`
                    : `Show Hidden Messages (${hiddenCount})`}
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* In-chat Search Bar */}
      {searchOpen && (
        <div className="px-4 py-2 bg-white border-b border-pink-100/80 flex items-center gap-2 shrink-0">
          <Search className="h-4 w-4 text-[#9CA3AF] shrink-0" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search in conversation"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages in this chat..."
            autoFocus
            className="flex-1 text-sm text-[#101828] placeholder:text-[#9CA3AF] focus:outline-none"
          />
          {searchQuery && (
            <span className="text-[11px] font-bold text-[#E30076] tabular-nums">
              {visibleMessages.length} found
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setSearchQuery("");
            }}
            aria-label="Close message search"
            className="h-7 w-7 rounded-full hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {forwardNotice && (
        <div className="px-4 py-2 bg-[#ECFDF5] border-b border-[#A7F3D0] text-xs font-bold text-[#047857] flex items-center justify-between">
          <span>{forwardNotice}</span>
          <button
            type="button"
            onClick={() => setForwardNotice("")}
            aria-label="Dismiss notice"
            className="cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Message Feed */}
      <div
        ref={feedRef}
        onScroll={() => {
          const el = feedRef.current;
          if (!el) return;
          const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
          setShowScrollBottom(distFromBottom > 240);
        }}
        className="relative flex-1 overflow-y-auto px-3.5 sm:px-6 py-4 space-y-3"
      >
        {messages === undefined && !error && (
          <p className="text-sm text-center text-[#6A7282] py-10">Loading conversation…</p>
        )}

        {messages && visibleMessages.length === 0 && (
          <div className="py-14 text-center space-y-2">
            <div className="mx-auto h-12 w-12 rounded-full bg-[#FCE7F3] text-[#E30076] flex items-center justify-center">
              {mode === "group" ? (
                <Users className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Heart className="h-5 w-5 fill-current" aria-hidden="true" />
              )}
            </div>
            <p className="text-sm font-bold text-[#101828]">
              {searchQuery
                ? "No matching messages"
                : mode === "self"
                  ? "Your personal space"
                  : mode === "group"
                    ? `Welcome to ${threadTitle}`
                    : `Say hello to ${peerName}`}
            </p>
            <p className="text-xs text-[#6A7282] max-w-xs mx-auto">
              {searchQuery
                ? "Try a different keyword to search this conversation."
                : mode === "self"
                  ? "Save quick notes, checklists, voice notes, and photos just for yourself."
                  : "Send texts, photos, voice notes, reactions, and replies in real time."}
            </p>
          </div>
        )}

        {visibleMessages.map((msg) => {
          const own = msg.author === currentUid || mode === "self";
          const dateLabel = formatDateHeading(msg.createdAtMs);
          const showDatePill = dateLabel !== lastDateLabel;
          lastDateLabel = dateLabel;

          const isHiddenMsg = (msg.hiddenBy ?? []).includes(currentUid);
          const isRevealed = Boolean(revealedHiddenIds[msg.id]);
          const isStarred = (msg.starredBy ?? []).includes(currentUid);
          const reactionEntries = Object.entries(msg.reactions ?? {});

          return (
            <div key={msg.id} className="space-y-3">
              {showDatePill && (
                <div className="flex justify-center pt-1">
                  <span className="rounded-full bg-white shadow-[0_2px_10px_rgba(16,24,40,0.06)] px-4 py-1 text-[12px] font-medium text-[#6A7282]">
                    {dateLabel}
                  </span>
                </div>
              )}

              <div className={`flex items-end gap-1.5 ${own ? "justify-end" : "justify-start"}`}>
                {own && !msg.deletedForEveryone && (
                  <button
                    type="button"
                    aria-label="Message actions"
                    onClick={() => setActiveActionMsg(msg)}
                    className="h-7 w-7 rounded-full hover:bg-pink-100/70 text-[#9CA3AF] hover:text-[#C4005C] flex items-center justify-center shrink-0 mb-1 cursor-pointer"
                  >
                    <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}

                <div
                  className={`relative max-w-[80%] sm:max-w-[66%] px-3.5 py-2.5 text-[14.5px] leading-relaxed break-words whitespace-pre-wrap shadow-[0_4px_14px_-4px_rgba(16,24,40,0.08)] ${
                    own
                      ? "bg-[#FCE7F3] text-[#101828] rounded-[20px] rounded-tr-[6px]"
                      : "bg-white text-[#101828] rounded-[20px] rounded-tl-[6px]"
                  }`}
                >
                  {/* Group Sender Name */}
                  {mode === "group" && !own && (
                    <p className="text-[11px] font-extrabold text-[#C4005C] mb-1">
                      {msg.authorName || group?.memberNames[msg.author] || "Member"}
                    </p>
                  )}

                  {/* Forwarded Label */}
                  {msg.forwarded && !msg.deletedForEveryone && (
                    <p className="text-[11px] italic text-[#6A7282] inline-flex items-center gap-1 mb-1">
                      <Forward className="h-3 w-3" aria-hidden="true" />
                      Forwarded
                    </p>
                  )}

                  {/* Quoted Reply Preview */}
                  {msg.replyToText && !msg.deletedForEveryone && (
                    <div className="mb-2 rounded-xl border-l-4 border-[#E30076] bg-white/75 px-2.5 py-1.5 text-xs">
                      <p className="font-bold text-[#C4005C] truncate">
                        {msg.replyToAuthor || "Message"}
                      </p>
                      <p className="text-[#4B5563] truncate">{msg.replyToText}</p>
                    </div>
                  )}

                  {/* Deleted / Hidden / Normal Content */}
                  {msg.deletedForEveryone ? (
                    <p className="text-xs italic text-[#6A7282]">This message was deleted.</p>
                  ) : isHiddenMsg && !isRevealed ? (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedHiddenIds((prev) => ({ ...prev, [msg.id]: true }))
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-white/80 border border-pink-200 px-3 py-2 text-xs font-bold text-[#C4005C] hover:bg-white cursor-pointer"
                    >
                      <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Hidden message · Tap to reveal</span>
                    </button>
                  ) : (
                    <>
                      {isHiddenMsg && isRevealed && (
                        <div className="mb-1.5 flex items-center justify-between gap-2 text-[10.5px] font-bold text-[#C4005C]">
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3 w-3" aria-hidden="true" />
                            Hidden message revealed
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedHiddenIds((prev) => ({ ...prev, [msg.id]: false }))
                            }
                            className="underline cursor-pointer"
                          >
                            Hide again
                          </button>
                        </div>
                      )}
                      {msg.imageUrl && (
                        <button
                          type="button"
                          onClick={() => setLightboxImage(msg.imageUrl ?? null)}
                          aria-label="Preview photo full screen"
                          className="block mb-2 w-full rounded-xl overflow-hidden cursor-pointer"
                        >
                          <img
                            src={msg.imageUrl}
                            alt="Shared attachment"
                            className="max-h-64 w-full rounded-xl object-cover hover:opacity-95 transition-opacity"
                          />
                        </button>
                      )}
                      {msg.audioUrl && (
                        <div className="mb-1.5 flex items-center gap-2">
                          <audio
                            controls
                            src={msg.audioUrl}
                            className="h-9 max-w-[220px] sm:max-w-[260px]"
                          />
                        </div>
                      )}
                      {msg.text && <p>{msg.text}</p>}
                    </>
                  )}

                  {/* Footer Metadata: Star + Edited + Time + Read Ticks */}
                  <div className="mt-1 flex items-center justify-end gap-1.5 text-[11px] text-[#9CA3AF] tabular-nums">
                    {isStarred && (
                      <Star
                        className="h-3 w-3 text-[#E30076] fill-[#E30076]"
                        aria-label="Starred"
                      />
                    )}
                    {msg.editedAtMs && !msg.deletedForEveryone && (
                      <span className="italic text-[10.5px]">edited</span>
                    )}
                    <span>{formatMessageTime(msg.createdAtMs)}</span>
                    {(() => {
                      const tick = resolveMessageTickStatus({
                        message: msg,
                        currentUid,
                        mode,
                        readReceiptsEnabled,
                      });
                      if (tick === "sent") {
                        return (
                          <Check
                            data-testid="msg-tick-sent"
                            className="h-3.5 w-3.5 text-[#9CA3AF]"
                            aria-label="Sent"
                          />
                        );
                      }
                      if (tick === "delivered") {
                        return (
                          <CheckCheck
                            data-testid="msg-tick-delivered"
                            className="h-3.5 w-3.5 text-[#9CA3AF]"
                            aria-label="Delivered"
                          />
                        );
                      }
                      if (tick === "read") {
                        return (
                          <CheckCheck
                            data-testid="msg-tick-read"
                            className="h-3.5 w-3.5 text-[#0EA5E9]"
                            aria-label="Read"
                          />
                        );
                      }
                      return null;
                    })()}
                  </div>

                  {/* Emoji Reactions Bar */}
                  {reactionEntries.length > 0 && !msg.deletedForEveryone && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {reactionEntries.map(([reactorUid, emoji]) => (
                        <button
                          key={`${reactorUid}-${emoji}`}
                          type="button"
                          onClick={() => {
                            if (onReactMessage) void onReactMessage(msg.id, emoji);
                          }}
                          className="rounded-full bg-white border border-pink-100 px-1.5 py-0.5 text-xs shadow-sm cursor-pointer"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {!own && !msg.deletedForEveryone && (
                  <button
                    type="button"
                    aria-label="Message actions"
                    onClick={() => setActiveActionMsg(msg)}
                    className="h-7 w-7 rounded-full hover:bg-pink-100/70 text-[#9CA3AF] hover:text-[#C4005C] flex items-center justify-center shrink-0 mb-1 cursor-pointer"
                  >
                    <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
        <div ref={listEndRef} />

        {showScrollBottom && (
          <button
            type="button"
            aria-label="Jump to latest messages"
            onClick={() => listEndRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="sticky bottom-3 left-full -translate-x-2 h-10 w-10 rounded-full bg-white text-[#E30076] shadow-lg border border-pink-100 flex items-center justify-center hover:bg-[#FFF5FA] cursor-pointer"
          >
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Bottom Composer with Edit/Reply Preview, Photo, Voice Note, Emoji, Send */}
      <form
        onSubmit={handleFormSubmit}
        className="px-3 sm:px-5 py-3 pb-safe bg-white border-t border-pink-100/70 shrink-0 space-y-2"
      >
        {(error || sendError) && (
          <p role="alert" className="text-xs font-semibold text-[#9F1239] px-2">
            {sendError || error}
          </p>
        )}

        {editingMsg && (
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFF0F7] border-l-4 border-[#E30076] px-3 py-2">
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-[#C4005C]">Editing message</p>
              <p className="text-xs text-[#4B5563] truncate">{editingMsg.text}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingMsg(null);
                setDraft("");
              }}
              aria-label="Cancel edit"
              className="h-7 w-7 rounded-full hover:bg-white text-[#6B7280] flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {replyTo && !editingMsg && (
          <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFF5FA] border-l-4 border-[#E30076] px-3 py-2">
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-[#C4005C]">
                Replying to {replyTo.authorName}
              </p>
              <p className="text-xs text-[#4B5563] truncate">{replyTo.text}</p>
            </div>
            <button
              type="button"
              onClick={() => setReplyTo(null)}
              aria-label="Cancel reply"
              className="h-7 w-7 rounded-full hover:bg-white text-[#6B7280] flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {pendingImage && (
          <div className="flex items-center gap-3 rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2">
            <img
              src={pendingImage}
              alt="Pending attachment"
              className="h-14 w-14 rounded-xl object-cover"
            />
            <span className="text-xs font-semibold text-[#374151] flex-1">Photo ready to send</span>
            <button
              type="button"
              onClick={() => setPendingImage("")}
              aria-label="Remove attachment"
              className="h-8 w-8 rounded-full hover:bg-pink-50 text-[#6B7280] flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {pendingAudio && (
          <div className="flex items-center gap-2 rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2">
            <audio controls src={pendingAudio.url} className="h-8 flex-1" />
            <button
              type="button"
              onClick={() => setPendingAudio(null)}
              aria-label="Discard voice note"
              className="h-8 w-8 rounded-full hover:bg-pink-50 text-[#6B7280] flex items-center justify-center cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {recording && (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#FFF0F7] border border-pink-200 px-3.5 py-2.5">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#C4005C]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444] animate-pulse" />
              <span>Recording voice note… {formatRecTime(recSeconds)}</span>
            </div>
            <button
              type="button"
              onClick={stopVoiceRecording}
              className="rounded-full bg-[#E30076] text-white px-3 py-1 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Square className="h-3 w-3 fill-current" aria-hidden="true" />
              Stop
            </button>
          </div>
        )}

        {emojiOpen && (
          <div className="grid grid-cols-8 gap-1.5 pb-1">
            {QUICK_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setDraft((prev) => `${prev}${emoji}`)}
                className="h-9 rounded-xl bg-[#FFF5FA] hover:bg-[#FCE7F3] text-lg flex items-center justify-center cursor-pointer"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-end gap-1.5 sm:gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => void handleImagePick(e)}
            className="hidden"
          />
          <button
            type="button"
            aria-label="Attach photo"
            onClick={() => fileInputRef.current?.click()}
            className="h-[44px] w-[44px] rounded-full bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#E30076] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <Plus className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="Toggle emoji picker"
            aria-expanded={emojiOpen}
            onClick={() => setEmojiOpen((prev) => !prev)}
            className="h-[44px] w-8 text-[#9CA3AF] hover:text-[#E30076] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <Smile className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex-1">
            <label htmlFor="partner-chat-input" className="sr-only">
              Type a message
            </label>
            <textarea
              id="partner-chat-input"
              rows={1}
              maxLength={2000}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (sendError) setSendError("");
              }}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="w-full min-h-[44px] max-h-28 resize-none rounded-full bg-[#FFF8FB] border border-pink-100 px-4 py-2.5 text-[15px] text-[#101828] placeholder:text-[#9CA3AF] focus:border-[#E30076] focus:bg-white focus:outline-none transition-colors"
            />
          </div>

          {!draft.trim() && !pendingImage && !pendingAudio ? (
            <button
              type="button"
              onClick={() => {
                if (recording) stopVoiceRecording();
                else void startVoiceRecording();
              }}
              aria-label={recording ? "Stop voice recording" : "Record voice note"}
              className={`h-[44px] w-[44px] rounded-full inline-flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer ${
                recording
                  ? "bg-[#EF4444] text-white shadow-md"
                  : "bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#E30076]"
              }`}
            >
              {recording ? (
                <Square className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Mic className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          ) : (
            <button
              type="submit"
              disabled={sending || messages === undefined}
              aria-label="Send message"
              className="h-[44px] w-[44px] rounded-full bg-[#E30076] hover:bg-[#C4005C] text-white inline-flex items-center justify-center shadow-[0_6px_16px_rgba(227,0,118,0.3)] disabled:opacity-40 shrink-0 transition-transform active:scale-95 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      {/* Per-Message WhatsApp Action Sheet (React, Reply, Star, Hide, Forward, Delete) */}
      {activeActionMsg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Message actions"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-sm rounded-t-[28px] sm:rounded-[28px] bg-white p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#101828]">Message Options</h3>
              <button
                type="button"
                onClick={() => setActiveActionMsg(null)}
                aria-label="Close message options"
                className="h-8 w-8 rounded-full hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Quick Emoji Reactions */}
            {onReactMessage && (
              <div className="flex items-center justify-between gap-1 rounded-2xl bg-[#FFF5FA] p-2">
                {REACTION_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={`React with ${emoji}`}
                    onClick={() => {
                      const id = activeActionMsg.id;
                      setActiveActionMsg(null);
                      void onReactMessage(id, emoji);
                    }}
                    className="h-10 w-10 rounded-full hover:bg-white text-xl flex items-center justify-center cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  const authorLabel =
                    activeActionMsg.author === currentUid
                      ? "You"
                      : activeActionMsg.authorName || peerName;
                  setEditingMsg(null);
                  setReplyTo({
                    id: activeActionMsg.id,
                    authorName: authorLabel,
                    text:
                      activeActionMsg.text ||
                      (activeActionMsg.audioUrl ? "🎤 Voice note" : "📷 Photo"),
                  });
                  setActiveActionMsg(null);
                }}
                className="w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF5FA] text-left text-sm font-bold text-[#101828] flex items-center gap-3 cursor-pointer"
              >
                <Reply className="h-4 w-4 text-[#E30076]" aria-hidden="true" />
                Reply
              </button>

              {activeActionMsg.text && (
                <button
                  type="button"
                  onClick={() => {
                    const txt = activeActionMsg.text;
                    setActiveActionMsg(null);
                    void navigator.clipboard?.writeText(txt).catch(() => {});
                    setForwardNotice("Message copied to clipboard");
                  }}
                  className="w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF5FA] text-left text-sm font-bold text-[#101828] flex items-center gap-3 cursor-pointer"
                >
                  <Copy className="h-4 w-4 text-[#E30076]" aria-hidden="true" />
                  Copy Text
                </button>
              )}

              {onEditMessage &&
                activeActionMsg.author === currentUid &&
                activeActionMsg.text &&
                !activeActionMsg.deletedForEveryone && (
                  <button
                    type="button"
                    onClick={() => {
                      setReplyTo(null);
                      setEditingMsg(activeActionMsg);
                      setDraft(activeActionMsg.text);
                      setActiveActionMsg(null);
                    }}
                    className="w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF5FA] text-left text-sm font-bold text-[#101828] flex items-center gap-3 cursor-pointer"
                  >
                    <Pencil className="h-4 w-4 text-[#E30076]" aria-hidden="true" />
                    Edit Message
                  </button>
                )}

              {onToggleStarMessage && (
                <button
                  type="button"
                  onClick={() => {
                    const starred = (activeActionMsg.starredBy ?? []).includes(currentUid);
                    const id = activeActionMsg.id;
                    setActiveActionMsg(null);
                    void onToggleStarMessage(id, !starred);
                  }}
                  className="w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF5FA] text-left text-sm font-bold text-[#101828] flex items-center gap-3 cursor-pointer"
                >
                  <Star className="h-4 w-4 text-[#E30076]" aria-hidden="true" />
                  {(activeActionMsg.starredBy ?? []).includes(currentUid)
                    ? "Unstar Message"
                    : "Star Message"}
                </button>
              )}

              {onToggleHideMessage && (
                <button
                  type="button"
                  onClick={() => {
                    const hidden = (activeActionMsg.hiddenBy ?? []).includes(currentUid);
                    const id = activeActionMsg.id;
                    setActiveActionMsg(null);
                    void onToggleHideMessage(id, !hidden);
                  }}
                  className="w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF5FA] text-left text-sm font-bold text-[#101828] flex items-center gap-3 cursor-pointer"
                >
                  <EyeOff className="h-4 w-4 text-[#E30076]" aria-hidden="true" />
                  {(activeActionMsg.hiddenBy ?? []).includes(currentUid)
                    ? "Unhide Message"
                    : "Hide Message"}
                </button>
              )}

              {onForwardMessage && forwardTargets && (
                <button
                  type="button"
                  onClick={() => {
                    const m = activeActionMsg;
                    setActiveActionMsg(null);
                    setForwardQuery("");
                    setForwardingMsg(m);
                  }}
                  className="w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF5FA] text-left text-sm font-bold text-[#101828] flex items-center gap-3 cursor-pointer"
                >
                  <Forward className="h-4 w-4 text-[#E30076]" aria-hidden="true" />
                  Forward Message
                </button>
              )}

              {onDeleteMessage && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const id = activeActionMsg.id;
                      setActiveActionMsg(null);
                      void onDeleteMessage(id, false);
                    }}
                    className="w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF1F5] text-left text-sm font-bold text-[#BE123C] flex items-center gap-3 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Delete for Me
                  </button>
                  {activeActionMsg.author === currentUid && (
                    <button
                      type="button"
                      onClick={() => {
                        const id = activeActionMsg.id;
                        setActiveActionMsg(null);
                        void onDeleteMessage(id, true);
                      }}
                      className="w-full min-h-[42px] px-3.5 rounded-xl hover:bg-[#FFF1F5] text-left text-sm font-bold text-[#9F1239] flex items-center gap-3 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete for Everyone
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Forward Message Modal */}
      {forwardingMsg && forwardTargets && onForwardMessage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Forward message"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-sm rounded-t-[28px] sm:rounded-[28px] bg-white p-5 space-y-3 max-h-[80dvh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-[#101828]">Forward to…</h3>
              <button
                type="button"
                onClick={() => setForwardingMsg(null)}
                aria-label="Close forward modal"
                className="h-8 w-8 rounded-full hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="relative">
              <Search
                className="h-4 w-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search chats to forward to"
                value={forwardQuery}
                onChange={(e) => setForwardQuery(e.target.value)}
                placeholder="Search partner, group, or chat..."
                className="w-full min-h-[40px] rounded-xl border border-pink-100 bg-[#FFF8FB] pl-9 pr-3 text-xs text-[#101828] focus:border-[#E30076] focus:outline-none"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5">
              {forwardTargets.hasPartner &&
                (!forwardQuery.trim() ||
                  forwardTargets.partnerLabel
                    .toLowerCase()
                    .includes(forwardQuery.trim().toLowerCase())) && (
                  <button
                    type="button"
                    onClick={async () => {
                      const m = forwardingMsg;
                      setForwardingMsg(null);
                      try {
                        await onForwardMessage({ scope: "partner", id: "partner" }, m);
                        setForwardNotice(`Forwarded to ${forwardTargets.partnerLabel}`);
                      } catch (cause) {
                        setSendError(
                          cause instanceof Error ? cause.message : "Could not forward message."
                        );
                      }
                    }}
                    className="w-full rounded-xl border border-pink-100 bg-[#FFF5FA] px-3.5 py-2.5 text-left text-sm font-bold text-[#101828] flex items-center justify-between cursor-pointer"
                  >
                    <span>{forwardTargets.partnerLabel}</span>
                    <span className="text-[11px] text-[#E30076]">Partner</span>
                  </button>
                )}
              {forwardTargets.groupChats
                .filter(
                  (g) =>
                    !forwardQuery.trim() ||
                    g.name.toLowerCase().includes(forwardQuery.trim().toLowerCase())
                )
                .map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={async () => {
                      const m = forwardingMsg;
                      setForwardingMsg(null);
                      try {
                        await onForwardMessage({ scope: "group", id: g.id }, m);
                        setForwardNotice(`Forwarded to ${g.name}`);
                      } catch (cause) {
                        setSendError(
                          cause instanceof Error ? cause.message : "Could not forward message."
                        );
                      }
                    }}
                    className="w-full rounded-xl border border-gray-100 hover:bg-[#FFF5FA] px-3.5 py-2.5 text-left text-sm font-bold text-[#101828] flex items-center justify-between cursor-pointer"
                  >
                    <span className="truncate">{g.name}</span>
                    <span className="text-[11px] text-[#6A7282]">Group</span>
                  </button>
                ))}
              {forwardTargets.directChats
                .filter((c) => {
                  if (!forwardQuery.trim()) return true;
                  const otherUid = c.participants.find((id) => id !== currentUid) ?? "";
                  const otherName = c.participantNames[otherUid] || "Contact";
                  return otherName.toLowerCase().includes(forwardQuery.trim().toLowerCase());
                })
                .map((c) => {
                  const otherUid = c.participants.find((id) => id !== currentUid) ?? "";
                  const otherName = c.participantNames[otherUid] || "Contact";
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={async () => {
                        const m = forwardingMsg;
                        setForwardingMsg(null);
                        try {
                          await onForwardMessage(
                            { scope: "direct", id: c.id, recipientUid: otherUid },
                            m
                          );
                          setForwardNotice(`Forwarded to ${otherName}`);
                        } catch (cause) {
                          setSendError(
                            cause instanceof Error ? cause.message : "Could not forward message."
                          );
                        }
                      }}
                      className="w-full rounded-xl border border-gray-100 hover:bg-[#FFF5FA] px-3.5 py-2.5 text-left text-sm font-bold text-[#101828] flex items-center justify-between cursor-pointer"
                    >
                      <span className="truncate">{otherName}</span>
                      <span className="text-[11px] text-[#6A7282]">Chat</span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Photo Lightbox */}
      {lightboxImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Close photo preview"
            className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <img
            src={lightboxImage}
            alt="Full screen attachment"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85dvh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}

      {/* Group Info Drawer */}
      {groupInfoOpen && mode === "group" && group && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Group info"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white p-5 space-y-4 max-h-[85dvh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-11 w-11 rounded-full bg-[#FCE7F3] text-[#C4005C] flex items-center justify-center shrink-0">
                  <Users className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-[#101828] truncate">{group.name}</h3>
                  <p className="text-xs text-[#6A7282]">{group.memberUids.length} members</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setGroupInfoOpen(false);
                  setAddingMembers(false);
                }}
                aria-label="Close group info"
                className="h-9 w-9 rounded-full hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {group.description && (
              <p className="text-xs text-[#4B5563] rounded-xl bg-[#FFF8FB] border border-pink-100 p-3">
                {group.description}
              </p>
            )}

            {/* Quick Group Actions */}
            <div className="grid grid-cols-3 gap-2">
              {onStartCall && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setGroupInfoOpen(false);
                      void onStartCall("audio");
                    }}
                    className="min-h-[42px] rounded-xl bg-[#FFF0F7] text-[#C4005C] text-xs font-bold flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    Audio Call
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setGroupInfoOpen(false);
                      void onStartCall("video");
                    }}
                    className="min-h-[42px] rounded-xl bg-[#FFF0F7] text-[#C4005C] text-xs font-bold flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer"
                  >
                    <Video className="h-4 w-4" aria-hidden="true" />
                    Video Call
                  </button>
                </>
              )}
              {onAddGroupMember && (
                <button
                  type="button"
                  onClick={() => void openAddMemberSearch()}
                  className="min-h-[42px] rounded-xl bg-[#FFF0F7] text-[#C4005C] text-xs font-bold flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  Add Member
                </button>
              )}
            </div>

            {addingMembers && onAddGroupMember ? (
              <div className="flex-1 overflow-y-auto space-y-2">
                <input
                  type="search"
                  value={memberSearch}
                  onChange={(e) => void handleMemberSearchChange(e.target.value)}
                  placeholder="Search exact @username..."
                  className="w-full min-h-[40px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3 text-xs text-[#101828]"
                />
                {memberResults.length === 0 ? (
                  <p className="text-xs text-center text-[#6A7282] py-4">
                    {memberSearch.trim()
                      ? "No user found with that exact @username."
                      : "For privacy, contacts stay hidden until you search by exact @username."}
                  </p>
                ) : (
                  memberResults.map((person) => (
                    <button
                      key={person.uid}
                      type="button"
                      onClick={async () => {
                        await onAddGroupMember(person);
                        setMemberResults((prev) => prev.filter((u) => u.uid !== person.uid));
                      }}
                      className="w-full rounded-xl border border-gray-100 hover:bg-[#FFF5FA] p-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <span className="text-xs font-bold text-[#101828]">{person.name}</span>
                      <span className="rounded-full bg-[#E30076] text-white px-2.5 py-0.5 text-[10px] font-bold">
                        Add
                      </span>
                    </button>
                  ))
                )}
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C6A7B]">
                  Participants
                </p>
                {group.memberUids.map((uid) => {
                  const canTap = uid !== currentUid && Boolean(onViewMemberProfile);
                  return (
                    <button
                      key={uid}
                      type="button"
                      disabled={!canTap}
                      onClick={() => {
                        if (canTap && onViewMemberProfile) {
                          setGroupInfoOpen(false);
                          onViewMemberProfile(uid);
                        }
                      }}
                      className={`w-full rounded-xl border border-gray-100 px-3 py-2 flex items-center justify-between gap-2 text-left ${
                        canTap ? "hover:border-pink-200 hover:bg-[#FFF8FB] cursor-pointer" : "cursor-default"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar
                          name={group.memberNames[uid] || "Member"}
                          photoUrl={group.memberPhotos[uid] || ""}
                          size="sm"
                          ring={false}
                        />
                        <span className="text-sm font-bold text-[#101828] truncate">
                          {uid === currentUid ? "You" : group.memberNames[uid] || "Member"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {group.adminUids.includes(uid) && (
                          <span className="rounded-full bg-[#FFEAF4] px-2 py-0.5 text-[10px] font-extrabold text-[#C4005C]">
                            Admin
                          </span>
                        )}
                        {canTap && (
                          <Eye className="h-3.5 w-3.5 text-[#C4005C]" aria-hidden="true" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {onLeaveGroup && (
              <button
                type="button"
                onClick={async () => {
                  setGroupInfoOpen(false);
                  await onLeaveGroup();
                }}
                className="w-full min-h-[42px] rounded-xl border border-[#FECDD3] bg-[#FFF1F5] text-xs font-extrabold text-[#BE123C] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Leave Group
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
