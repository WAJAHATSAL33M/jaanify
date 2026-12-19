const CAPACITOR_ORIGINS = new Set([
  "https://localhost",
  "http://localhost",
  "capacitor://localhost",
  "ionic://localhost",
]);

function extractHttpOrigin(raw: string | undefined | null): string {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }
    return parsed.origin;
  } catch {
    return "";
  }
}

export function normalizeApiBaseUrl(raw: string | undefined | null): string {
  const origin = extractHttpOrigin(raw);
  if (!origin) return "";
  try {
    const parsed = new URL((raw ?? "").trim());
    const cleanPath = parsed.pathname.replace(/\/+$/, "");
    return cleanPath && cleanPath !== "/" ? `${origin}${cleanPath}` : origin;
  } catch {
    return origin;
  }
}

function readConfiguredApiBaseUrl(): string {
  const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  return normalizeApiBaseUrl(metaEnv?.VITE_API_BASE_URL);
}

/**
 * Resolves an API path like `/api/agora/token`.
 * On web, returns the relative path so requests stay same-origin.
 * Inside a native Capacitor Android/iOS bundle, set `VITE_API_BASE_URL` to your
 * deployed HTTPS server URL before running `npm run build && npx cap sync`.
 */
export function resolveApiUrl(path: string, baseUrlOverride?: string | null): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const base =
    baseUrlOverride !== undefined
      ? normalizeApiBaseUrl(baseUrlOverride)
      : readConfiguredApiBaseUrl();
  return base ? `${base}${cleanPath}` : cleanPath;
}

/**
 * Checks whether a browser/WebView Origin header is allowed to call Jaanify's API
 * from a native Capacitor app or configured web deployment URL.
 */
export function isAllowedApiOrigin(
  origin: string | undefined | null,
  options?: { appUrl?: string | null; extraOrigins?: string | null }
): boolean {
  const cleanOrigin = (origin ?? "").trim();
  if (!cleanOrigin) return false;
  if (CAPACITOR_ORIGINS.has(cleanOrigin)) return true;

  const appOrigin = extractHttpOrigin(options?.appUrl);
  if (appOrigin && cleanOrigin === appOrigin) return true;

  if (options?.extraOrigins) {
    for (const entry of options.extraOrigins.split(",")) {
      const allowed = extractHttpOrigin(entry);
      if (allowed && cleanOrigin === allowed) return true;
    }
  }
  return false;
}
