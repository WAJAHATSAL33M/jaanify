export type PublicComplianceRoute =
  | "privacy_policy"
  | "terms_of_service"
  | "payment_policy"
  | "delete_account";

export interface DigitalAssetLinksStatement {
  relation: ["delegate_permission/common.handle_all_urls"];
  target: {
    namespace: "android_app";
    package_name: string;
    sha256_cert_fingerprints: string[];
  };
}

const VALID_PACKAGE_REGEX = /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/;
const VALID_SHA256_FINGERPRINT_REGEX = /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/;

/**
 * Public Google Play Console App Signing SHA-256 fingerprints for com.jaanify.app.
 * Safe to commit (served publicly at /.well-known/assetlinks.json).
 * Override anytime via the ANDROID_SHA256_FINGERPRINTS environment variable.
 */
export const DEFAULT_ANDROID_SHA256_FINGERPRINTS =
  "33:A2:85:F4:FB:63:EA:6B:FD:B6:C9:3D:8D:19:AC:99:69:0D:4A:58:9A:F1:54:B4:3C:0E:69:2D:B7:27:8C:16," +
  "84:AD:E9:49:F7:93:A1:BE:B6:3B:65:A4:12:14:B5:B2:7F:74:A5:32:56:D0:A3:77:1A:36:5C:92:32:E2:A7:90";

export function normalizeAndroidPackageName(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim();
  return VALID_PACKAGE_REGEX.test(trimmed) ? trimmed : "com.jaanify.app";
}

export function parseAndroidSha256Fingerprints(raw: string | undefined): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  for (const part of raw.split(/[\s,;]+/)) {
    const upper = part.trim().toUpperCase();
    if (VALID_SHA256_FINGERPRINT_REGEX.test(upper)) {
      seen.add(upper);
    }
  }
  return Array.from(seen);
}

export function buildAssetLinksStatements(
  packageNameRaw: string | undefined,
  fingerprintsRaw: string | undefined
): DigitalAssetLinksStatement[] {
  const packageName = normalizeAndroidPackageName(packageNameRaw);
  const fingerprints = parseAndroidSha256Fingerprints(fingerprintsRaw);
  return [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: packageName,
        sha256_cert_fingerprints: fingerprints,
      },
    },
  ];
}

export function resolvePublicComplianceRoute(pathname: string): PublicComplianceRoute | null {
  const clean = pathname.trim().toLowerCase().replace(/\/+$/, "") || "/";
  if (clean === "/privacy-policy" || clean === "/privacy") {
    return "privacy_policy";
  }
  if (clean === "/terms-of-service" || clean === "/terms" || clean === "/tos") {
    return "terms_of_service";
  }
  if (clean === "/payment-policy" || clean === "/billing-policy") {
    return "payment_policy";
  }
  if (clean === "/delete-account" || clean === "/account-deletion") {
    return "delete_account";
  }
  return null;
}
