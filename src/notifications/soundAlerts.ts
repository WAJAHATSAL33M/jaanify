import type { JaanifyAlertItem } from "./notificationEngine";
import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";

export type BrowserNotificationPermission = NotificationPermission | "unsupported";

let sharedAudioCtx: AudioContext | null = null;
let audioUnlockInstalled = false;

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return sharedAudioCtx;
}

/**
 * Unlocks Web Audio on the user's first tap/click/keypress so incoming call ringtones
 * and message chimes play reliably later without hitting browser autoplay blocks.
 */
export function installAudioUnlockListener(): () => void {
  if (typeof window === "undefined" || audioUnlockInstalled) {
    return () => {};
  }
  audioUnlockInstalled = true;

  const unlock = () => {
    const ctx = getOrCreateAudioContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
  };

  window.addEventListener("pointerdown", unlock, { passive: true });
  window.addEventListener("keydown", unlock, { passive: true });
  window.addEventListener("touchstart", unlock, { passive: true });

  return () => {
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
    window.removeEventListener("touchstart", unlock);
    audioUnlockInstalled = false;
  };
}

export function playMessageChime(kind: "message" | "alert" = "message"): void {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
  try {
    const now = ctx.currentTime;
    const notes = kind === "alert" ? [587.33, 783.99] : [659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + idx * 0.11;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.045, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  } catch {
    // Autoplay blocked before first gesture
  }
}

export function playCallRingPulse(isIncoming: boolean): void {
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;
  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
  try {
    const now = ctx.currentTime;
    if (isIncoming) {
      // Pleasant dual-chime incoming ringtone
      [
        { freq: 523.25, offset: 0, dur: 0.28 },
        { freq: 659.25, offset: 0.3, dur: 0.38 },
      ].forEach(({ freq, offset, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + offset);
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.06, now + offset + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.02);
      });
    } else {
      // Subtle outgoing ringback pulse
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.03, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.48);
    }
  } catch {
    // Autoplay blocked before first gesture
  }
}

export function triggerDeviceVibration(pattern: number[]): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore when blocked by browser before user gesture
  }
}

export function stopDeviceVibration(): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") {
    return;
  }
  try {
    navigator.vibrate(0);
  } catch {
    // Ignore
  }
}

export function getBrowserNotificationPermission(): BrowserNotificationPermission {
  if (Capacitor.getPlatform() === "android") {
    const savedPermission = localStorage.getItem("jaanify.android.notification-permission");
    if (savedPermission === "granted" || savedPermission === "denied") {
      return savedPermission;
    }
    return "default";
  }
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return window.Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationPermission> {
  if (Capacitor.getPlatform() === "android") {
    const permission = await PushNotifications.requestPermissions();
    const result =
      permission.receive === "granted"
        ? "granted"
        : permission.receive === "denied"
          ? "denied"
          : "default";
    localStorage.setItem("jaanify.android.notification-permission", result);
    return result;
  }
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  const ctx = getOrCreateAudioContext();
  if (ctx && ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }
  try {
    return await window.Notification.requestPermission();
  } catch {
    return window.Notification.permission;
  }
}

/**
 * Displays a real OS / browser / Android TWA system notification using the active
 * Service Worker (required on Android Chrome & Play Store TWA) with Window.Notification fallback.
 */
export async function showSystemNotification(
  alert: JaanifyAlertItem,
  onFallbackClick?: () => void
): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return false;
  }
  if (window.Notification.permission !== "granted") {
    return false;
  }

  const options: NotificationOptions & {
    vibrate?: number[];
    renotify?: boolean;
    actions?: Array<{ action: string; title: string }>;
  } = {
    body: alert.body,
    icon: "/pwa-192x192.png",
    badge: "/pwa-192x192.png",
    tag: alert.tag,
    renotify: true,
    requireInteraction: Boolean(alert.requireInteraction),
    vibrate: alert.vibrate,
    data: { target: alert.target },
  };

  if (alert.kind === "incoming_call") {
    options.actions = [
      { action: "answer", title: "Answer" },
      { action: "decline", title: "Open" },
    ];
  }

  try {
    if ("serviceWorker" in navigator) {
      const reg = await Promise.race<ServiceWorkerRegistration | null>([
        navigator.serviceWorker.ready,
        new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 600)),
      ]);
      if (reg && typeof reg.showNotification === "function") {
        await reg.showNotification(alert.title, options);
        return true;
      }
    }
  } catch {
    // Fall through to window.Notification
  }

  try {
    const note = new window.Notification(alert.title, {
      body: alert.body,
      icon: "/pwa-192x192.png",
      tag: alert.tag,
      requireInteraction: Boolean(alert.requireInteraction),
    });
    note.onclick = () => {
      window.focus();
      note.close();
      onFallbackClick?.();
    };
    return true;
  } catch {
    return false;
  }
}
