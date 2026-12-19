import {
  Crown,
  EyeOff,
  Heart,
  Lock,
  MessageCircle,
  Phone,
  ShieldCheck,
  Video,
  X,
} from "lucide-react";
import { canViewOtherUsersPartner } from "../couple/contacts";
import type { DirectoryUser } from "../couple/model";
import { formatWhatsAppLastSeen, isUserEffectivelyOnline } from "../couple/presence";
import { UserAvatar } from "./UserAvatar";

interface PeerProfileModalProps {
  target: DirectoryUser | null;
  currentUid: string;
  hasPremium: boolean;
  onClose: () => void;
  onOpenPremium: () => void;
  onStartChat?: (target: DirectoryUser) => void;
  onStartCall?: (target: DirectoryUser, callType: "audio" | "video") => void;
}

export function PeerProfileModal({
  target,
  currentUid,
  hasPremium,
  onClose,
  onOpenPremium,
  onStartChat,
  onStartCall,
}: PeerProfileModalProps) {
  if (!target) return null;
  const nowMs = Date.now();
  const isOnline = isUserEffectivelyOnline(target, nowMs);
  const presenceLabel = formatWhatsAppLastSeen(target, nowMs);

  const canSeePartner = canViewOtherUsersPartner(currentUid, target.uid, hasPremium);
  const partnerHiddenByUser = target.showPartnerOnProfile === false && target.uid !== currentUid;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${target.name} profile`}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-sm rounded-t-[28px] sm:rounded-[28px] bg-white shadow-2xl border border-[#F5D6E3] overflow-hidden">
        {/* Top pink accent header */}
        <div className="relative bg-gradient-to-br from-[#FFF0F7] via-[#FFE5F2] to-[#FCE7F3] px-5 pt-6 pb-5 text-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="absolute right-3.5 top-3.5 h-8 w-8 rounded-full bg-white/80 hover:bg-white text-[#6B7280] flex items-center justify-center cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="mx-auto w-fit relative">
            <UserAvatar name={target.name} photoUrl={target.photo} size="lg" />
            {isOnline && (
              <span
                aria-hidden="true"
                className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-[#22C55E] ring-2 ring-white"
              />
            )}
          </div>

          <div className="mt-3 flex items-center justify-center gap-1.5">
            <h2 className="text-[19px] font-black text-[#101828] truncate">{target.name}</h2>
            {target.verified && (
              <ShieldCheck className="h-4 w-4 text-[#E30076] shrink-0" aria-hidden="true" />
            )}
          </div>
          {target.username && (
            <p className="text-xs font-semibold text-[#C4005C]">@{target.username}</p>
          )}
          <p
            className={`mt-0.5 text-[11px] ${
              isOnline ? "font-bold text-[#00A859]" : "font-medium text-[#6A7282]"
            }`}
          >
            {presenceLabel}
          </p>
          {target.bio && (
            <p className="mt-2 text-xs text-[#4B5563] leading-relaxed line-clamp-3">
              {target.bio}
            </p>
          )}
        </div>

        <div className="p-5 space-y-4">
          {/* Quick Actions */}
          {(onStartChat || onStartCall) && target.uid !== currentUid && (
            <div className="grid grid-cols-3 gap-2">
              {onStartChat && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onStartChat(target);
                  }}
                  className="min-h-[44px] rounded-xl bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#C4005C] text-xs font-bold flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Chat</span>
                </button>
              )}
              {onStartCall && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartCall(target, "audio");
                    }}
                    className="min-h-[44px] rounded-xl bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#C4005C] text-xs font-bold flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer"
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    <span>Call</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartCall(target, "video");
                    }}
                    className="min-h-[44px] rounded-xl bg-[#FFF0F7] hover:bg-[#FCE7F3] text-[#C4005C] text-xs font-bold flex flex-col items-center justify-center gap-0.5 py-2 cursor-pointer"
                  >
                    <Video className="h-4 w-4" aria-hidden="true" />
                    <span>Video</span>
                  </button>
                </>
              )}
            </div>
          )}

          {/* Partner Status Section — Strictly Gated Behind Active Premium */}
          {partnerHiddenByUser ? (
            <div
              data-testid="peer-partner-hidden"
              className="rounded-2xl border border-gray-200 bg-gray-50 p-4 flex items-center gap-3"
            >
              <div className="h-10 w-10 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center shrink-0">
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#101828]">Partner Privacy</p>
                <p className="text-[11.5px] text-[#6A7282] mt-0.5">
                  This user has chosen to hide their partner card.
                </p>
              </div>
            </div>
          ) : !canSeePartner ? (
            <div
              data-testid="peer-partner-locked"
              className="rounded-2xl border border-[#F5C2DC] bg-gradient-to-br from-[#FFF5FA] to-[#FFEAF4] p-4 space-y-3"
            >
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-full bg-[#E30076] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-[#C4005C]">
                      Partner Status
                    </p>
                    <Crown className="h-3.5 w-3.5 text-[#E30076]" aria-hidden="true" />
                  </div>
                  <p className="text-[12px] text-[#4A3B45] mt-1 leading-relaxed">
                    Subscribe to Jaanify Premium to see who {target.name} is paired with.
                  </p>
                </div>
              </div>
              <button
                type="button"
                data-testid="unlock-peer-partner-btn"
                onClick={() => {
                  onClose();
                  onOpenPremium();
                }}
                className="w-full min-h-[42px] rounded-xl jaanify-pink-btn text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Crown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Upgrade to View Partner · $2.99/mo</span>
              </button>
            </div>
          ) : target.hasPartner ? (
            <div
              data-testid="peer-partner-unlocked"
              className="rounded-2xl border border-[#F5C2DC] bg-[#FFF8FB] p-4 flex items-center gap-3.5"
            >
              <UserAvatar
                name={target.partnerName || "Partner"}
                photoUrl={target.partnerPhoto || ""}
                size="md"
                tone="rose"
                ring={false}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-[#E00078] inline-flex items-center gap-1">
                  <Heart className="h-3 w-3 fill-current" aria-hidden="true" />
                  Exclusive Partner
                </p>
                <p className="text-[15px] font-extrabold text-[#101828] truncate">
                  {target.partnerName || "Connected Partner"}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[10.5px] font-bold text-[#15803D]">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Verified Couple
                </span>
              </div>
            </div>
          ) : (
            <div
              data-testid="peer-partner-single"
              className="rounded-2xl border border-pink-100 bg-[#FFF8FB] p-4 flex items-center gap-3"
            >
              <div className="h-10 w-10 rounded-full bg-[#FCE7F3] text-[#E30076] flex items-center justify-center shrink-0">
                <Heart className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#101828]">Partner Status</p>
                <p className="text-[12px] text-[#6A7282] mt-0.5">
                  Not currently paired on Jaanify.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
