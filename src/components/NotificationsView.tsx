import { useState } from "react";
import { ArrowLeft, Bell, BellRing, Check, PhoneIncoming, PhoneMissed, ShieldAlert, ShieldCheck, X } from "lucide-react";
import type {
  CallRecord,
  PairingState,
  PersonalReminder,
  SeparationRequest,
  VerificationRecord,
} from "../couple/model";
import {
  getBrowserNotificationPermission,
  requestBrowserNotificationPermission,
  type BrowserNotificationPermission,
} from "../notifications/soundAlerts";

interface NotificationsViewProps {
  currentUid: string;
  pairing: PairingState;
  calls?: CallRecord[];
  separationRequest: SeparationRequest | null;
  verification: VerificationRecord | null;
  reminders: PersonalReminder[];
  busy: boolean;
  onBack: () => void;
  onAcceptInvite: (senderUid: string) => Promise<void>;
  onDeclineInvite: (senderUid: string) => Promise<void>;
  onOpenPartnerHub: () => void;
  onOpenCalls?: () => void;
  onOpenSeparation: () => void;
  onOpenReminders: () => void;
  onOpenVerification: () => void;
}

export function NotificationsView({
  currentUid,
  pairing,
  calls = [],
  separationRequest,
  verification,
  reminders,
  busy,
  onBack,
  onAcceptInvite,
  onDeclineInvite,
  onOpenPartnerHub,
  onOpenCalls,
  onOpenSeparation,
  onOpenReminders,
  onOpenVerification,
}: NotificationsViewProps) {
  const [permission, setPermission] = useState<BrowserNotificationPermission>(() =>
    getBrowserNotificationPermission()
  );
  const incomingInvites = pairing.status === "invitation_pending" ? pairing.incoming : [];
  const outgoingInvites = pairing.status === "invitation_pending" ? pairing.outgoing : [];
  const pendingReminders = reminders.filter((r) => !r.completed);
  const hasPendingSeparation = separationRequest?.status === "pending";
  const missedOrIncomingCalls = calls
    .filter(
      (c) =>
        c.callerUid !== currentUid &&
        (c.status === "missed" || c.status === "ringing")
    )
    .slice(0, 3);

  return (
    <div className="px-4 sm:px-6 pt-3.5 pb-6 space-y-4">
      {/* Header matching ref-notifications.png */}
      <header className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back"
          className="h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#101828] hover:text-[#E30076] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <h1 className="text-[22px] font-extrabold tracking-tight text-[#101828]">Notifications</h1>
      </header>

      <div className="space-y-3">
        {permission === "default" && (
          <div className="rounded-2xl bg-[#FFF0F7] border border-[#F5C2DC] shadow-sm p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <BellRing className="h-5 w-5 text-[#E30076] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="min-w-0">
                <h2 className="text-[14px] font-bold text-[#101828]">
                  Turn on call &amp; message popups
                </h2>
                <p className="text-[12px] text-[#4B5563] mt-0.5">
                  Get instant alerts for incoming voice/video calls and new chats.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                const next = await requestBrowserNotificationPermission();
                setPermission(next);
              }}
              className="min-h-[40px] px-4 rounded-xl jaanify-pink-btn text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              Enable Popups
            </button>
          </div>
        )}

        {missedOrIncomingCalls.length > 0 && onOpenCalls && (
          <button
            type="button"
            onClick={onOpenCalls}
            className="w-full rounded-2xl bg-white border border-pink-100/70 shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] p-4 flex items-center gap-3.5 text-left cursor-pointer"
          >
            {missedOrIncomingCalls[0].status === "ringing" ? (
              <PhoneIncoming className="h-5 w-5 text-[#10B981] shrink-0" aria-hidden="true" />
            ) : (
              <PhoneMissed className="h-5 w-5 text-[#E30076] shrink-0" aria-hidden="true" />
            )}
            <div className="min-w-0 flex-1">
              <h2 className="text-[14px] font-bold text-[#101828]">
                {missedOrIncomingCalls[0].status === "ringing"
                  ? `Incoming call from ${missedOrIncomingCalls[0].callerName}`
                  : `${missedOrIncomingCalls.length} missed call${missedOrIncomingCalls.length === 1 ? "" : "s"}`}
              </h2>
              <p className="text-[13px] text-[#6A7282] mt-0.5">
                Tap to open Calls &amp; call back
              </p>
            </div>
          </button>
        )}

        {/* Mutual Consent Separation Request Alert */}
        {hasPendingSeparation && (
          <button
            type="button"
            onClick={onOpenSeparation}
            className="w-full rounded-2xl bg-[#FFF1F5] border border-[#FECDD3] shadow-sm p-4 flex items-center gap-3.5 text-left cursor-pointer"
          >
            <ShieldAlert className="h-5 w-5 text-[#BE123C] shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h2 className="text-[14px] font-bold text-[#BE123C]">
                {separationRequest.requestedBy === currentUid
                  ? "Separation request pending"
                  : "Partner requested separation"}
              </h2>
              <p className="text-[13px] text-[#9F1239] mt-0.5">
                {separationRequest.requestedBy === currentUid
                  ? "Waiting for your partner’s mutual consent. Tap to view or cancel."
                  : "Tap to approve or decline this separation request."}
              </p>
            </div>
          </button>
        )}

        {/* Partner Invitations Card */}
        <section className="rounded-2xl bg-white border border-pink-100/70 shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] p-4 space-y-3">
          <button
            type="button"
            onClick={onOpenPartnerHub}
            className="w-full flex items-center gap-3.5 text-left cursor-pointer"
          >
            <Bell className="h-5 w-5 text-[#E30076] shrink-0" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h2 className="text-[14px] font-bold text-[#101828]">Partner invitations</h2>
              <p className="text-[13px] text-[#6A7282] mt-0.5">
                {incomingInvites.length > 0
                  ? `${incomingInvites.length} incoming invitation${incomingInvites.length === 1 ? "" : "s"} waiting for your response.`
                  : outgoingInvites.length > 0
                    ? `${outgoingInvites.length} sent invitation waiting for acceptance.`
                    : pairing.status === "connected"
                      ? "Your partnership is active in Partner Hub."
                      : "Review or send partner invitations in Partner Hub."}
              </p>
            </div>
          </button>

          {incomingInvites.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-pink-100/70">
              {incomingInvites.map((invite) => (
                <div
                  key={invite.senderUid}
                  className="rounded-xl bg-[#FFF8FC] border border-pink-100 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#6A7282]">From Account ID</p>
                    <p className="font-mono text-xs font-bold text-[#101828] break-all">
                      {invite.senderUid}
                    </p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onAcceptInvite(invite.senderUid)}
                      className="min-h-[38px] px-3.5 rounded-xl jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                    >
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Accept
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void onDeclineInvite(invite.senderUid)}
                      className="min-h-[38px] px-3.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#9F1239] inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* KYC Identity Verification Card matching ref-notifications.png */}
        <button
          type="button"
          onClick={onOpenVerification}
          className="w-full rounded-2xl bg-white border border-pink-100/70 shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)] p-4 flex items-center gap-3.5 text-left transition-all cursor-pointer"
        >
          <ShieldCheck className="h-5 w-5 text-[#E30076] shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-bold text-[#101828]">KYC verification</h2>
            <p className="text-[13px] text-[#6A7282] mt-0.5">
              {verification?.status === "verified"
                ? "Your identity verification is complete."
                : verification?.status === "pending"
                  ? "Your KYC documents are pending admin review."
                  : verification?.status === "rejected"
                    ? "Admin requested clearer photos · Tap to resubmit."
                    : "Complete email, phone & ID verification to unlock your verified badge."}
            </p>
          </div>
        </button>

        {/* Private Reminders Card */}
        <button
          type="button"
          onClick={onOpenReminders}
          className="w-full rounded-2xl bg-white border border-pink-100/70 shadow-[0_4px_18px_-4px_rgba(227,0,118,0.07)] hover:shadow-[0_6px_22px_-4px_rgba(227,0,118,0.12)] p-4 flex items-center gap-3.5 text-left transition-all cursor-pointer"
        >
          <Bell className="h-5 w-5 text-[#E30076] shrink-0" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-bold text-[#101828]">Private reminders</h2>
            <p className="text-[13px] text-[#6A7282] mt-0.5">
              {pendingReminders.length > 0
                ? `${pendingReminders.length} upcoming private reminder${pendingReminders.length === 1 ? "" : "s"} scheduled.`
                : "No upcoming reminders due right now."}
            </p>
          </div>
        </button>
      </div>
    </div>
  );
}
