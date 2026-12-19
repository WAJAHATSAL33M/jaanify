import { Check, ChevronLeft, Clock, Heart, Send, ShieldAlert, X } from "lucide-react";
import {
  canApproveSeparation,
  type CoupleProfile,
  type SeparationRequest,
} from "../couple/model";
import { UserAvatar } from "./UserAvatar";

interface SeparationViewProps {
  coupleId: string;
  currentUid: string;
  myName: string;
  partnerName: string;
  ownProfile: CoupleProfile | null;
  partnerProfile: CoupleProfile | null;
  separationRequest: SeparationRequest | null;
  busy: boolean;
  error?: string;
  onSendRequest: (coupleId: string) => Promise<void>;
  onApproveRequest: (coupleId: string) => Promise<void>;
  onDeclineRequest: (coupleId: string) => Promise<void>;
  onCancelRequest: (coupleId: string) => Promise<void>;
  onCancel: () => void;
}

export function SeparationView({
  coupleId,
  currentUid,
  myName,
  partnerName,
  ownProfile,
  partnerProfile,
  separationRequest,
  busy,
  error,
  onSendRequest,
  onApproveRequest,
  onDeclineRequest,
  onCancelRequest,
  onCancel,
}: SeparationViewProps) {
  const isPending = separationRequest?.status === "pending";
  const iRequested = isPending && separationRequest?.requestedBy === currentUid;
  const canApprove = canApproveSeparation(separationRequest, currentUid);

  const daysLeft = separationRequest
    ? Math.max(1, Math.ceil((separationRequest.expiresAtMs - Date.now()) / 86_400_000))
    : 7;

  return (
    <div className="h-[100dvh] w-full bg-[#FFF5FA] flex flex-col overflow-hidden">
      {/* Deep Rose-Magenta Header matching ref-separation.png */}
      <header className="w-full bg-[#BE185D] text-white py-4 px-4 shrink-0 flex flex-col items-center justify-center relative">
        <button
          type="button"
          aria-label="Back"
          onClick={onCancel}
          className="absolute left-3 h-10 w-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </button>
        <h1 className="text-[18px] font-bold leading-tight">Separation Request</h1>
        <p className="text-[11px] text-pink-100 mt-0.5">End Your Partnership Safely</p>
      </header>

      <main className="flex-1 w-full max-w-[420px] mx-auto px-4 py-5 overflow-y-auto">
        <section className="bg-white rounded-[28px] p-6 sm:p-7 shadow-[0_8px_28px_-6px_rgba(190,24,93,0.12)] border border-gray-100 flex flex-col items-center text-center w-full">
          {/* Paired Avatars + Outline Heart matching ref-separation.png */}
          <div className="flex items-center justify-center mb-5 relative">
            <UserAvatar name={myName} photoUrl={ownProfile?.photo} size="lg" />
            <div className="mx-1.5 flex items-center justify-center z-20">
              <Heart
                className="h-8 w-8 text-[#F43F5E] fill-white stroke-[2.2]"
                aria-hidden="true"
              />
            </div>
            <UserAvatar
              name={partnerName}
              photoUrl={partnerProfile?.shared ? partnerProfile.photo : ""}
              size="lg"
              tone="rose"
            />
          </div>

          {canApprove ? (
            <>
              <h2 className="text-[20px] font-extrabold text-[#101828] leading-snug max-w-[270px]">
                {partnerName} requested separation
              </h2>
              <p className="mt-2 text-[13px] text-[#6A7282] leading-relaxed max-w-[290px]">
                Ending a partnership on Jaanify requires mutual consent. You have {daysLeft} day
                {daysLeft === 1 ? "" : "s"} to approve or decline.
              </p>

              <div className="mt-5 w-full rounded-2xl bg-[#FFF1F4] border border-[#FECDD3]/80 p-4 text-left space-y-2">
                <div className="flex items-center gap-2 text-[13px] font-bold text-[#DC2626]">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>After approval:</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[12px] text-[#EF4444] leading-relaxed">
                  <li>Your partnership will be closed</li>
                  <li>Both accounts will be free to partner with someone else</li>
                </ul>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mt-4 w-full rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239] text-left"
                >
                  {error}
                </p>
              )}

              <div className="mt-6 w-full space-y-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onApproveRequest(coupleId)}
                  className="w-full min-h-[48px] rounded-xl bg-[#BE185D] hover:bg-[#9D174D] text-white text-[14px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(190,24,93,0.28)] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {busy ? "Ending partnership…" : "Approve & End Partnership"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onDeclineRequest(coupleId)}
                  className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#BE185D] text-[14px] font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  Decline &amp; Stay Together
                </button>
              </div>
            </>
          ) : iRequested ? (
            <>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0F7] px-3 py-1 text-xs font-bold text-[#BE185D] mb-2">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Waiting for {partnerName}’s consent ({daysLeft}d left)
              </span>
              <h2 className="text-[20px] font-extrabold text-[#101828] leading-snug max-w-[270px]">
                Separation request sent
              </h2>
              <p className="mt-2 text-[13px] text-[#6A7282] leading-relaxed max-w-[290px]">
                Your partnership stays active until {partnerName} reviews and approves your request.
                You can cancel this request anytime.
              </p>

              {error && (
                <p
                  role="alert"
                  className="mt-4 w-full rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239] text-left"
                >
                  {error}
                </p>
              )}

              <div className="mt-6 w-full space-y-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onCancelRequest(coupleId)}
                  className="w-full min-h-[48px] rounded-xl bg-[#BE185D] hover:bg-[#9D174D] text-white text-[14px] font-bold disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {busy ? "Cancelling…" : "Cancel Separation Request"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={onCancel}
                  className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#BE185D] text-[14px] font-bold transition-colors cursor-pointer"
                >
                  Back to Partner Hub
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-[20px] font-extrabold text-[#101828] leading-snug max-w-[260px]">
                Are you sure you want to request separation?
              </h2>
              <p className="mt-2 text-[13px] text-[#6A7282] leading-relaxed max-w-[290px]">
                This will send a request to your partner. They will have 7 days to review and
                consent to it.
              </p>

              {/* Soft Rose Warning Card matching ref-separation.png */}
              <div className="mt-5 w-full rounded-2xl bg-[#FFF1F4] border border-[#FECDD3]/80 p-4 text-left space-y-2">
                <div className="flex items-center gap-2 text-[13px] font-bold text-[#DC2626]">
                  <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>After approval:</span>
                </div>
                <ul className="list-disc pl-5 space-y-1 text-[12px] text-[#EF4444] leading-relaxed">
                  <li>Your partnership will be closed</li>
                  <li>Both accounts will be free to partner with someone else</li>
                </ul>
              </div>

              {error && (
                <p
                  role="alert"
                  className="mt-4 w-full rounded-xl bg-[#FFF1F5] border border-[#FECDD3] px-3.5 py-2.5 text-xs text-[#9F1239] text-left"
                >
                  {error}
                </p>
              )}

              <div className="mt-6 w-full space-y-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void onSendRequest(coupleId)}
                  className="w-full min-h-[48px] rounded-xl bg-[#BE185D] hover:bg-[#9D174D] text-white text-[14px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_6px_16px_rgba(190,24,93,0.28)] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  {busy ? "Sending request…" : "Send Request"}
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={onCancel}
                  className="w-full min-h-[48px] rounded-xl border border-[#E5E7EB] bg-white hover:bg-gray-50 text-[#BE185D] text-[14px] font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
