import { useCallback, useEffect, useRef, useState } from "react";
import {
  Lock,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Phone,
  PhoneOff,
  RefreshCw,
  Users,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { CallRecord } from "../couple/model";
import type { CameraFacingMode } from "../couple/webrtc";
import {
  playCallRingPulse,
  stopDeviceVibration,
  triggerDeviceVibration,
} from "../notifications/soundAlerts";
import { UserAvatar } from "./UserAvatar";

interface ActiveCallOverlayProps {
  currentUid: string;
  call: CallRecord;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  connectionState?: RTCPeerConnectionState | null;
  mediaWarning: string | null;
  muted: boolean;
  videoEnabled: boolean;
  facingMode?: CameraFacingMode;
  engineLabel?: string;
  minimized?: boolean;
  onToggleMinimize?: () => void;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onSwitchCamera?: () => Promise<void>;
  onAccept: () => Promise<void>;
  onDecline: () => Promise<void>;
  onEnd: (durationSec: number) => Promise<void>;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function ActiveCallOverlay({
  currentUid,
  call,
  localStream,
  remoteStream,
  connectionState,
  mediaWarning,
  muted,
  videoEnabled,
  facingMode = "user",
  minimized = false,
  onToggleMinimize,
  onToggleMute,
  onToggleVideo,
  onSwitchCamera,
  onAccept,
  onDecline,
  onEnd,
}: ActiveCallOverlayProps) {
  const isOutgoing = call.callerUid === currentUid;
  const isIncomingRinging = !isOutgoing && call.status === "ringing";
  const peerName = call.isGroupCall
    ? call.groupName || call.calleeName
    : isOutgoing
      ? call.calleeName
      : call.callerName;
  const peerPhoto = isOutgoing ? call.calleePhoto : call.callerPhoto;

  const [elapsed, setElapsed] = useState(0);
  const [speakerMuted, setSpeakerMuted] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [swappedFeeds, setSwappedFeeds] = useState(false);
  const [hudHidden, setHudHidden] = useState(false);
  const [switchingCamera, setSwitchingCamera] = useState(false);

  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const mainVideoElRef = useRef<HTMLVideoElement | null>(null);
  const pipVideoElRef = useRef<HTMLVideoElement | null>(null);

  const hasRemoteVideo = Boolean(
    call.callType === "video" &&
      remoteStream &&
      remoteStream.getVideoTracks().some((t) => t.readyState !== "ended")
  );
  const hasLocalVideo = Boolean(
    call.callType === "video" &&
      localStream &&
      localStream.getVideoTracks().some((t) => t.readyState !== "ended") &&
      videoEnabled
  );

  // Full-bleed video priority:
  // - If remote video is live: remote fills screen (unless user tapped PiP to swap!)
  // - While ringing / waiting for remote video: YOUR live camera fills the screen like WhatsApp/FaceTime!
  const mainStream: MediaStream | null = hasRemoteVideo
    ? swappedFeeds && hasLocalVideo
      ? localStream
      : remoteStream
    : hasLocalVideo
      ? localStream
      : null;

  const mainIsLocal = Boolean(mainStream && mainStream === localStream);

  const pipStream: MediaStream | null =
    hasRemoteVideo && hasLocalVideo ? (swappedFeeds ? remoteStream : localStream) : null;
  const pipIsLocal = Boolean(pipStream && pipStream === localStream);

  // Elapsed active call timer
  useEffect(() => {
    if (call.status !== "active") {
      setElapsed(0);
      return;
    }
    const base = call.startedAtMs ?? Date.now();
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - base) / 1000)));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [call.status, call.startedAtMs]);

  // Unlocked Web Audio ringtone / ringback pulse & vibration while status === "ringing"
  useEffect(() => {
    if (call.status !== "ringing" || typeof window === "undefined") {
      stopDeviceVibration();
      return;
    }

    const ringNow = () => {
      playCallRingPulse(isIncomingRinging);
      if (isIncomingRinging) {
        triggerDeviceVibration([300, 160, 300]);
      }
    };

    ringNow();
    const interval = window.setInterval(ringNow, 2400);
    return () => {
      window.clearInterval(interval);
      stopDeviceVibration();
    };
  }, [call.status, isIncomingRinging]);

  // Reliable callback-ref + effect binding so <video> elements NEVER show black frames on mount or swap
  const bindMainVideo = useCallback(
    (el: HTMLVideoElement | null) => {
      mainVideoElRef.current = el;
      if (!el) return;
      if (el.srcObject !== mainStream) {
        el.srcObject = mainStream;
      }
      if (mainStream) {
        void el.play().catch(() => {});
      }
    },
    [mainStream]
  );

  const bindPipVideo = useCallback(
    (el: HTMLVideoElement | null) => {
      pipVideoElRef.current = el;
      if (!el) return;
      if (el.srcObject !== pipStream) {
        el.srcObject = pipStream;
      }
      if (pipStream) {
        void el.play().catch(() => {});
      }
    },
    [pipStream]
  );

  useEffect(() => {
    const el = mainVideoElRef.current;
    if (!el) return;
    el.srcObject = mainStream;
    if (mainStream) {
      void el.play().catch(() => {});
    }
  }, [mainStream, videoEnabled, swappedFeeds]);

  useEffect(() => {
    const el = pipVideoElRef.current;
    if (!el) return;
    el.srcObject = pipStream;
    if (pipStream) {
      void el.play().catch(() => {});
    }
  }, [pipStream, videoEnabled, swappedFeeds]);

  // Dedicated always-mounted <audio> element ensures remote voice audio ALWAYS plays
  useEffect(() => {
    const audioEl = remoteAudioRef.current;
    if (!audioEl) return;
    audioEl.srcObject = remoteStream;
    audioEl.muted = speakerMuted;
    if (remoteStream) {
      void audioEl.play().catch(() => {});
    }
  }, [remoteStream, speakerMuted]);

  const statusLine = isIncomingRinging
    ? `Incoming ${call.isGroupCall ? "group " : ""}${call.callType} call`
    : call.status === "ringing"
      ? call.isGroupCall
        ? `Calling ${Math.max(1, call.participants.length - 1)} participants…`
        : "Ringing…"
      : call.status === "active"
        ? connectionState === "disconnected" || connectionState === "failed"
          ? `Reconnecting · ${formatTimer(elapsed)}`
          : connectionState === "connecting" && !remoteStream
            ? `Connecting… · ${formatTimer(elapsed)}`
            : formatTimer(elapsed)
        : "Ending call…";

  async function handleFlipCamera() {
    if (!onSwitchCamera || switchingCamera) return;
    setSwitchingCamera(true);
    try {
      await onSwitchCamera();
    } finally {
      setSwitchingCamera(false);
    }
  }

  if (minimized) {
    return (
      <div
        role="region"
        aria-label={`Minimized call popup with ${peerName}`}
        data-testid="minimized-call-popup"
        className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,26rem)] rounded-2xl bg-[#2A091B]/95 backdrop-blur-xl text-white border border-pink-400/35 shadow-[0_16px_36px_rgba(27,7,19,0.48)] p-3 flex items-center gap-3"
      >
        <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />
        <button
          type="button"
          onClick={onToggleMinimize}
          aria-label="Expand call window"
          className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
        >
          {call.isGroupCall ? (
            <div className="h-10 w-10 rounded-full bg-[#E30076] text-white flex items-center justify-center shrink-0">
              <Users className="h-5 w-5" aria-hidden="true" />
            </div>
          ) : (
            <UserAvatar name={peerName} photoUrl={peerPhoto} size="sm" tone="rose" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-extrabold text-white truncate">{peerName}</p>
            <p className="text-[11px] font-semibold text-pink-200 tabular-nums truncate">
              {statusLine}
            </p>
          </div>
        </button>

        {isIncomingRinging ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={busyAction}
              onClick={async () => {
                setBusyAction(true);
                try {
                  await onDecline();
                } finally {
                  setBusyAction(false);
                }
              }}
              aria-label="Decline call"
              className="h-10 w-10 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white flex items-center justify-center cursor-pointer"
            >
              <PhoneOff className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={busyAction}
              onClick={async () => {
                setBusyAction(true);
                try {
                  await onAccept();
                } finally {
                  setBusyAction(false);
                }
              }}
              aria-label="Accept call"
              className="h-10 w-10 rounded-full bg-[#10B981] hover:bg-[#059669] text-white flex items-center justify-center cursor-pointer"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "Unmute microphone" : "Mute microphone"}
              className={`h-10 w-10 rounded-full flex items-center justify-center cursor-pointer ${
                muted ? "bg-white text-[#101828]" : "bg-white/15 text-white hover:bg-white/25"
              }`}
            >
              {muted ? (
                <MicOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Mic className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => void onEnd(elapsed)}
              aria-label="End call"
              className="h-10 w-10 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white flex items-center justify-center cursor-pointer"
            >
              <PhoneOff className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {onToggleMinimize && (
          <button
            type="button"
            onClick={onToggleMinimize}
            aria-label="Expand full screen call"
            className="h-9 w-9 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 cursor-pointer"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${call.isGroupCall ? "Group " : ""}${call.callType === "video" ? "Video" : "Audio"} call with ${peerName}`}
      data-testid="active-call-overlay"
      className="fixed inset-0 z-50 bg-[#1B0713] text-white flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Always-mounted remote audio playback element (handles voice cleanly without video echo) */}
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

      {/* Ambient velvet rose-plum atmosphere when no full-screen video is active */}
      {!mainStream && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(227,0,118,0.34),rgba(54,10,36,0.92)_56%,rgba(19,4,13,1)_100%)]" />
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-80 rounded-full bg-[#FF3B9A]/15 blur-3xl" />
          <div className="absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-[#C4005C]/20 blur-3xl" />
        </div>
      )}

      {/* Full-bleed live video surface (tap to toggle minimal focus HUD when remote video is live) */}
      {mainStream && (
        <div
          className="absolute inset-0 bg-black"
          onClick={() => {
            if (hasRemoteVideo) setHudHidden((prev) => !prev);
          }}
        >
          <video
            ref={bindMainVideo}
            autoPlay
            muted
            playsInline
            className={`h-full w-full object-cover transition-transform duration-300 ${
              mainIsLocal && facingMode === "user" ? "-scale-x-100" : ""
            }`}
          />
          {/* Measured cinematic contrast scrims for top header and bottom dock */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-black/75 via-black/35 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-black/80 via-black/40 to-transparent"
          />
        </div>
      )}

      {/* Floating Picture-in-Picture (PiP) card when both local & remote live videos are active */}
      {pipStream && (
        <button
          type="button"
          onClick={() => setSwappedFeeds((prev) => !prev)}
          aria-label="Swap main and preview video"
          className="absolute top-20 sm:top-8 right-4 sm:right-6 z-30 h-40 w-28 sm:h-48 sm:w-36 rounded-3xl overflow-hidden border-2 border-white/45 bg-black/60 shadow-[0_18px_40px_rgba(0,0,0,0.45)] transition-transform active:scale-95 cursor-pointer"
        >
          <video
            ref={bindPipVideo}
            autoPlay
            muted
            playsInline
            className={`h-full w-full object-cover ${
              pipIsLocal && facingMode === "user" ? "-scale-x-100" : ""
            }`}
          />
          <span className="absolute bottom-2 inset-x-2 text-[10px] font-bold text-white/95 bg-black/45 backdrop-blur-sm rounded-lg py-0.5 text-center truncate">
            {pipIsLocal ? "You" : peerName}
          </span>
        </button>
      )}

      {/* Top Header Bar (clean unboxed metadata + caller identity) */}
      <header
        className={`relative z-20 pt-10 sm:pt-8 px-6 text-center transition-opacity duration-200 ${
          hudHidden && hasRemoteVideo ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        {onToggleMinimize && (
          <button
            type="button"
            onClick={onToggleMinimize}
            aria-label="Minimize call to popup"
            className="absolute left-4 sm:left-6 top-9 sm:top-7 h-10 w-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <div className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-pink-100/90 tracking-wide">
          <Lock className="h-3.5 w-3.5 text-[#FF7AC0] shrink-0" aria-hidden="true" />
          <span>End-to-end encrypted</span>
        </div>

        <div className="mt-3">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-sm">
            {peerName}
          </h2>
          <p className="mt-1 text-sm font-semibold text-pink-100 tabular-nums drop-shadow-sm">
            {statusLine}
          </p>
        </div>

        {mediaWarning && (
          <p
            role="status"
            className="mx-auto mt-3 max-w-md rounded-2xl bg-black/55 backdrop-blur-md border border-white/15 px-4 py-2.5 text-xs font-medium text-pink-50 leading-relaxed"
          >
            {mediaWarning}
          </p>
        )}
      </header>

      {/* Center Avatar Stage (visible on Voice Calls or Video Calls before remote video arrives without local preview) */}
      {!mainStream && (
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6">
          <div className="relative flex items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute h-44 w-44 rounded-full border border-[#FF5CAD]/20 animate-ping [animation-duration:2.8s]"
            />
            <span
              aria-hidden="true"
              className="absolute h-36 w-36 rounded-full bg-[#E30076]/20 blur-md"
            />
            <div className="relative rounded-full p-1.5 bg-gradient-to-br from-[#FF5CAD]/70 via-[#E30076]/50 to-white/25 shadow-[0_20px_50px_rgba(227,0,118,0.35)]">
              {call.isGroupCall ? (
                <div className="h-28 w-28 rounded-full bg-gradient-to-br from-[#E91E63] to-[#9E0B52] text-white flex items-center justify-center">
                  <Users className="h-12 w-12" aria-hidden="true" />
                </div>
              ) : (
                <UserAvatar name={peerName} photoUrl={peerPhoto} size="xl" tone="rose" />
              )}
            </div>
          </div>

          {call.callType === "video" && !videoEnabled && (
            <p className="mt-6 text-xs font-semibold text-pink-100/80">
              Camera is off · Tap camera button to turn on
            </p>
          )}
        </div>
      )}

      {/* Spacer when full-bleed video fills the center */}
      {mainStream && <div className="flex-1" />}

      {/* Ergonomic Bottom Control Dock (Natural Thumb Zone, >= 48px targets) */}
      <footer
        className={`relative z-20 pb-9 sm:pb-10 px-5 transition-opacity duration-200 ${
          hudHidden && hasRemoteVideo ? "opacity-0 pointer-events-none" : "opacity-100"
        }`}
      >
        {isIncomingRinging ? (
          <div className="max-w-xs mx-auto flex items-center justify-around">
            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                disabled={busyAction}
                onClick={async () => {
                  setBusyAction(true);
                  try {
                    await onDecline();
                  } finally {
                    setBusyAction(false);
                  }
                }}
                aria-label="Decline call"
                className="h-16 w-16 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white flex items-center justify-center shadow-[0_12px_28px_rgba(239,68,68,0.45)] transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                <PhoneOff className="h-7 w-7" aria-hidden="true" />
              </button>
              <span className="text-xs font-bold text-white/90">Decline</span>
            </div>

            <div className="flex flex-col items-center gap-2.5">
              <button
                type="button"
                disabled={busyAction}
                onClick={async () => {
                  setBusyAction(true);
                  try {
                    await onAccept();
                  } finally {
                    setBusyAction(false);
                  }
                }}
                aria-label="Accept call"
                className="h-16 w-16 rounded-full bg-[#10B981] hover:bg-[#059669] text-white flex items-center justify-center shadow-[0_12px_28px_rgba(16,185,129,0.48)] transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {call.callType === "video" ? (
                  <Video className="h-7 w-7" aria-hidden="true" />
                ) : (
                  <Phone className="h-7 w-7" aria-hidden="true" />
                )}
              </button>
              <span className="text-xs font-bold text-white/90">Accept</span>
            </div>
          </div>
        ) : (
          <div className="mx-auto w-fit max-w-full rounded-[32px] bg-[#160710]/70 backdrop-blur-xl border border-white/15 px-4 sm:px-5 py-3 shadow-[0_18px_48px_rgba(0,0,0,0.45)] flex items-center justify-center gap-3 sm:gap-4">
            {call.callType === "video" && onSwitchCamera && hasLocalVideo && (
              <button
                type="button"
                disabled={switchingCamera}
                onClick={() => void handleFlipCamera()}
                aria-label="Switch camera"
                className="h-12 w-12 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw
                  className={`h-5 w-5 ${switchingCamera ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
              </button>
            )}

            {call.callType === "video" && (
              <button
                type="button"
                onClick={onToggleVideo}
                aria-label={videoEnabled ? "Turn off camera" : "Turn on camera"}
                aria-pressed={!videoEnabled}
                className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  !videoEnabled
                    ? "bg-white text-[#101828]"
                    : "bg-white/15 hover:bg-white/25 text-white"
                }`}
              >
                {videoEnabled ? (
                  <Video className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <VideoOff className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? "Unmute microphone" : "Mute microphone"}
              aria-pressed={muted}
              className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                muted ? "bg-white text-[#101828]" : "bg-white/15 hover:bg-white/25 text-white"
              }`}
            >
              {muted ? (
                <MicOff className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Mic className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSpeakerMuted((prev) => !prev)}
              aria-label={speakerMuted ? "Unmute speaker" : "Mute speaker"}
              aria-pressed={speakerMuted}
              className={`h-12 w-12 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                speakerMuted
                  ? "bg-white text-[#101828]"
                  : "bg-white/15 hover:bg-white/25 text-white"
              }`}
            >
              {speakerMuted ? (
                <VolumeX className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-5 w-5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => void onEnd(elapsed)}
              aria-label="End call"
              className="h-14 w-14 rounded-full bg-[#EF4444] hover:bg-[#DC2626] text-white flex items-center justify-center shadow-[0_10px_24px_rgba(239,68,68,0.45)] transition-transform active:scale-95 cursor-pointer"
            >
              <PhoneOff className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}
