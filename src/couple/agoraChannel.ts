const AGORA_CHANNEL_REGEX = /^[A-Za-z0-9_-]{4,64}$/;
const AGORA_APP_ID_REGEX = /^[a-f0-9]{32}$/i;

export function deriveAgoraChannelName(callId: string): string {
  const cleaned = callId.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 48);
  return `jaanify_call_${cleaned || "room"}`;
}

export function validateAgoraChannelName(raw: unknown): { ok: true; channelName: string } | { ok: false; error: string } {
  if (typeof raw !== "string") {
    return { ok: false, error: "Channel name must be a string." };
  }
  const channelName = raw.trim();
  if (!AGORA_CHANNEL_REGEX.test(channelName)) {
    return {
      ok: false,
      error: "Channel name must be 4–64 characters using only letters, numbers, underscores, or hyphens.",
    };
  }
  return { ok: true, channelName };
}

export function validateAgoraAppId(raw: unknown): { ok: true; appId: string } | { ok: false; error: string } {
  if (typeof raw !== "string") {
    return { ok: false, error: "Agora App ID is missing." };
  }
  const appId = raw.trim();
  if (!AGORA_APP_ID_REGEX.test(appId)) {
    return {
      ok: false,
      error: "AGORA_APP_ID must be a valid 32-character hexadecimal App ID from console.agora.io.",
    };
  }
  return { ok: true, appId };
}
