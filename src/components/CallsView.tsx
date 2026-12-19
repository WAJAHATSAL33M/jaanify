import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  Check,
  Clock,
  Phone,
  PhoneMissed,
  Plus,
  Search,
  Settings,
  Users,
  Video,
  X,
} from "lucide-react";
import {
  resolveDirectoryPickerList,
  type SavedMobileContact,
} from "../couple/contacts";
import {
  formatCallDuration,
  type CallRecord,
  type CallType,
  type DirectoryUser,
  type GroupChat,
} from "../couple/model";
import { UserAvatar } from "./UserAvatar";

type CallFilter = "all" | "missed" | "incoming" | "outgoing";

interface CallsViewProps {
  currentUid: string;
  calls: CallRecord[];
  groupChats: GroupChat[];
  liveDirectoryUsers?: DirectoryUser[];
  savedContacts: SavedMobileContact[];
  existingChatPeerUids: ReadonlySet<string>;
  callError?: string;
  onClearCallError?: () => void;
  alertCount: number;
  partnerContact: { uid: string; name: string; photo: string } | null;
  onImportContacts: (incoming: SavedMobileContact[]) => void;
  onStartCall: (target: { uid: string; name: string; photo: string }, callType: CallType) => Promise<void>;
  onStartGroupCall: (params: {
    groupId?: string;
    groupName: string;
    participantUids: string[];
    callType: CallType;
  }) => Promise<void>;
  onSearchUsers: (queryText: string) => Promise<DirectoryUser[]>;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
}

function formatCallDateTime(ms: number | null): string {
  if (!ms) return "Just now";
  const d = new Date(ms);
  const now = new Date();
  const timeStr = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (d.toDateString() === now.toDateString()) {
    return `Today · ${timeStr}`;
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) {
    return `Yesterday · ${timeStr}`;
  }
  return `${d.toLocaleDateString([], { month: "short", day: "numeric" })} · ${timeStr}`;
}

export function CallsView({
  currentUid,
  calls,
  groupChats,
  liveDirectoryUsers,
  savedContacts,
  existingChatPeerUids,
  callError,
  onClearCallError,
  alertCount,
  partnerContact,
  onImportContacts,
  onStartCall,
  onStartGroupCall,
  onSearchUsers,
  onOpenNotifications,
  onOpenSettings,
}: CallsViewProps) {
  const [filter, setFilter] = useState<CallFilter>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [brandFailed, setBrandFailed] = useState(false);

  // New Call contact & group picker modal
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerMode, setPickerMode] = useState<"direct" | "group">("direct");
  const [pickerQuery, setPickerQuery] = useState("");
  const [pickerResults, setPickerResults] = useState<DirectoryUser[]>([]);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [selectedCallContacts, setSelectedCallContacts] = useState<DirectoryUser[]>([]);

  async function openCallPicker(initialMode: "direct" | "group" = "direct") {
    setPickerOpen(true);
    setPickerMode(initialMode);
    setPickerQuery("");
    setSelectedCallContacts([]);
    const source = liveDirectoryUsers ?? [];
    setPickerResults(
      resolveDirectoryPickerList({
        directoryUsers: source,
        queryText: "",
        savedContacts,
        existingChatPeerUids,
        partnerUid: partnerContact?.uid ?? null,
      })
    );
    if (source.length === 0) {
      setPickerLoading(true);
      try {
        const users = await onSearchUsers("");
        setPickerResults(
          resolveDirectoryPickerList({
            directoryUsers: users,
            queryText: "",
            savedContacts,
            existingChatPeerUids,
            partnerUid: partnerContact?.uid ?? null,
          })
        );
      } finally {
        setPickerLoading(false);
      }
    }
  }

  async function handlePickerSearch(nextQuery: string) {
    setPickerQuery(nextQuery);
    if (liveDirectoryUsers && liveDirectoryUsers.length > 0) {
      setPickerResults(
        resolveDirectoryPickerList({
          directoryUsers: liveDirectoryUsers,
          queryText: nextQuery,
          savedContacts,
          existingChatPeerUids,
          partnerUid: partnerContact?.uid ?? null,
        })
      );
      return;
    }
    setPickerLoading(true);
    try {
      const users = await onSearchUsers(nextQuery);
      setPickerResults(
        resolveDirectoryPickerList({
          directoryUsers: users,
          queryText: nextQuery,
          savedContacts,
          existingChatPeerUids,
          partnerUid: partnerContact?.uid ?? null,
        })
      );
    } finally {
      setPickerLoading(false);
    }
  }

  function toggleCallContact(contact: DirectoryUser) {
    setSelectedCallContacts((prev) =>
      prev.some((c) => c.uid === contact.uid)
        ? prev.filter((c) => c.uid !== contact.uid)
        : [...prev, contact]
    );
  }

  const normalizedQuery = searchText.trim().toLowerCase();

  const filteredCalls = calls.filter((call) => {
    const isOutgoing = call.callerUid === currentUid;
    const isMissed = call.status === "missed" || call.status === "declined";
    const displayTitle = call.isGroupCall
      ? call.groupName || call.calleeName
      : isOutgoing
        ? call.calleeName
        : call.callerName;

    if (filter === "missed" && !isMissed) return false;
    if (filter === "incoming" && (isOutgoing || isMissed)) return false;
    if (filter === "outgoing" && !isOutgoing) return false;

    if (normalizedQuery && !displayTitle.toLowerCase().includes(normalizedQuery)) {
      return false;
    }
    return true;
  });

  const filterPills: Array<{ id: CallFilter; label: string }> = [
    { id: "all", label: "All Calls" },
    { id: "missed", label: "Missed" },
    { id: "incoming", label: "Incoming" },
    { id: "outgoing", label: "Outgoing" },
  ];

  return (
    <div className="flex flex-col min-h-full">
      {/* Top Brand Header matching ref-calls.png */}
      <header className="px-4 sm:px-6 pt-3.5 pb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          {!brandFailed ? (
            <img
              src="/pwa-192x192.png"
              alt="Jaanify"
              referrerPolicy="no-referrer"
              onError={() => setBrandFailed(true)}
              className="h-10 w-10 rounded-[12px] object-cover shadow-[0_4px_12px_rgba(227,0,118,0.22)] shrink-0"
            />
          ) : (
            <div className="h-10 w-10 rounded-[12px] bg-[#E30076] text-white font-extrabold text-lg flex items-center justify-center shrink-0">
              J
            </div>
          )}
          <span className="text-[22px] font-extrabold tracking-tight text-[#E30076]">Jaanify</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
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

      <div className="px-4 sm:px-6 pb-6 space-y-4">
        {/* Calls Title + New Call + Group Call + Search */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div>
            <h1 className="text-[26px] font-black tracking-tight text-[#101828] leading-tight">
              Calls
            </h1>
            <p className="text-[13px] text-[#6A7282] mt-0.5">Call anyone or start a group call</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void openCallPicker("group")}
              aria-label="Start group call"
              className="h-11 w-11 rounded-full bg-white shadow-[0_4px_16px_-2px_rgba(227,0,118,0.12)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Users className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => void openCallPicker("direct")}
              aria-label="Start new call"
              className="h-11 w-11 rounded-full jaanify-pink-btn text-white shadow-[0_4px_14px_rgba(227,0,118,0.28)] flex items-center justify-center cursor-pointer"
            >
              <Plus className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Search calls"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((prev) => !prev)}
              className="h-11 w-11 rounded-full bg-white shadow-[0_4px_16px_-2px_rgba(227,0,118,0.12)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {callError && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FFF1F5] border border-[#FECDD3] px-4 py-3 text-xs font-semibold text-[#9F1239] flex items-center justify-between gap-2"
          >
            <span>{callError}</span>
            {onClearCallError && (
              <button
                type="button"
                onClick={onClearCallError}
                aria-label="Dismiss call error"
                className="text-[#9F1239] hover:text-[#881337] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {searchOpen && (
          <div className="relative">
            <Search
              className="h-4 w-4 text-[#9CA3AF] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Filter recent calls"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search call history by name or group..."
              className="w-full min-h-[46px] rounded-2xl bg-white shadow-[0_4px_18px_-4px_rgba(227,0,118,0.08)] pl-10 pr-4 text-[14px] text-[#101828] placeholder:text-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#E30076]/20"
            />
          </div>
        )}

        {/* 4 Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter calls"
          className="flex items-center gap-1.5 sm:gap-2 pb-0.5"
        >
          {filterPills.map((pill) => {
            const active = filter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(pill.id)}
                className={`flex-1 sm:flex-none min-h-[40px] px-2.5 sm:px-4 rounded-full text-[12.5px] sm:text-[13px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? "bg-[#C4005C] text-white shadow-[0_6px_16px_rgba(196,0,92,0.28)]"
                    : "bg-white text-[#374151] shadow-[0_3px_12px_-3px_rgba(227,0,118,0.08)] hover:bg-[#FFF5FA]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* Call History Cards */}
        <div className="space-y-3">
          {filteredCalls.length === 0 ? (
            <div className="jaanify-card rounded-[24px] p-7 text-center space-y-3">
              <div className="mx-auto h-12 w-12 rounded-full bg-[#FFF0F7] text-[#E30076] flex items-center justify-center">
                <Phone className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-[15px] font-extrabold text-[#101828]">No calls here yet</h2>
                <p className="text-[13px] text-[#6A7282] mt-1">
                  Start a 1-on-1 or group audio/video call with anyone on Jaanify.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void openCallPicker("direct")}
                className="min-h-[44px] px-5 rounded-full jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                Start a call
              </button>
            </div>
          ) : (
            filteredCalls.map((call) => {
              const isOutgoing = call.callerUid === currentUid;
              const isMissed = call.status === "missed" || call.status === "declined";
              const peerUid = isOutgoing ? call.calleeUid : call.callerUid;
              const peerName = call.isGroupCall
                ? call.groupName || call.calleeName
                : isOutgoing
                  ? call.calleeName
                  : call.callerName;
              const peerPhoto = isOutgoing ? call.calleePhoto : call.callerPhoto;
              const durationLabel = formatCallDuration(call.durationSec);

              return (
                <article
                  key={call.id}
                  className="jaanify-card rounded-[22px] p-3.5 sm:p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {call.isGroupCall ? (
                      <div className="relative h-12 w-12 rounded-full bg-[#FCE7F3] text-[#C4005C] flex items-center justify-center shrink-0">
                        <Users className="h-5 w-5" aria-hidden="true" />
                        <span className="absolute -bottom-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E30076] text-white text-[9.5px] font-extrabold flex items-center justify-center ring-2 ring-white tabular-nums">
                          {call.participants.length}
                        </span>
                      </div>
                    ) : (
                      <UserAvatar name={peerName} photoUrl={peerPhoto} size="md" ring={false} />
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h3 className="text-[15px] font-extrabold text-[#101828] truncate">
                          {peerName}
                        </h3>
                        {call.isGroupCall && (
                          <span className="rounded-full bg-[#FFEAF4] px-2 py-0.5 text-[10px] font-extrabold text-[#C4005C] shrink-0">
                            Group
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[12px] font-semibold">
                        {isMissed ? (
                          <>
                            <PhoneMissed className="h-3.5 w-3.5 text-[#EF4444] shrink-0" aria-hidden="true" />
                            <span className="text-[#EF4444]">Missed call</span>
                          </>
                        ) : isOutgoing ? (
                          <>
                            <ArrowUpRight className="h-3.5 w-3.5 text-[#E30076] shrink-0" aria-hidden="true" />
                            <span className="text-[#4B5563]">
                              {call.isGroupCall ? "Group call" : "Outgoing call"}
                            </span>
                          </>
                        ) : (
                          <>
                            <ArrowDownLeft className="h-3.5 w-3.5 text-[#10B981] shrink-0" aria-hidden="true" />
                            <span className="text-[#4B5563]">
                              {call.isGroupCall ? "Group call" : "Incoming call"}
                            </span>
                          </>
                        )}
                        <span className="text-[#D1D5DB]" aria-hidden="true">
                          •
                        </span>
                        <span className="text-[#6B7280] capitalize">{call.callType}</span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1 text-[11px] text-[#9CA3AF] tabular-nums">
                        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {formatCallDateTime(call.createdAtMs)}
                          {durationLabel ? ` · ${durationLabel}` : ""}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-label={`${call.callType === "video" ? "Video" : "Audio"} call ${peerName}`}
                    onClick={() => {
                      if (call.isGroupCall) {
                        void onStartGroupCall({
                          groupId: call.groupId,
                          groupName: peerName,
                          participantUids: call.participants.filter((id) => id !== currentUid),
                          callType: call.callType,
                        });
                      } else {
                        void onStartCall(
                          { uid: peerUid, name: peerName, photo: peerPhoto },
                          call.callType
                        );
                      }
                    }}
                    className="h-11 w-11 rounded-full bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#E30076] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    {call.callType === "video" ? (
                      <Video className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Phone className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* New Call Contact & Group Picker Modal */}
      {pickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Start a new call"
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="w-full sm:max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white p-5 space-y-4 max-h-[88dvh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[18px] font-extrabold text-[#101828]">
                {pickerMode === "group" ? "New Group Call" : "New Call"}
              </h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label="Close call picker"
                className="h-9 w-9 rounded-full hover:bg-gray-100 text-[#6B7280] flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Direct Call vs Group Call Switcher */}
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#FFF0F7] p-1">
              <button
                type="button"
                onClick={() => setPickerMode("direct")}
                className={`min-h-[38px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  pickerMode === "direct"
                    ? "bg-white text-[#C4005C] shadow-sm"
                    : "text-[#6A7282] hover:text-[#101828]"
                }`}
              >
                Direct Call
              </button>
              <button
                type="button"
                onClick={() => setPickerMode("group")}
                className={`min-h-[38px] rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  pickerMode === "group"
                    ? "bg-white text-[#C4005C] shadow-sm"
                    : "text-[#6A7282] hover:text-[#101828]"
                }`}
              >
                Group Call
              </button>
            </div>

            <div className="relative">
              <Search
                className="h-4 w-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={pickerQuery}
                onChange={(e) => void handlePickerSearch(e.target.value)}
                placeholder={
                  pickerMode === "group"
                    ? "Search groups or exact @username..."
                    : "Search exact @username..."
                }
                className="w-full min-h-[44px] rounded-xl border border-gray-200 bg-[#FFF8FB] pl-10 pr-3.5 text-sm text-[#101828] focus:border-[#E30076] focus:outline-none"
              />
            </div>

            <div className="flex-1 overflow-y-auto space-y-2 min-h-[180px]">
              {/* Group Call Mode: Existing Groups + Multi-Select Contacts */}
              {pickerMode === "group" && groupChats.length > 0 && (
                <div className="space-y-1.5 pb-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C6A7B] px-1">
                    Your Groups
                  </p>
                  {groupChats
                    .filter(
                      (g) =>
                        !pickerQuery.trim() ||
                        g.name.toLowerCase().includes(pickerQuery.trim().toLowerCase())
                    )
                    .map((group) => (
                      <div
                        key={group.id}
                        className="rounded-2xl bg-[#FFF5FA] border border-pink-100 p-3 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-10 w-10 rounded-full bg-[#FCE7F3] text-[#C4005C] flex items-center justify-center shrink-0">
                            <Users className="h-4 w-4" aria-hidden="true" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-extrabold text-[#101828] truncate">
                              {group.name}
                            </p>
                            <p className="text-[11px] text-[#6A7282]">
                              {group.memberUids.length} members
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            aria-label={`Audio call group ${group.name}`}
                            onClick={() => {
                              setPickerOpen(false);
                              void onStartGroupCall({
                                groupId: group.id,
                                groupName: group.name,
                                participantUids: group.memberUids.filter((id) => id !== currentUid),
                                callType: "audio",
                              });
                            }}
                            className="h-9 w-9 rounded-full bg-white text-[#E30076] hover:bg-pink-50 flex items-center justify-center shadow-sm cursor-pointer"
                          >
                            <Phone className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Video call group ${group.name}`}
                            onClick={() => {
                              setPickerOpen(false);
                              void onStartGroupCall({
                                groupId: group.id,
                                groupName: group.name,
                                participantUids: group.memberUids.filter((id) => id !== currentUid),
                                callType: "video",
                              });
                            }}
                            className="h-9 w-9 rounded-full bg-[#E30076] text-white hover:bg-[#C4005C] flex items-center justify-center shadow-sm cursor-pointer"
                          >
                            <Video className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {/* Direct Call Mode: Exclusive Partner Quick Row */}
              {pickerMode === "direct" && partnerContact && !pickerQuery.trim() && (
                <div className="rounded-2xl bg-[#FFF0F7] border border-pink-100 p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <UserAvatar
                      name={partnerContact.name}
                      photoUrl={partnerContact.photo}
                      size="sm"
                      tone="rose"
                      ring={false}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#101828] truncate">
                        {partnerContact.name}
                      </p>
                      <p className="text-[11px] font-bold text-[#E30076]">Exclusive Partner</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`Audio call ${partnerContact.name}`}
                      onClick={() => {
                        setPickerOpen(false);
                        void onStartCall(partnerContact, "audio");
                      }}
                      className="h-9 w-9 rounded-full bg-white text-[#E30076] hover:bg-pink-50 flex items-center justify-center shadow-sm cursor-pointer"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Video call ${partnerContact.name}`}
                      onClick={() => {
                        setPickerOpen(false);
                        void onStartCall(partnerContact, "video");
                      }}
                      className="h-9 w-9 rounded-full bg-[#E30076] text-white hover:bg-[#C4005C] flex items-center justify-center shadow-sm cursor-pointer"
                    >
                      <Video className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {pickerMode === "group" && (
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C6A7B] px-1 pt-1">
                  Or Select Contacts ({selectedCallContacts.length} selected)
                </p>
              )}

              {pickerLoading ? (
                <p className="text-xs text-center text-[#6A7282] py-6">Searching Jaanify users…</p>
              ) : pickerResults.length === 0 ? (
                <p className="text-xs text-center text-[#6A7282] py-6 px-3 leading-relaxed">
                  {pickerQuery.trim()
                    ? "No user found with that exact @username."
                    : "For privacy, contacts stay hidden until you search by exact @username."}
                </p>
              ) : (
                pickerResults.map((contact) => {
                  const picked = selectedCallContacts.some((c) => c.uid === contact.uid);
                  if (pickerMode === "group") {
                    return (
                      <button
                        key={contact.uid}
                        type="button"
                        onClick={() => toggleCallContact(contact)}
                        className={`w-full rounded-2xl border p-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                          picked
                            ? "border-[#E30076] bg-[#FFF0F7]"
                            : "border-gray-100 hover:border-pink-100 bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <UserAvatar name={contact.name} photoUrl={contact.photo} size="sm" ring={false} />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#101828] truncate">{contact.name}</p>
                            <p className="text-xs text-[#6A7282] truncate">
                              {contact.username ? `@${contact.username}` : contact.uid.slice(0, 12)}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 ${
                            picked
                              ? "bg-[#E30076] text-white"
                              : "border border-pink-200 bg-white text-transparent"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </button>
                    );
                  }

                  return (
                    <div
                      key={contact.uid}
                      className="rounded-2xl border border-gray-100 hover:border-pink-100 bg-white p-3 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <UserAvatar name={contact.name} photoUrl={contact.photo} size="sm" ring={false} />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#101828] truncate">{contact.name}</p>
                          <p className="text-xs text-[#6A7282] truncate">
                            {contact.username ? `@${contact.username}` : contact.uid.slice(0, 12)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          aria-label={`Audio call ${contact.name}`}
                          onClick={() => {
                            setPickerOpen(false);
                            void onStartCall(
                              { uid: contact.uid, name: contact.name, photo: contact.photo },
                              "audio"
                            );
                          }}
                          className="h-9 w-9 rounded-full bg-[#FFF0F7] text-[#E30076] hover:bg-[#FCE7F3] flex items-center justify-center cursor-pointer"
                        >
                          <Phone className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Video call ${contact.name}`}
                          onClick={() => {
                            setPickerOpen(false);
                            void onStartCall(
                              { uid: contact.uid, name: contact.name, photo: contact.photo },
                              "video"
                            );
                          }}
                          className="h-9 w-9 rounded-full bg-[#FFF0F7] text-[#E30076] hover:bg-[#FCE7F3] flex items-center justify-center cursor-pointer"
                        >
                          <Video className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {pickerMode === "group" && selectedCallContacts.length > 0 && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const label = selectedCallContacts.map((c) => c.name.split(" ")[0]).join(", ");
                    setPickerOpen(false);
                    void onStartGroupCall({
                      groupName: label,
                      participantUids: selectedCallContacts.map((c) => c.uid),
                      callType: "audio",
                    });
                  }}
                  className="min-h-[44px] rounded-xl border border-pink-200 bg-[#FFF0F7] text-[#C4005C] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Audio ({selectedCallContacts.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const label = selectedCallContacts.map((c) => c.name.split(" ")[0]).join(", ");
                    setPickerOpen(false);
                    void onStartGroupCall({
                      groupName: label,
                      participantUids: selectedCallContacts.map((c) => c.uid),
                      callType: "video",
                    });
                  }}
                  className="min-h-[44px] rounded-xl jaanify-pink-btn text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Video className="h-4 w-4" aria-hidden="true" />
                  Video ({selectedCallContacts.length})
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
