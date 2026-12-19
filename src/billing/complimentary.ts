export const COMPLIMENTARY_PLAN_ID = "couple_yearly" as const;

export const DEFAULT_COMPLIMENTARY_PREMIUM_EMAILS: readonly string[] = [
  "wajahaturrehman2395@gmail.com",
  "awanzada1410880@gmail.com",
  "sabir034497@gmail.com",
  "mh9482658@gmail.com",
  "forex2542@gmail.com",
  "aliamumtaz106@gmail.com",
  "mgboss247@gmail.com",
  "sm7128021@gmail.com",
  "huzaifamutaz01@gmail.com",
  "mkadnan89@gmail.com",
  "jamliii0003@gmail.com",
  "harisdesign123@gmail.com",
  "youngseagull3@gmail.com",
  "zahidamumtaz58@gmail.com",
  "muhammadsaadullah093@gmail.com",
  "ibrahimkhwn10@gmail.com",
];

export function normalizeEmail(raw: string | null | undefined): string {
  return (raw ?? "").trim().replace(/^["']|["']$/g, "").toLowerCase();
}

export function parseComplimentaryEmailAllowlist(
  rawEnv: string | undefined,
  defaults: readonly string[] = DEFAULT_COMPLIMENTARY_PREMIUM_EMAILS
): string[] {
  const raw = (rawEnv ?? "").trim();
  const parsed = raw
    .split(/[\s,;]+/)
    .map((item) => normalizeEmail(item))
    .filter((item) => item.includes("@"));
  const source = parsed.length > 0 ? parsed : defaults;
  return Array.from(new Set(source.map((item) => normalizeEmail(item)).filter(Boolean)));
}

export interface ComplimentaryStatusResult {
  complimentary: boolean;
  emailListed: boolean;
  emailVerified: boolean;
  needsEmailVerification: boolean;
  planId: typeof COMPLIMENTARY_PLAN_ID | null;
}

/**
 * Grants complimentary Premium ONLY when the caller's Firebase ID token email
 * matches the server allowlist AND is verified (`email_verified === true`).
 */
export function evaluateComplimentaryPremium(
  email: string | null | undefined,
  emailVerified: boolean,
  allowlist: readonly string[]
): ComplimentaryStatusResult {
  const normalized = normalizeEmail(email);
  const emailListed = Boolean(normalized && allowlist.includes(normalized));
  const complimentary = emailListed && Boolean(emailVerified);
  return {
    complimentary,
    emailListed,
    emailVerified: Boolean(emailVerified),
    needsEmailVerification: emailListed && !emailVerified,
    planId: complimentary ? COMPLIMENTARY_PLAN_ID : null,
  };
}
