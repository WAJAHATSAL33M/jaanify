import type {
  IAgoraRTCClient,
  IAgoraRTCRemoteUser,
  ICameraVideoTrack,
  IMicrophoneAudioTrack,
} from "agora-rtc-sdk-ng";
import type { CallType } from "./model";
import type { CameraFacingMode } from "./webrtc";
import { resolveApiUrl } from "../config/apiBase";

export interface AgoraServerStatus {
  configured: boolean;
  tokenAuthEnabled: boolean;
  provider: "agora";
}

export interface AgoraJoinConfig {
  configured: true;
  provider: "agora";
  appId: string;
  channelName: string;
  uid: string;
  token: string | null;
  tokenAuthEnabled: boolean;
  expiresAtSec: number;
}

export interface AgoraCallCallbacks {
  onLocalStream: (stream: MediaStream | null) => void;
  onRemoteStream: (stream: MediaStream | null) => void;
  onConnectionStateChange?: (state: RTCPeerConnectionState) => void;
  onRefreshToken?: (channelName: string) => Promise<string | null>;
}

interface RemoteMediaEntry {
  audioTrack?: IAgoraRTCRemoteUser["audioTrack"];
  videoTrack?: IAgoraRTCRemoteUser["videoTrack"];
}

export async function fetchAgoraServerStatus(): Promise<AgoraServerStatus> {
  try {
    const resp = await fetch(resolveApiUrl("/api/agora/config"), { method: "GET" });
    if (!resp.ok) {
      return { configured: false, tokenAuthEnabled: false, provider: "agora" };
    }
    const data = (await resp.json()) as Partial<AgoraServerStatus>;
    return {
      configured: Boolean(data.configured),
      tokenAuthEnabled: Boolean(data.tokenAuthEnabled),
      provider: "agora",
    };
  } catch {
    return { configured: false, tokenAuthEnabled: false, provider: "agora" };
  }
}

export async function fetchAgoraJoinConfig(
  channelName: string,
  idToken: string | null,
  refreshIdToken?: () => Promise<string | null>
): Promise<AgoraJoinConfig | null> {
  if (!idToken) return null;
  const requestToken = async (bearer: string) =>
    fetch(resolveApiUrl("/api/agora/token"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${bearer}`,
      },
      body: JSON.stringify({ channelName }),
    });

  let resp = await requestToken(idToken);
  if (resp.status === 401 && refreshIdToken) {
    const freshToken = await refreshIdToken();
    if (freshToken) {
      resp = await requestToken(freshToken);
    }
  }

  if (resp.status === 503) {
    return null;
  }

  const payload = (await resp.json().catch(() => ({}))) as Partial<AgoraJoinConfig> & {
    error?: string;
  };
  if (!resp.ok) {
    throw new Error(payload.error || "Could not authorize Agora call session.");
  }
  if (!payload.appId || !payload.channelName || !payload.uid) {
    return null;
  }

  return {
    configured: true,
    provider: "agora",
    appId: payload.appId,
    channelName: payload.channelName,
    uid: payload.uid,
    token: payload.token ?? null,
    tokenAuthEnabled: Boolean(payload.tokenAuthEnabled),
    expiresAtSec: Number(payload.expiresAtSec ?? 0),
  };
}

/**
 * Lazy-loaded Agora RTC call controller implementing Jaanify's live voice/video interface.
 * - Dynamically imports `agora-rtc-sdk-ng` only when a call starts so Chats boot speed stays instant
 * - Exposes standard MediaStream tracks to ActiveCallOverlay (zero double-audio echo)
 * - Supports instant camera flip, mic mute, camera toggle, and automatic token renewal
 */
export class AgoraCallController {
  private readonly callbacks: AgoraCallCallbacks;
  private agoraSdk: typeof import("agora-rtc-sdk-ng").default | null = null;
  private client: IAgoraRTCClient | null = null;
  private localAudioTrack: IMicrophoneAudioTrack | null = null;
  private localVideoTrack: ICameraVideoTrack | null = null;
  private remoteUsers = new Map<string, RemoteMediaEntry>();
  private extraPlayingAudioUids = new Set<string>();
  private facingMode: CameraFacingMode = "user";
  private activeCameraDeviceId: string | null = null;
  private activeChannelName: string | null = null;
  private joined = false;
  private closed = false;

  constructor(callbacks: AgoraCallCallbacks) {
    this.callbacks = callbacks;
  }

  getFacingMode(): CameraFacingMode {
    return this.facingMode;
  }

  private async loadSdk() {
    if (this.agoraSdk) return this.agoraSdk;
    const mod = await import("agora-rtc-sdk-ng");
    const sdk = mod.default;
    sdk.setLogLevel(3); // Error & fatal logs only for clean runtime
    this.agoraSdk = sdk;
    return sdk;
  }

  private emitLocalStream(): void {
    if (this.closed) return;
    const tracks: MediaStreamTrack[] = [];
    const audioTrack = this.localAudioTrack?.getMediaStreamTrack();
    const videoTrack = this.localVideoTrack?.getMediaStreamTrack();
    if (audioTrack && audioTrack.readyState !== "ended") tracks.push(audioTrack);
    if (videoTrack && videoTrack.readyState !== "ended") tracks.push(videoTrack);
    this.callbacks.onLocalStream(tracks.length > 0 ? new MediaStream(tracks) : null);
  }

  private emitRemoteStream(): void {
    if (this.closed) return;
    const tracks: MediaStreamTrack[] = [];
    let primaryAudioAttached = false;
    let primaryVideoAttached = false;

    for (const [remoteUid, media] of this.remoteUsers.entries()) {
      const aTrack = media.audioTrack?.getMediaStreamTrack();
      if (aTrack && aTrack.readyState !== "ended") {
        if (!primaryAudioAttached) {
          // Primary remote audio goes to ActiveCallOverlay's <audio> element (supports speaker mute UI)
          tracks.push(aTrack);
          primaryAudioAttached = true;
          if (this.extraPlayingAudioUids.has(remoteUid)) {
            media.audioTrack?.stop();
            this.extraPlayingAudioUids.delete(remoteUid);
          }
        } else if (!this.extraPlayingAudioUids.has(remoteUid)) {
          // Additional speakers in group calls play directly via Agora's WebAudio mixer
          media.audioTrack?.play();
          this.extraPlayingAudioUids.add(remoteUid);
        }
      }

      const vTrack = media.videoTrack?.getMediaStreamTrack();
      if (!primaryVideoAttached && vTrack && vTrack.readyState !== "ended") {
        tracks.push(vTrack);
        primaryVideoAttached = true;
      }
    }

    this.callbacks.onRemoteStream(tracks.length > 0 ? new MediaStream(tracks) : null);
  }

  private async queryMediaPermissionState(
    kind: "microphone" | "camera"
  ): Promise<PermissionState | "unknown"> {
    try {
      if (typeof navigator === "undefined" || !navigator.permissions?.query) {
        return "unknown";
      }
      const status = await navigator.permissions.query({ name: kind as PermissionName });
      return status.state;
    } catch {
      return "unknown";
    }
  }

  async prepareLocalMedia(
    callType: CallType
  ): Promise<{ stream: MediaStream | null; warning: string | null }> {
    try {
      if (
        typeof navigator === "undefined" ||
        typeof navigator.mediaDevices?.getUserMedia !== "function"
      ) {
        return {
          stream: null,
          warning:
            "Microphone and camera access is unavailable in this browser. Open Jaanify over HTTPS to share live audio or video.",
        };
      }

      const AgoraRTC = await this.loadSdk();
      if (this.closed) return { stream: null, warning: null };

      const [micPerm, camPerm] = await Promise.all([
        this.queryMediaPermissionState("microphone"),
        callType === "video"
          ? this.queryMediaPermissionState("camera")
          : Promise.resolve("unknown" as const),
      ]);

      let micDenied = micPerm === "denied";
      let camDenied = callType === "video" && camPerm === "denied";
      let warning: string | null = null;

      // Silence expected PERMISSION_DENIED SDK console errors while probing user media tracks;
      // user-facing guidance is returned via `warning` below.
      AgoraRTC.setLogLevel(4);
      try {
        if (!micDenied) {
          try {
            this.localAudioTrack = await AgoraRTC.createMicrophoneAudioTrack({
              AEC: true,
              ANS: true,
              AGC: true,
            });
          } catch (err) {
            this.localAudioTrack = null;
            const text = err instanceof Error ? `${err.name} ${err.message}` : String(err);
            if (/PERMISSION_DENIED|NotAllowedError|Permission denied/i.test(text)) {
              micDenied = true;
            }
          }
        }

        if (callType === "video" && !camDenied) {
          try {
            this.localVideoTrack = await AgoraRTC.createCameraVideoTrack({
              encoderConfig: "720p_2",
              facingMode: this.facingMode,
            });
          } catch (err) {
            const firstErr = err instanceof Error ? `${err.name} ${err.message}` : String(err);
            if (/PERMISSION_DENIED|NotAllowedError|Permission denied/i.test(firstErr)) {
              this.localVideoTrack = null;
              camDenied = true;
            } else {
              try {
                this.localVideoTrack = await AgoraRTC.createCameraVideoTrack();
              } catch (retryErr) {
                this.localVideoTrack = null;
                const retryText =
                  retryErr instanceof Error ? `${retryErr.name} ${retryErr.message}` : String(retryErr);
                if (/PERMISSION_DENIED|NotAllowedError|Permission denied/i.test(retryText)) {
                  camDenied = true;
                }
              }
            }
          }
        }
      } finally {
        AgoraRTC.setLogLevel(3);
      }

      if (this.closed) {
        this.disposeLocalTracks();
        return { stream: null, warning: null };
      }

      this.emitLocalStream();

      if (!this.localAudioTrack && !this.localVideoTrack) {
        if (micDenied || camDenied) {
          warning =
            "Microphone or camera permission is blocked. Enable access in your browser or phone settings to share live audio or video.";
        } else {
          warning =
            "Allow microphone and camera permissions in your browser to share live audio or video.";
        }
        return { stream: null, warning };
      }

      if (!this.localAudioTrack && this.localVideoTrack) {
        warning = micDenied
          ? "Microphone permission is blocked. Allow microphone access in settings so the other person can hear you."
          : "Microphone unavailable. Continuing with video only.";
      } else if (callType === "video" && !this.localVideoTrack && this.localAudioTrack) {
        warning = camDenied
          ? "Camera permission is blocked. Continuing with live voice audio."
          : "Camera unavailable. Continuing with live voice audio.";
      }

      const combined: MediaStreamTrack[] = [];
      const aTrack = this.localAudioTrack?.getMediaStreamTrack();
      const vTrack = this.localVideoTrack?.getMediaStreamTrack();
      if (aTrack) combined.push(aTrack);
      if (vTrack) combined.push(vTrack);
      return {
        stream: combined.length > 0 ? new MediaStream(combined) : null,
        warning,
      };
    } catch {
      return {
        stream: null,
        warning:
          "Allow microphone and camera permissions in your browser to share live audio or video.",
      };
    }
  }

  async joinChannel(params: {
    appId: string;
    channelName: string;
    token: string | null;
    uid: string;
  }): Promise<void> {
    if (this.closed) return;
    const AgoraRTC = await this.loadSdk();
    if (this.closed) return;

    this.activeChannelName = params.channelName;
    const client = AgoraRTC.createClient({ mode: "rtc", codec: "vp8" });
    this.client = client;

    client.on("user-published", async (user, mediaType) => {
      if (this.closed || !this.client) return;
      try {
        await this.client.subscribe(user, mediaType);
        const key = String(user.uid);
        const entry = this.remoteUsers.get(key) ?? {};
        if (mediaType === "audio") {
          entry.audioTrack = user.audioTrack;
        }
        if (mediaType === "video") {
          entry.videoTrack = user.videoTrack;
        }
        this.remoteUsers.set(key, entry);
        this.emitRemoteStream();
        this.callbacks.onConnectionStateChange?.("connected");
      } catch {
        // Ignore transient subscribe errors when remote user leaves mid-handshake
      }
    });

    client.on("user-unpublished", (user, mediaType) => {
      const key = String(user.uid);
      const entry = this.remoteUsers.get(key);
      if (!entry) return;
      if (mediaType === "audio") {
        entry.audioTrack?.stop();
        this.extraPlayingAudioUids.delete(key);
        delete entry.audioTrack;
      }
      if (mediaType === "video") {
        delete entry.videoTrack;
      }
      if (!entry.audioTrack && !entry.videoTrack) {
        this.remoteUsers.delete(key);
      } else {
        this.remoteUsers.set(key, entry);
      }
      this.emitRemoteStream();
    });

    client.on("user-left", (user) => {
      const key = String(user.uid);
      const entry = this.remoteUsers.get(key);
      entry?.audioTrack?.stop();
      this.extraPlayingAudioUids.delete(key);
      this.remoteUsers.delete(key);
      this.emitRemoteStream();
    });

    client.on("connection-state-change", (curState) => {
      if (this.closed) return;
      if (curState === "CONNECTED") {
        this.callbacks.onConnectionStateChange?.("connected");
      } else if (curState === "CONNECTING") {
        this.callbacks.onConnectionStateChange?.("connecting");
      } else if (curState === "RECONNECTING") {
        this.callbacks.onConnectionStateChange?.("disconnected");
      } else if (curState === "DISCONNECTED") {
        this.callbacks.onConnectionStateChange?.("closed");
      }
    });

    client.on("token-privilege-will-expire", async () => {
      if (this.closed || !this.client || !this.activeChannelName || !this.callbacks.onRefreshToken) {
        return;
      }
      try {
        const freshToken = await this.callbacks.onRefreshToken(this.activeChannelName);
        if (freshToken && !this.closed && this.client) {
          await this.client.renewToken(freshToken);
        }
      } catch {
        // Ignore token refresh errors if call is ending
      }
    });

    this.callbacks.onConnectionStateChange?.("connecting");
    await client.join(params.appId, params.channelName, params.token || null, params.uid);
    if (this.closed) {
      await client.leave().catch(() => {});
      return;
    }
    this.joined = true;

    const toPublish: Array<IMicrophoneAudioTrack | ICameraVideoTrack> = [];
    if (this.localAudioTrack) toPublish.push(this.localAudioTrack);
    if (this.localVideoTrack && this.localVideoTrack.enabled) toPublish.push(this.localVideoTrack);

    if (toPublish.length > 0) {
      await client.publish(toPublish);
    }
  }

  setMuted(muted: boolean): void {
    if (!this.localAudioTrack) return;
    void this.localAudioTrack.setMuted(muted).catch(() => {});
  }

  setVideoEnabled(enabled: boolean): void {
    if (!this.localVideoTrack) return;
    void this.localVideoTrack
      .setEnabled(enabled)
      .then(async () => {
        if (this.closed) return;
        this.emitLocalStream();
        if (enabled && this.client && this.joined && this.localVideoTrack) {
          const isPublished = this.client.localTracks.includes(this.localVideoTrack);
          if (!isPublished) {
            await this.client.publish(this.localVideoTrack).catch(() => {});
          }
        }
      })
      .catch(() => {});
  }

  async switchCamera(): Promise<CameraFacingMode | null> {
    if (this.closed || !this.localVideoTrack) return null;
    const nextFacing: CameraFacingMode = this.facingMode === "user" ? "environment" : "user";
    try {
      await this.localVideoTrack.setDevice({ facingMode: nextFacing });
      this.facingMode = nextFacing;
      this.emitLocalStream();
      return nextFacing;
    } catch {
      // Fallback for desktop webcams: cycle enumerated camera deviceIds
      try {
        const AgoraRTC = await this.loadSdk();
        const cameras = await AgoraRTC.getCameras();
        if (cameras.length < 2) return null;
        const currentIndex = cameras.findIndex((c) => c.deviceId === this.activeCameraDeviceId);
        const nextCam = cameras[(currentIndex + 1) % cameras.length];
        await this.localVideoTrack.setDevice(nextCam.deviceId);
        this.activeCameraDeviceId = nextCam.deviceId;
        this.facingMode = nextFacing;
        this.emitLocalStream();
        return nextFacing;
      } catch {
        return null;
      }
    }
  }

  private disposeLocalTracks(): void {
    if (this.localAudioTrack) {
      try {
        this.localAudioTrack.stop();
        this.localAudioTrack.close();
      } catch {
        // Ignore already-closed track
      }
      this.localAudioTrack = null;
    }
    if (this.localVideoTrack) {
      try {
        this.localVideoTrack.stop();
        this.localVideoTrack.close();
      } catch {
        // Ignore already-closed track
      }
      this.localVideoTrack = null;
    }
  }

  close(): void {
    this.closed = true;
    this.joined = false;
    this.disposeLocalTracks();
    for (const entry of this.remoteUsers.values()) {
      try {
        entry.audioTrack?.stop();
      } catch {
        // Ignore
      }
    }
    this.remoteUsers.clear();
    this.extraPlayingAudioUids.clear();
    if (this.client) {
      const leavingClient = this.client;
      this.client = null;
      void leavingClient.leave().catch(() => {});
    }
    this.callbacks.onLocalStream(null);
    this.callbacks.onRemoteStream(null);
  }
}
