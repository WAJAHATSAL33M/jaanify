import { useEffect, useState, type FormEvent } from "react";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Heart,
  Plus,
  Search,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import {
  daysTogether,
  normalizeUsername,
  type CoupleEntry,
  type CoupleProfile,
  type DirectoryUser,
  type PairingState,
} from "../couple/model";
import { normalizeUsernameQuery } from "../couple/contacts";
import { UserAvatar } from "./UserAvatar";

interface PairingStatesCardProps {
  currentUid: string;
  pairing: PairingState;
  ownProfile: CoupleProfile | null;
  partnerProfile: CoupleProfile | null;
  dates: CoupleEntry[];
  goals: CoupleEntry[];
  busy: boolean;
  onSendInvite: (recipientUid: string) => Promise<void>;
  onCancelInvite: (recipientUid: string) => Promise<void>;
  onAcceptInvite: (senderUid: string) => Promise<void>;
  onDeclineInvite: (senderUid: string) => Promise<void>;
  onSearchUsers?: (queryText: string) => Promise<DirectoryUser[]>;
  onOpenEditProfile?: () => void;
}

function formatConnectedDate(isoDate: string): string {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
}

export function PairingStatesCard({
  currentUid,
  pairing,
  ownProfile,
  partnerProfile,
  busy,
  onSendInvite,
  onCancelInvite,
  onAcceptInvite,
  onDeclineInvite,
  onSearchUsers,
  onOpenEditProfile,
}: PairingStatesCardProps) {
  const [inviteInput, setInviteInput] = useState("");
  const [localError, setLocalError] = useState("");
  const [resolving, setResolving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [resolvedUsers, setResolvedUsers] = useState<Record<string, DirectoryUser>>({});

  const ownUsername = normalizeUsername(ownProfile?.username || "");

  // Best-effort resolve display @username for pending incoming/outgoing invites
  useEffect(() => {
    if (pairing.status !== "invitation_pending" || !onSearchUsers) return;
    let cancelled = false;
    void onSearchUsers("").then((list) => {
      if (cancelled || !Array.isArray(list)) return;
      const map: Record<string, DirectoryUser> = {};
      for (const item of list) {
        map[item.uid] = item;
      }
      setResolvedUsers((prev) => ({ ...prev, ...map }));
    });
    return () => {
      cancelled = true;
    };
  }, [onSearchUsers, pairing.status]);

  async function copyOwnUsername() {
    if (!ownUsername) return;
    try {
      await navigator.clipboard.writeText(`@${ownUsername}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function handleInviteSubmit(event: FormEvent) {
    event.preventDefault();
    setLocalError("");
    const normalized = normalizeUsernameQuery(inviteInput);
    if (!normalized) {
      setLocalError("Enter partner's exact @username (e.g. @sara_malik).");
      return;
    }
    if (ownUsername && normalized === ownUsername) {
      setLocalError("You cannot invite your own @username.");
      return;
    }
    if (!onSearchUsers) {
      setLocalError("Username lookup is unavailable right now.");
      return;
    }
    setResolving(true);
    try {
      const matches = await onSearchUsers(`@${normalized}`);
      const target = matches.find(
        (u) => normalizeUsernameQuery(u.username || "") === normalized
      );
      if (!target) {
        setLocalError(`No user found with @${normalized}. Check spelling and try again.`);
        return;
      }
      if (target.uid === currentUid) {
        setLocalError("You cannot invite your own @username.");
        return;
      }
      setResolvedUsers((prev) => ({ ...prev, [target.uid]: target }));
      await onSendInvite(target.uid);
      setInviteInput("");
    } catch (cause) {
      setLocalError(cause instanceof Error ? cause.message : "Could not send invitation.");
    } finally {
      setResolving(false);
    }
  }

  function formatInviteIdentity(uid: string): { primary: string; secondary: string | null } {
    const info = resolvedUsers[uid];
    if (info?.username) {
      const handle = `@${normalizeUsername(info.username)}`;
      return {
        primary: info.name?.trim() || handle,
        secondary: handle,
      };
    }
    if (info?.name?.trim()) {
      return { primary: info.name.trim(), secondary: null };
    }
    return { primary: "Jaanify User", secondary: null };
  }

  if (pairing.status === "checking") {
    return (
      <section aria-busy="true" className="jaanify-card rounded-[22px] p-4 text-center">
        <p className="text-xs font-medium text-[#6A7282]">Checking partner status…</p>
      </section>
    );
  }

  if (pairing.status === "connected") {
    const { couple, partnerUid } = pairing;
    const totalDays = daysTogether(couple.startDate);
    const myName = ownProfile?.name?.trim() || "You";
    const partnerName =
      partnerProfile?.shared && partnerProfile.name ? partnerProfile.name : "Your Partner";
    const partnerHandle =
      partnerProfile?.shared && partnerProfile.username
        ? `@${normalizeUsername(partnerProfile.username)}`
        : resolvedUsers[partnerUid]?.username
          ? `@${normalizeUsername(resolvedUsers[partnerUid].username)}`
          : "";

    return (
      <div data-testid="pairing-state-connected" className="space-y-4">
        {/* Sunset Mountain Cover Hero Banner */}
        <section className="relative h-[218px] sm:h-[245px] rounded-[26px] overflow-hidden shadow-[0_12px_30px_-10px_rgba(140,20,78,0.28)]">
          <img
            src={
              partnerProfile?.shared && partnerProfile.coverPhoto
                ? partnerProfile.coverPhoto
                : ownProfile?.coverPhoto || "/jaanify/couple-cover.jpg"
            }
            alt=""
            aria-hidden="true"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#3F142E]/88 via-[#7C2B54]/28 to-[#FCE7F3]/18" />

          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-5 -top-7 text-[130px] leading-none text-white/15"
          >
            ♥
          </span>

          <div className="relative z-10 h-full p-4 sm:p-5 flex flex-col justify-between">
            <div className="flex justify-end">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-sm px-3.5 py-1.5 text-[10px] font-extrabold tracking-[0.06em] text-[#A2004C] shadow-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-[#E30076]" aria-hidden="true" />
                VERIFIED COUPLE
              </span>
            </div>

            <div className="flex items-end gap-3">
              <div className="flex items-center -space-x-3 shrink-0">
                <UserAvatar name={myName} photoUrl={ownProfile?.photo} size="lg" />
                <UserAvatar
                  name={partnerName}
                  photoUrl={partnerProfile?.shared ? partnerProfile.photo : ""}
                  size="lg"
                  tone="rose"
                />
              </div>

              <div className="min-w-0 pb-0.5 text-white">
                <p className="text-[9.5px] sm:text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-white/90 whitespace-nowrap">
                  TOGETHER IS A BEAUTIFUL PLACE
                </p>
                <h2 className="text-[20px] sm:text-2xl font-black tracking-tight leading-tight truncate mt-0.5">
                  You &amp; {partnerName} <span className="text-[#FFA6D5]">♥</span>
                </h2>
                <p className="text-[11.5px] sm:text-xs text-white/90 mt-0.5 truncate">
                  Your little world, made together.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Crisp Pure-White Partner Details + Together For Card */}
        <section className="jaanify-card rounded-[26px] p-5 space-y-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <UserAvatar
              name={partnerName}
              photoUrl={partnerProfile?.shared ? partnerProfile.photo : ""}
              size="lg"
              tone="rose"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-[17px] font-extrabold text-[#101828] truncate">
                  {partnerName}
                </h3>
                <CheckCircle2 className="h-4 w-4 text-[#E30076] shrink-0" aria-hidden="true" />
              </div>
              {partnerHandle && (
                <p className="text-xs font-semibold text-[#C4005C] truncate mt-0.5">
                  {partnerHandle}
                </p>
              )}
              <p className="text-xs text-[#6A7282] mt-0.5">
                Connected since {formatConnectedDate(couple.startDate)}
              </p>
            </div>
          </div>

          {/* Soft Pink Days Together Inner Box */}
          <div className="rounded-2xl bg-[#FFF0F7] py-4 px-4 text-center">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#A2004C]">
              TOGETHER FOR
            </p>
            <p className="mt-1 text-[30px] font-black text-[#E30076] tabular-nums leading-none">
              {totalDays}
            </p>
            <p className="mt-1.5 text-xs font-bold text-[#9D174D]">
              Beautiful {totalDays === 1 ? "Day" : "Days"} ♥
            </p>
          </div>
        </section>
      </div>
    );
  }

  const isPending = pairing.status === "invitation_pending";
  const isBusy = busy || resolving;

  return (
    <div className="space-y-3">
      {/* Compact Partner Invite Card */}
      <section
        data-testid={isPending ? "pairing-state-pending" : "pairing-state-unconnected"}
        className="relative overflow-hidden rounded-[22px] bg-gradient-to-b from-[#FFAED7] via-[#FFD8EB] to-[#FFF6FA] p-4 shadow-[0_10px_26px_-10px_rgba(227,0,118,0.18)] text-center space-y-3"
      >
        {/* Compact Triple Icon Emblem */}
        <div className="flex items-center justify-center gap-3">
          <div className="h-10 w-10 rounded-full bg-white shadow-[0_4px_12px_rgba(227,0,118,0.14)] flex items-center justify-center text-[#E30076]">
            <User className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="relative flex items-center justify-center">
            {isPending ? (
              <Clock className="h-9 w-9 text-[#E30076]" aria-hidden="true" />
            ) : (
              <>
                <Heart
                  className="h-10 w-10 text-[#E30076] fill-[#F472B6]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 h-5 w-5 rounded-full bg-[#E30076] text-white ring-2 ring-white flex items-center justify-center shadow-sm"
                >
                  <Plus className="h-3 w-3 stroke-[3]" />
                </span>
              </>
            )}
          </div>
          <div className="h-10 w-10 rounded-full bg-white shadow-[0_4px_12px_rgba(227,0,118,0.14)] flex items-center justify-center text-[#E30076]">
            <User className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>

        <div className="space-y-0.5">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#A2004C]">
            {isPending ? "INVITE PENDING" : "PARTNER INVITE"}
          </p>
          <h2 className="text-[19px] font-black tracking-tight text-[#101828] leading-tight">
            {isPending ? (
              <>
                Waiting for <span className="text-[#E30076]">Partner</span>
              </>
            ) : (
              <>
                Add Your <span className="text-[#E30076]">Partner</span>
              </>
            )}
          </h2>
          <p className="text-[12px] text-[#4B5563]">
            {isPending
              ? "Unlocks when partner accepts."
              : "Invite partner by their exact @username."}
          </p>
        </div>

        {/* Send Invitation by @username Form */}
        <form onSubmit={handleInviteSubmit} className="space-y-2">
          <div className="relative">
            <Search
              className="h-4 w-4 text-[#9B6B84] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="partner-username" className="sr-only">
              Enter Partner @username
            </label>
            <input
              id="partner-username"
              type="text"
              autoCapitalize="none"
              autoCorrect="off"
              value={inviteInput}
              onChange={(e) => {
                setInviteInput(e.target.value);
                if (localError) setLocalError("");
              }}
              placeholder="@partner_username"
              className="w-full min-h-[42px] rounded-full border border-pink-200/80 bg-white pl-10 pr-4 text-xs sm:text-sm font-medium text-[#101828] placeholder:text-[#A4798F] focus:border-[#E30076] focus:outline-none shadow-sm transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={isBusy}
            className="w-full min-h-[42px] px-5 rounded-full bg-gradient-to-r from-[#E6007A] to-[#B90B60] hover:from-[#D4006E] hover:to-[#A30854] text-white text-[13px] font-bold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_18px_-4px_rgba(196,0,92,0.36)] disabled:opacity-50 transition-all active:scale-[0.99] cursor-pointer"
          >
            <Heart className="h-3.5 w-3.5 fill-white" aria-hidden="true" />
            <span>{resolving ? "Finding user…" : "Send Partner Invite"}</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          {localError && (
            <p role="alert" className="text-xs font-semibold text-[#9F1239]">
              {localError}
            </p>
          )}
        </form>

        {/* Incoming Pending Invitations */}
        {isPending && pairing.incoming.length > 0 && (
          <div className="space-y-2.5 text-left pt-1">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#A2004C] px-1">
              Incoming Invitations ({pairing.incoming.length})
            </h3>
            {pairing.incoming.map((invite) => {
              const identity = formatInviteIdentity(invite.senderUid);
              return (
                <div
                  key={invite.senderUid}
                  className="rounded-2xl bg-white p-4 space-y-3 shadow-sm"
                >
                  <div>
                    <p className="text-[11px] font-semibold text-[#6A7282]">Partner request from</p>
                    <p className="text-sm font-bold text-[#101828] truncate">
                      {identity.primary}
                    </p>
                    {identity.secondary && (
                      <p className="text-xs font-semibold text-[#C4005C] truncate">
                        {identity.secondary}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onAcceptInvite(invite.senderUid)}
                      className="flex-1 min-h-[42px] px-4 py-2 rounded-xl jaanify-pink-btn text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Accept
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void onDeclineInvite(invite.senderUid)}
                      className="flex-1 min-h-[42px] px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-[#FFF1F5] text-xs sm:text-sm font-bold text-[#9F1239] inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                      Decline
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Outgoing Pending Invitations */}
        {isPending && pairing.outgoing.length > 0 && (
          <div className="space-y-2.5 text-left pt-1">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-[#A2004C] px-1">
              Sent Invitations ({pairing.outgoing.length})
            </h3>
            {pairing.outgoing.map((invite) => {
              const identity = formatInviteIdentity(invite.recipientUid);
              return (
                <div
                  key={invite.recipientUid}
                  className="rounded-2xl bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#6A7282]">Waiting for acceptance</p>
                    <p className="text-sm font-bold text-[#101828] truncate">
                      {identity.primary}
                    </p>
                    {identity.secondary && (
                      <p className="text-xs font-semibold text-[#C4005C] truncate">
                        {identity.secondary}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => void onCancelInvite(invite.recipientUid)}
                    className="min-h-[38px] px-4 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-[#FFF1F5] text-xs font-bold text-[#9F1239] shrink-0 disabled:opacity-50 cursor-pointer"
                  >
                    Cancel invitation
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Own @Username Copy Strip */}
        <div className="rounded-2xl bg-white/85 backdrop-blur-sm px-4 py-2.5 flex items-center justify-between gap-3 text-left">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#A2004C]">
              Your Username
            </p>
            <p
              data-testid="own-username"
              className="text-xs sm:text-sm font-bold text-[#101828] truncate"
            >
              {ownUsername ? `@${ownUsername}` : "Not set yet"}
            </p>
          </div>
          {ownUsername ? (
            <button
              type="button"
              onClick={copyOwnUsername}
              className="min-h-[34px] px-3 py-1 rounded-lg bg-[#FFE4F1] hover:bg-[#FBCFE8] text-xs font-bold text-[#C4005C] inline-flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {copied ? "Copied" : "Copy"}
            </button>
          ) : (
            onOpenEditProfile && (
              <button
                type="button"
                onClick={onOpenEditProfile}
                className="min-h-[34px] px-3 py-1 rounded-lg bg-[#FFE4F1] hover:bg-[#FBCFE8] text-xs font-bold text-[#C4005C] shrink-0 transition-colors cursor-pointer"
              >
                Set @username
              </button>
            )
          )}
        </div>
      </section>
    </div>
  );
}
