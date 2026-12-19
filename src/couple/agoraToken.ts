import agoraToken from "agora-token";
import { validateAgoraAppId, validateAgoraChannelName } from "./agoraChannel";

const { RtcRole, RtcTokenBuilder } = agoraToken;

const DEFAULT_TOKEN_EXPIRE_SEC = 3600; // 1 hour
const MIN_EXPIRE_SEC = 60;
const MAX_EXPIRE_SEC = 86400; // 24 hours max per Agora spec

export interface AgoraTokenBuildInput {
  appId: string;
  appCertificate?: string;
  channelName: string;
  uid: string;
  expireSec?: number;
}

export interface AgoraTokenBuildResult {
  appId: string;
  channelName: string;
  uid: string;
  token: string | null;
  tokenAuthEnabled: boolean;
  expiresAtSec: number;
}

export function buildAgoraRtcToken(input: AgoraTokenBuildInput): AgoraTokenBuildResult {
  const validAppId = validateAgoraAppId(input.appId);
  if (!validAppId.ok) {
    throw new Error(validAppId.error);
  }

  const validChannel = validateAgoraChannelName(input.channelName);
  if (!validChannel.ok) {
    throw new Error(validChannel.error);
  }

  const cleanUid = typeof input.uid === "string" ? input.uid.trim() : "";
  if (!cleanUid || cleanUid.length > 255) {
    throw new Error("A valid authenticated user ID is required to generate an Agora token.");
  }

  const rawExpire = Number.isFinite(input.expireSec)
    ? Math.floor(input.expireSec as number)
    : DEFAULT_TOKEN_EXPIRE_SEC;
  const boundedExpireSec = Math.max(MIN_EXPIRE_SEC, Math.min(MAX_EXPIRE_SEC, rawExpire));
  const nowSec = Math.floor(Date.now() / 1000);
  const expiresAtSec = nowSec + boundedExpireSec;

  const cleanCert = (input.appCertificate ?? "").trim();
  if (!cleanCert) {
    // Testing-mode Agora projects have App Certificate disabled and join with token = null
    return {
      appId: validAppId.appId,
      channelName: validChannel.channelName,
      uid: cleanUid,
      token: null,
      tokenAuthEnabled: false,
      expiresAtSec,
    };
  }

  const token = RtcTokenBuilder.buildTokenWithUserAccount(
    validAppId.appId,
    cleanCert,
    validChannel.channelName,
    cleanUid,
    RtcRole.PUBLISHER,
    boundedExpireSec,
    boundedExpireSec
  );

  return {
    appId: validAppId.appId,
    channelName: validChannel.channelName,
    uid: cleanUid,
    token,
    tokenAuthEnabled: true,
    expiresAtSec,
  };
}
