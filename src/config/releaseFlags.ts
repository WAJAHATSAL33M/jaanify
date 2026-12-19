export interface ReleaseFlags {
  /** Real WebRTC audio & video calls signaled via Firestore. */
  readonly enableCalls: boolean;
  /** WhatsApp-style voice note recording and inline playback. */
  readonly enableVoiceNotes: boolean;
  /** Phone SMS verification enabled by default. */
  readonly enablePhoneAuth: boolean;
  /** Jaanify Premium plan gating for advanced Partner Hub facilities. */
  readonly enablePremium: boolean;
}

function readEnvFlag(name: string, defaultValue = false): boolean {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const raw = metaEnv?.[name];
  if (raw === undefined || raw === "") return defaultValue;
  return raw === "true";
}

export const RELEASE_FLAGS: ReleaseFlags = Object.freeze({
  enableCalls: readEnvFlag("VITE_ENABLE_CALLS", true),
  enableVoiceNotes: readEnvFlag("VITE_ENABLE_VOICE_NOTES", true),
  enablePhoneAuth: readEnvFlag("VITE_ENABLE_PHONE_AUTH", true),
  enablePremium: readEnvFlag("VITE_ENABLE_PREMIUM", true),
});
