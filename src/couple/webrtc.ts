import type { CallIceCandidate, CallType } from "./model";

export type CameraFacingMode = "user" | "environment";

export function buildRtcConfiguration(): RTCConfiguration {
  const iceServers: RTCIceServer[] = [
    {
      urls: [
        "stun:stun.l.google.com:19302",
        "stun:stun1.l.google.com:19302",
        "stun:stun2.l.google.com:19302",
        "stun:stun3.l.google.com:19302",
        "stun:stun4.l.google.com:19302",
      ],
    },
  ];

  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const turnUrl = env.VITE_TURN_URL?.trim();
  const turnUsername = env.VITE_TURN_USERNAME?.trim();
  const turnCredential = env.VITE_TURN_CREDENTIAL?.trim();

  if (turnUrl) {
    const urls = turnUrl
      .split(",")
      .map((u) => u.trim())
      .filter(Boolean);
    if (urls.length > 0) {
      iceServers.push({
        urls,
        ...(turnUsername ? { username: turnUsername } : {}),
        ...(turnCredential ? { credential: turnCredential } : {}),
      });
    }
  }

  return {
    iceServers,
    iceCandidatePoolSize: 6,
  };
}

export interface WebRtcCallbacks {
  onLocalStream: (stream: MediaStream | null) => void;
  onRemoteStream: (stream: MediaStream | null) => void;
  onIceCandidate: (candidate: RTCIceCandidateInit) => Promise<void>;
  onConnectionStateChange?: (state: RTCPeerConnectionState) => void;
}

/**
 * Production browser WebRTC peer controller signaled via real-time Firestore call documents.
 * - Supports live HD video with front/back camera switching (replaceTrack without dropping call)
 * - Negotiates recvonly audio & video transceivers even when local camera/mic is denied
 * - Queues remote ICE candidates until setRemoteDescription resolves
 * - Automatically triggers ICE restart on transient connection drops
 */
export class WebRtcCallController {
  private pc: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private remoteTracks = new Map<string, MediaStreamTrack>();
  private readonly callbacks: WebRtcCallbacks;
  private addedCandidates = new Set<string>();
  private pendingRemoteCandidates: CallIceCandidate[] = [];
  private facingMode: CameraFacingMode = "user";
  private activeCallType: CallType = "audio";
  private closed = false;

  constructor(callbacks: WebRtcCallbacks) {
    this.callbacks = callbacks;
  }

  getFacingMode(): CameraFacingMode {
    return this.facingMode;
  }

  async prepareLocalMedia(
    callType: CallType
  ): Promise<{ stream: MediaStream | null; warning: string | null }> {
    this.activeCallType = callType;

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      return {
        stream: null,
        warning: "Camera and microphone access is unavailable in this browser.",
      };
    }

    const audioConstraints: MediaTrackConstraints = {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    };

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: audioConstraints,
        video:
          callType === "video"
            ? {
                facingMode: { ideal: this.facingMode },
                width: { ideal: 1280, max: 1920 },
                height: { ideal: 720, max: 1080 },
                frameRate: { ideal: 30, max: 30 },
              }
            : false,
      });
      if (this.closed) {
        stream.getTracks().forEach((t) => t.stop());
        return { stream: null, warning: null };
      }
      this.localStream = stream;
      this.callbacks.onLocalStream(new MediaStream(stream.getTracks()));
      return { stream, warning: null };
    } catch {
      // Fallback 1: retry with simpler video constraints (helps older webcams/mobile browsers)
      if (callType === "video") {
        try {
          const basicVideo = await navigator.mediaDevices.getUserMedia({
            audio: audioConstraints,
            video: true,
          });
          if (this.closed) {
            basicVideo.getTracks().forEach((t) => t.stop());
            return { stream: null, warning: null };
          }
          this.localStream = basicVideo;
          this.callbacks.onLocalStream(new MediaStream(basicVideo.getTracks()));
          return { stream: basicVideo, warning: null };
        } catch {
          // Fallback 2: try audio-only microphone so user can still talk & watch remote video
          try {
            const audioOnly = await navigator.mediaDevices.getUserMedia({
              audio: audioConstraints,
              video: false,
            });
            if (this.closed) {
              audioOnly.getTracks().forEach((t) => t.stop());
              return { stream: null, warning: null };
            }
            this.localStream = audioOnly;
            this.callbacks.onLocalStream(new MediaStream(audioOnly.getTracks()));
            return {
              stream: audioOnly,
              warning: "Camera unavailable. Continuing with live voice audio.",
            };
          } catch {
            // Fall through to no-media warning
          }
        }
      }
      return {
        stream: null,
        warning:
          "Allow microphone and camera permissions in your browser to share live audio or video.",
      };
    }
  }

  private emitRemoteStream(): void {
    if (this.closed) return;
    const liveTracks = Array.from(this.remoteTracks.values()).filter(
      (t) => t.readyState !== "ended"
    );
    if (liveTracks.length === 0) {
      this.callbacks.onRemoteStream(null);
      return;
    }
    this.callbacks.onRemoteStream(new MediaStream(liveTracks));
  }

  private ensurePeerConnection(callType: CallType = this.activeCallType): RTCPeerConnection | null {
    if (typeof RTCPeerConnection === "undefined") return null;
    if (this.pc) return this.pc;

    const pc = new RTCPeerConnection(buildRtcConfiguration());

    const localAudioTracks = this.localStream?.getAudioTracks() ?? [];
    const localVideoTracks = this.localStream?.getVideoTracks() ?? [];

    if (localAudioTracks.length > 0 && this.localStream) {
      localAudioTracks.forEach((track) => pc.addTrack(track, this.localStream!));
    } else {
      try {
        pc.addTransceiver("audio", { direction: "recvonly" });
      } catch {
        // Older browsers fall back to offerToReceiveAudio
      }
    }

    if (localVideoTracks.length > 0 && this.localStream) {
      localVideoTracks.forEach((track) => pc.addTrack(track, this.localStream!));
    } else if (callType === "video") {
      // Allow receiving remote live video even if local user's camera is unavailable/denied
      try {
        pc.addTransceiver("video", { direction: "recvonly" });
      } catch {
        // Older browsers fall back to offerToReceiveVideo
      }
    }

    pc.ontrack = (event) => {
      const incomingTracks =
        event.streams && event.streams[0] ? event.streams[0].getTracks() : [event.track];
      for (const track of incomingTracks) {
        if (!track) continue;
        this.remoteTracks.set(track.id, track);
        track.onunmute = () => {
          this.emitRemoteStream();
        };
        track.onended = () => {
          this.remoteTracks.delete(track.id);
          this.emitRemoteStream();
        };
      }
      this.emitRemoteStream();
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        void this.callbacks.onIceCandidate(event.candidate.toJSON()).catch(() => {});
      }
    };

    pc.onconnectionstatechange = () => {
      this.callbacks.onConnectionStateChange?.(pc.connectionState);
      if (pc.connectionState === "failed" && typeof pc.restartIce === "function") {
        try {
          pc.restartIce();
        } catch {
          // Ignore restart failures on closed connections
        }
      }
    };

    pc.oniceconnectionstatechange = () => {
      if (pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed") {
        this.callbacks.onConnectionStateChange?.("connected");
      } else if (pc.iceConnectionState === "disconnected") {
        this.callbacks.onConnectionStateChange?.("disconnected");
      } else if (pc.iceConnectionState === "failed") {
        this.callbacks.onConnectionStateChange?.("failed");
        if (typeof pc.restartIce === "function") {
          try {
            pc.restartIce();
          } catch {
            // Ignore
          }
        }
      }
    };

    this.pc = pc;
    return pc;
  }

  private async flushPendingRemoteCandidates(): Promise<void> {
    if (!this.pc || !this.pc.remoteDescription || this.pendingRemoteCandidates.length === 0) {
      return;
    }
    const queue = this.pendingRemoteCandidates;
    this.pendingRemoteCandidates = [];
    for (const item of queue) {
      if (this.addedCandidates.has(item.id)) continue;
      this.addedCandidates.add(item.id);
      try {
        const init = JSON.parse(item.candidate) as RTCIceCandidateInit;
        await this.pc.addIceCandidate(new RTCIceCandidate(init));
      } catch {
        // Ignore stale or malformed ICE candidates
      }
    }
  }

  async createOfferSdp(callType: CallType = "audio"): Promise<string> {
    this.activeCallType = callType;
    const pc = this.ensurePeerConnection(callType);
    if (!pc) return "";
    const offer = await pc.createOffer({
      offerToReceiveAudio: true,
      offerToReceiveVideo: callType === "video",
    });
    await pc.setLocalDescription(offer);
    return JSON.stringify(offer);
  }

  async acceptOfferAndCreateAnswer(offerJson: string, callType?: CallType): Promise<string> {
    const resolvedType = callType ?? this.activeCallType;
    const pc = this.ensurePeerConnection(resolvedType);
    if (!pc || !offerJson) return "";
    const offerDesc = JSON.parse(offerJson) as RTCSessionDescriptionInit;
    await pc.setRemoteDescription(new RTCSessionDescription(offerDesc));
    await this.flushPendingRemoteCandidates();
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    return JSON.stringify(answer);
  }

  async applyRemoteAnswer(answerJson: string): Promise<void> {
    if (!this.pc || !answerJson || this.pc.currentRemoteDescription) return;
    const answerDesc = JSON.parse(answerJson) as RTCSessionDescriptionInit;
    await this.pc.setRemoteDescription(new RTCSessionDescription(answerDesc));
    await this.flushPendingRemoteCandidates();
  }

  async addRemoteCandidates(candidates: CallIceCandidate[]): Promise<void> {
    for (const item of candidates) {
      if (this.addedCandidates.has(item.id)) continue;
      if (!this.pc || !this.pc.remoteDescription) {
        if (!this.pendingRemoteCandidates.some((c) => c.id === item.id)) {
          this.pendingRemoteCandidates.push(item);
        }
        continue;
      }
      this.addedCandidates.add(item.id);
      try {
        const init = JSON.parse(item.candidate) as RTCIceCandidateInit;
        await this.pc.addIceCandidate(new RTCIceCandidate(init));
      } catch {
        // Ignore stale or malformed ICE candidates
      }
    }
  }

  setMuted(muted: boolean): void {
    this.localStream?.getAudioTracks().forEach((track) => {
      track.enabled = !muted;
    });
  }

  setVideoEnabled(enabled: boolean): void {
    this.localStream?.getVideoTracks().forEach((track) => {
      track.enabled = enabled;
    });
  }

  async switchCamera(): Promise<CameraFacingMode | null> {
    if (
      this.closed ||
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      return null;
    }

    const nextFacing: CameraFacingMode = this.facingMode === "user" ? "environment" : "user";
    try {
      const nextVideoStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: nextFacing },
          width: { ideal: 1280, max: 1920 },
          height: { ideal: 720, max: 1080 },
        },
        audio: false,
      });
      const newVideoTrack = nextVideoStream.getVideoTracks()[0];
      if (!newVideoTrack) return null;

      if (this.closed) {
        newVideoTrack.stop();
        return null;
      }

      // Replace track on active RTCPeerConnection without renegotiating/dropping the call
      const videoSender = this.pc?.getSenders().find((s) => s.track?.kind === "video");
      if (videoSender) {
        await videoSender.replaceTrack(newVideoTrack);
      }

      // Stop old local video tracks and replace inside localStream
      const audioTracks = this.localStream?.getAudioTracks() ?? [];
      this.localStream?.getVideoTracks().forEach((oldTrack) => oldTrack.stop());

      this.localStream = new MediaStream([...audioTracks, newVideoTrack]);
      this.facingMode = nextFacing;
      this.callbacks.onLocalStream(new MediaStream(this.localStream.getTracks()));
      return nextFacing;
    } catch {
      return null;
    }
  }

  close(): void {
    this.closed = true;
    this.pendingRemoteCandidates = [];
    this.addedCandidates.clear();
    this.localStream?.getTracks().forEach((track) => track.stop());
    this.localStream = null;
    this.remoteTracks.forEach((track) => track.stop());
    this.remoteTracks.clear();
    if (this.pc) {
      try {
        this.pc.close();
      } catch {
        // Ignore already-closed peer connection
      }
      this.pc = null;
    }
    this.callbacks.onLocalStream(null);
    this.callbacks.onRemoteStream(null);
  }
}
