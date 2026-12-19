import { ArrowLeft, Download, FileText, Mail, ShieldCheck, Trash2 } from "lucide-react";
import type { PublicComplianceRoute } from "../play/playCompliance";
import { PaymentPolicyView } from "./PaymentPolicyView";

const TERMS_PDF_URL = "/assets/aistudio/Jaanify_Terms_of_Service_c30558c0.pdf";
const PRIVACY_PDF_URL = "/assets/aistudio/Jaanify_Privacy_Policy_7d690659.pdf";
const SUPPORT_EMAIL = "info@jaanify.com";
const ALT_EMAIL = "linksay01@yahoo.com";

interface PublicLegalViewProps {
  route: PublicComplianceRoute;
  onNavigateApp: () => void;
  onNavigateRoute: (route: PublicComplianceRoute) => void;
}

function LegalFooterNav({
  current,
  onNavigateRoute,
}: {
  current: PublicComplianceRoute;
  onNavigateRoute: (route: PublicComplianceRoute) => void;
}) {
  const links: Array<{ route: PublicComplianceRoute; label: string }> = [
    { route: "terms_of_service", label: "Terms of Service" },
    { route: "privacy_policy", label: "Privacy Policy" },
    { route: "payment_policy", label: "Payment Policy" },
    { route: "delete_account", label: "Delete Account" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-pink-100 text-xs font-semibold text-[#6A7282]">
      {links
        .filter((item) => item.route !== current)
        .map((item) => (
          <button
            key={item.route}
            type="button"
            onClick={() => onNavigateRoute(item.route)}
            className="hover:text-[#E30076] cursor-pointer"
          >
            {item.label}
          </button>
        ))}
      <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:text-[#E30076]">
        {SUPPORT_EMAIL}
      </a>
    </div>
  );
}

export function PublicLegalView({
  route,
  onNavigateApp,
  onNavigateRoute,
}: PublicLegalViewProps) {
  if (route === "payment_policy") {
    return (
      <main className="min-h-[100dvh] jaanify-canvas text-[#101828]">
        <div className="mx-auto w-full max-w-3xl pb-8">
          <PaymentPolicyView onBack={onNavigateApp} />
          <div className="px-4 sm:px-6">
            <LegalFooterNav current="payment_policy" onNavigateRoute={onNavigateRoute} />
          </div>
        </div>
      </main>
    );
  }

  if (route === "terms_of_service") {
    return (
      <main
        data-testid="public-terms-of-service-view"
        className="min-h-[100dvh] jaanify-canvas text-[#101828]"
      >
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 pt-4 pb-10 space-y-4">
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <button
                type="button"
                onClick={onNavigateApp}
                aria-label="Back to Jaanify"
                className="h-10 w-10 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <h1 className="text-[20px] font-black tracking-tight text-[#101828]">
                  Terms of Service
                </h1>
                <p className="text-[11.5px] text-[#6A7282]">
                  Version 1.0 · Effective 13 December 2026 · Jaanify — Bringing Hearts Closer.
                </p>
              </div>
            </div>
            <a
              href={TERMS_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 min-h-[38px] px-3.5 rounded-full bg-white border border-pink-200 text-[#C4005C] hover:bg-[#FFF0F7] text-[11.5px] font-bold inline-flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PDF</span>
            </a>
          </header>

          <section className="rounded-[22px] bg-gradient-to-br from-[#FFF0F7] to-white border border-pink-100 p-4 space-y-2">
            <div className="flex items-center gap-2 text-[#C4005C]">
              <FileText className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="text-sm font-extrabold">Terms at a Glance</h2>
            </div>
            <ul className="space-y-1 text-xs text-[#4A3B45] leading-relaxed list-disc list-inside">
              <li>
                <strong>18+ only:</strong> You must be at least 18 years old to use Jaanify.
              </li>
              <li>
                <strong>Be respectful:</strong> Harassment, impersonation, fraud, spam, and illegal
                content can lead to suspension or a ban.
              </li>
              <li>
                <strong>Mutual consent:</strong> Partner connections require acceptance from both
                people. Either person can disconnect at any time.
              </li>
              <li>
                <strong>Your content stays yours:</strong> You grant only the limited licence needed
                to operate the service.
              </li>
              <li>
                <strong>Store billing:</strong> Paid subscriptions are billed through Google Play
                or the Apple App Store and managed or cancelled there.
              </li>
              <li>
                <strong>Questions?</strong> Contact{" "}
                <a href={`mailto:${SUPPORT_EMAIL}`} className="font-bold text-[#E30076] underline">
                  {SUPPORT_EMAIL}
                </a>
                .
              </li>
            </ul>
          </section>

          <section className="jaanify-card rounded-[20px] p-4 space-y-2">
            <h3 className="text-[13px] font-extrabold text-[#101828]">Document Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#4B5563]">
              <p>
                <strong className="text-[#101828]">Service Provider:</strong> Jaanify Digital Ltd
                (owner: Mudassir Iqbal)
              </p>
              <p>
                <strong className="text-[#101828]">Location:</strong> Wah Cantt, Punjab, Pakistan
              </p>
              <p>
                <strong className="text-[#101828]">Website:</strong>{" "}
                <a
                  href="https://jaanify.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E30076] font-semibold underline"
                >
                  https://jaanify.com
                </a>
              </p>
              <p>
                <strong className="text-[#101828]">Email:</strong>{" "}
                <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#E30076] font-semibold underline">
                  {SUPPORT_EMAIL}
                </a>{" "}
                ·{" "}
                <a href={`mailto:${ALT_EMAIL}`} className="text-[#E30076] font-semibold underline">
                  {ALT_EMAIL}
                </a>
              </p>
            </div>
          </section>

          <div className="space-y-3">
            {[
              {
                title: "1. Acceptance, Service & Eligibility (18+)",
                body: "By registering for or using Jaanify, you agree to these Terms and our Privacy Policy. Jaanify is strictly for adults aged 18 or older who are not barred from using the service under the laws of Pakistan or their own country. Jaanify is a communication and relationship platform, not a guarantee of any relationship outcome or an emergency service.",
              },
              {
                title: "2. Your Account, Security & Verification",
                body: "You register using a verified phone number (SMS OTP), Google account, or email address and must keep your credentials safe. Never share OTP codes—Jaanify will never ask for them. Optional identity verification (KYC) grants a Verified badge separate from paid membership badges and does not guarantee a user's character or intentions.",
              },
              {
                title: "3. Partner Connections & Disconnecting",
                body: "Partner connections link two consenting adults. Neither user may pressure, track, stalk, or deceive another person into pairing. Connected partners can access shared Couple Space items, not each other's passwords, private chats, or private settings. Either partner may disconnect independently at any time without deleting either account.",
              },
              {
                title: "4. Messaging, Calls & Prohibited Conduct",
                body: "Do not send threats, harassment, hate speech, non-consensual intimate content, fraud, phishing, spam, malware, or illegal material, and never exploit vulnerabilities or bypass security, age, or payment controls. Voice and video calls are not recorded by Jaanify and cannot be used for emergency calls.",
              },
              {
                title: "5. Content Ownership & Licence",
                body: "You keep ownership of content you submit. You grant Jaanify a limited, worldwide, royalty-free licence solely to host, transmit, back up, and display your content to operate the Service—never for advertising or training general-purpose AI models. This licence ends when your content is deleted, subject to short-term backup retention.",
              },
              {
                title: "6. Memberships, Billing, Auto-Renewal & Refunds",
                body: "Paid plans unlock Partner/Couple Space features and viewing another member's partner status. Subscriptions are processed securely via Google Play Billing or the Apple App Store under store rules, renew automatically unless cancelled at least 24 hours before renewal, and refunds follow store policy and applicable consumer law. The exact current price, billing period, and renewal terms shown in-app before purchase govern your subscription.",
              },
              {
                title: "7. Moderation, Account Deletion & Governing Law",
                body: `We may warn, remove content, or suspend/terminate accounts that breach these Terms or create safety or legal risks; you may appeal by emailing ${SUPPORT_EMAIL}. Delete your account anytime under Profile → Settings → Account → Delete Account, on our Account Deletion page, or by emailing ${SUPPORT_EMAIL}. Remember to cancel active store subscriptions separately. These Terms are governed by the laws of Pakistan, with courts of Punjab, Pakistan having jurisdiction subject to mandatory consumer laws in your region. Total liability where not excluded is capped at the greater of amounts paid in the preceding 12 months or US$50.`,
              },
            ].map((section) => (
              <section key={section.title} className="jaanify-card rounded-[20px] p-4 space-y-1.5">
                <h3 className="text-[14px] font-extrabold text-[#101828]">{section.title}</h3>
                <p className="text-xs text-[#4B5563] leading-relaxed">{section.body}</p>
              </section>
            ))}
          </div>

          <section className="jaanify-card rounded-[20px] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h3 className="text-xs font-extrabold text-[#101828]">Full Official Terms PDF (9 pages)</h3>
              <p className="text-[11px] text-[#6A7282]">
                Version 1.0 · Effective 13 December 2026 · Includes all 27 legal sections.
              </p>
            </div>
            <a
              href={TERMS_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-4 rounded-full jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Full Terms PDF</span>
            </a>
          </section>

          <LegalFooterNav current="terms_of_service" onNavigateRoute={onNavigateRoute} />
        </div>
      </main>
    );
  }

  if (route === "delete_account") {
    return (
      <main
        data-testid="public-delete-account-view"
        className="min-h-[100dvh] jaanify-canvas text-[#101828]"
      >
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 pt-4 pb-10 space-y-4">
          <header className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onNavigateApp}
              aria-label="Back to Jaanify"
              className="h-10 w-10 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[20px] font-black tracking-tight text-[#101828]">
                Delete Your Jaanify Account
              </h1>
              <p className="text-[11.5px] text-[#6A7282]">
                Jaanify (com.jaanify.app) · Google Play Data Safety Deletion Guide
              </p>
            </div>
          </header>

          <section className="jaanify-card rounded-[24px] p-5 space-y-3">
            <div className="flex items-center gap-2 text-[#9F1239]">
              <Trash2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="text-sm font-extrabold">Option 1: Delete Inside Jaanify</h2>
            </div>
            <ol className="space-y-2 text-xs text-[#4B5563] leading-relaxed list-decimal list-inside">
              <li>Sign in to your Jaanify account using your phone number, Google, or email.</li>
              <li>
                Open{" "}
                <strong className="text-[#101828]">
                  Profile → Settings → Account → Delete Account
                </strong>
                .
              </li>
              <li>Re-authenticate if prompted and confirm permanent deletion.</li>
            </ol>
            <div className="pt-1">
              <button
                type="button"
                onClick={onNavigateApp}
                className="min-h-[42px] px-5 rounded-full jaanify-pink-btn text-white text-xs font-bold cursor-pointer"
              >
                Open Jaanify to Delete Account
              </button>
            </div>
          </section>

          <section className="jaanify-card rounded-[24px] p-5 space-y-2.5">
            <h2 className="text-sm font-extrabold text-[#101828]">
              Data Deleted &amp; Retention Schedule
            </h2>
            <ul className="space-y-1.5 text-xs text-[#4B5563] leading-relaxed">
              <li className="flex gap-2">
                <span className="text-[#E30076] font-black">•</span>
                <span>
                  <strong className="text-[#101828]">Deleted within 30 days:</strong> Account
                  profile, authentication records, memories, uploaded media, connection records, and
                  other personal information linked to your account.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#E30076] font-black">•</span>
                <span>
                  <strong className="text-[#101828]">Active store subscriptions:</strong> Deleting
                  your account or uninstalling the app does not cancel a Google Play or Apple App
                  Store subscription. Please cancel directly in your store subscription settings.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#E30076] font-black">•</span>
                <span>
                  <strong className="text-[#101828]">Limited legal retention:</strong> Encrypted
                  backups rotate out within 90 days; raw KYC verification images are purged within
                  90 days after decision; purchase/tax records may be kept up to 7 years; safety
                  and moderation logs up to 3 years as required by law.
                </span>
              </li>
            </ul>
          </section>

          <section className="jaanify-card rounded-[24px] p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-[#C4005C]">
              <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
              <h2 className="text-sm font-extrabold">
                Option 2: Request Deletion by Email
              </h2>
            </div>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              Cannot access your account? Write from your registered email (or include your phone
              number and full name) to{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=Account%20Deletion%20Request%20-%20Jaanify`}
                className="font-bold text-[#E30076] underline"
              >
                {SUPPORT_EMAIL}
              </a>{" "}
              (alternate:{" "}
              <a
                href={`mailto:${ALT_EMAIL}?subject=Account%20Deletion%20Request%20-%20Jaanify`}
                className="font-bold text-[#E30076] underline"
              >
                {ALT_EMAIL}
              </a>
              ). We acknowledge privacy requests within 7 days and complete deletion within 30 days.
            </p>
          </section>

          <LegalFooterNav current="delete_account" onNavigateRoute={onNavigateRoute} />
        </div>
      </main>
    );
  }

  return (
    <main
      data-testid="public-privacy-policy-view"
      className="min-h-[100dvh] jaanify-canvas text-[#101828]"
    >
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 pt-4 pb-10 space-y-4">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <button
              type="button"
              onClick={onNavigateApp}
              aria-label="Back to Jaanify"
              className="h-10 w-10 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[20px] font-black tracking-tight text-[#101828]">
                Jaanify Privacy Policy
              </h1>
              <p className="text-[11.5px] text-[#6A7282]">
                Version 1.0 · Effective 13 December 2026 · com.jaanify.app
              </p>
            </div>
          </div>
          <a
            href={PRIVACY_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 min-h-[38px] px-3.5 rounded-full bg-white border border-pink-200 text-[#C4005C] hover:bg-[#FFF0F7] text-[11.5px] font-bold inline-flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PDF</span>
          </a>
        </header>

        <section className="rounded-[22px] bg-gradient-to-br from-[#FFF0F7] to-white border border-pink-100 p-4 space-y-2">
          <div className="flex items-center gap-2 text-[#C4005C]">
            <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h2 className="text-sm font-extrabold">Privacy at a Glance</h2>
          </div>
          <ul className="space-y-1 text-xs text-[#4A3B45] leading-relaxed list-disc list-inside">
            <li>
              <strong>18+ only:</strong> Jaanify is for adults 18 and older and does not collect data
              from children.
            </li>
            <li>
              <strong>No data sales or ads:</strong> We never sell personal information or show
              third-party ads based on your messages or memories.
            </li>
            <li>
              <strong>Encrypted in transit:</strong> All traffic runs over HTTPS/TLS via Google
              Firebase and encrypted real-time call channels (Agora / WebRTC).
            </li>
            <li>
              <strong>Mutual partner consent:</strong> Nobody can become your partner without
              acceptance, and either person can disconnect anytime.
            </li>
            <li>
              <strong>Full control:</strong> Edit, export, disconnect, or delete your account
              anytime in the app or via{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="font-bold text-[#E30076] underline">
                {SUPPORT_EMAIL}
              </a>
              .
            </li>
          </ul>
        </section>

        <section className="jaanify-card rounded-[20px] p-4 space-y-2">
          <h3 className="text-[13px] font-extrabold text-[#101828]">Data Controller Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#4B5563]">
            <p>
              <strong className="text-[#101828]">Operator:</strong> Mudassir Iqbal, sole proprietor,
              trading as Jaanify
            </p>
            <p>
              <strong className="text-[#101828]">Location:</strong> Wah Cantt, Punjab, Pakistan
            </p>
            <p>
              <strong className="text-[#101828]">Privacy Email:</strong>{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="text-[#E30076] font-semibold underline">
                {SUPPORT_EMAIL}
              </a>
            </p>
            <p>
              <strong className="text-[#101828]">Alternate:</strong>{" "}
              <a href={`mailto:${ALT_EMAIL}`} className="text-[#E30076] font-semibold underline">
                {ALT_EMAIL}
              </a>
            </p>
          </div>
        </section>

        <section className="jaanify-card rounded-[20px] p-4 space-y-2.5 overflow-x-auto">
          <h3 className="text-[14px] font-extrabold text-[#101828]">
            Google Play Data Safety Summary
          </h3>
          <table className="w-full min-w-[440px] text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FFF0F7] text-[#C4005C]">
                <th className="py-2 px-2.5 font-extrabold rounded-tl-lg">Data Type</th>
                <th className="py-2 px-2.5 font-extrabold">Collected</th>
                <th className="py-2 px-2.5 font-extrabold">Shared With</th>
                <th className="py-2 px-2.5 font-extrabold rounded-tr-lg">Optional?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pink-50 text-[#4B5563]">
              <tr>
                <td className="py-2 px-2.5 font-semibold text-[#101828]">Name, email, phone</td>
                <td className="py-2 px-2.5">Yes</td>
                <td className="py-2 px-2.5">Auth &amp; messaging providers</td>
                <td className="py-2 px-2.5">Required</td>
              </tr>
              <tr>
                <td className="py-2 px-2.5 font-semibold text-[#101828]">Profile photo &amp; bio</td>
                <td className="py-2 px-2.5">Yes</td>
                <td className="py-2 px-2.5">Other users as chosen</td>
                <td className="py-2 px-2.5">Optional</td>
              </tr>
              <tr>
                <td className="py-2 px-2.5 font-semibold text-[#101828]">Messages, voice &amp; files</td>
                <td className="py-2 px-2.5">Yes</td>
                <td className="py-2 px-2.5">Recipients &amp; hosting (encrypted)</td>
                <td className="py-2 px-2.5">For chat</td>
              </tr>
              <tr>
                <td className="py-2 px-2.5 font-semibold text-[#101828]">Couple Space memories</td>
                <td className="py-2 px-2.5">Yes</td>
                <td className="py-2 px-2.5">Partner only</td>
                <td className="py-2 px-2.5">Optional</td>
              </tr>
              <tr>
                <td className="py-2 px-2.5 font-semibold text-[#101828]">ID document / selfie (KYC)</td>
                <td className="py-2 px-2.5">If opted in</td>
                <td className="py-2 px-2.5">Admin / KYC review only</td>
                <td className="py-2 px-2.5">Optional</td>
              </tr>
              <tr>
                <td className="py-2 px-2.5 font-semibold text-[#101828]">Subscription status</td>
                <td className="py-2 px-2.5">Yes</td>
                <td className="py-2 px-2.5">Google Play / Apple</td>
                <td className="py-2 px-2.5">Paid plans</td>
              </tr>
              <tr>
                <td className="py-2 px-2.5 font-semibold text-[#101828]">Contacts (when synced)</td>
                <td className="py-2 px-2.5">If opted in</td>
                <td className="py-2 px-2.5">Not shared</td>
                <td className="py-2 px-2.5">Optional</td>
              </tr>
              <tr>
                <td className="py-2 px-2.5 font-semibold text-[#101828]">Precise GPS / Ad ID</td>
                <td className="py-2 px-2.5">No</td>
                <td className="py-2 px-2.5">Not applicable</td>
                <td className="py-2 px-2.5">Not collected</td>
              </tr>
            </tbody>
          </table>
        </section>

        <div className="space-y-3">
          <section className="jaanify-card rounded-[20px] p-4 space-y-1.5">
            <h3 className="text-[14px] font-extrabold text-[#101828]">
              1. Permissions We Request
            </h3>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              Camera (photos, video calls, KYC), Microphone (voice notes &amp; calls), Photos/Files
              (attachments &amp; avatars), Notifications (messages, calls, reminders), and Contacts
              (only when you tap to sync saved mobile numbers). We do not read your SMS inbox, call
              log, or precise GPS location.
            </p>
          </section>

          <section className="jaanify-card rounded-[20px] p-4 space-y-1.5">
            <h3 className="text-[14px] font-extrabold text-[#101828]">
              2. Retention &amp; Biometric / KYC Handling
            </h3>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              Account data, memories, and media are deleted within 30 days of account deletion
              (encrypted backups rotate out within 90 days). Raw KYC ID images and selfies are
              deleted or irreversibly de-identified no later than 90 days after verification
              decision, and we never use face data to identify you in other users&apos; photos.
              Billing records may be kept up to 7 years for tax and accounting compliance; security
              logs up to 12 months; moderation records up to 3 years.
            </p>
          </section>

          <section className="jaanify-card rounded-[20px] p-4 space-y-1.5">
            <h3 className="text-[14px] font-extrabold text-[#101828]">
              3. Service Providers, International Transfers &amp; Regional Rights
            </h3>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              We operate from Pakistan and rely on trusted infrastructure providers including Google
              Firebase / Google Cloud, Google Play &amp; Apple App Store billing, and Agora RTC for
              voice/video calling. We honour applicable privacy rights under Pakistan&apos;s legal
              framework (including PECA 2016), India&apos;s DPDP Act, Indonesia&apos;s PDP Law,
              GDPR/UK GDPR, and US state privacy laws. Privacy requests are acknowledged within 7
              days and completed within 30 days (72 hours for urgent safety or account compromise
              reports).
            </p>
          </section>

          <section className="jaanify-card rounded-[20px] p-4 space-y-1.5">
            <h3 className="text-[14px] font-extrabold text-[#101828]">
              4. Account Deletion &amp; Contact
            </h3>
            <p className="text-xs text-[#4B5563] leading-relaxed">
              Delete your account anytime under Profile → Settings → Account → Delete Account, or
              open our{" "}
              <button
                type="button"
                onClick={() => onNavigateRoute("delete_account")}
                className="font-bold text-[#E30076] underline cursor-pointer"
              >
                Account Deletion Guide
              </button>
              . Questions or privacy requests? Email{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="font-bold text-[#E30076] underline">
                {SUPPORT_EMAIL}
              </a>{" "}
              or{" "}
              <a href={`mailto:${ALT_EMAIL}`} className="font-bold text-[#E30076] underline">
                {ALT_EMAIL}
              </a>
              .
            </p>
          </section>
        </div>

        <section className="jaanify-card rounded-[20px] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-xs font-extrabold text-[#101828]">Full Official Privacy Policy PDF (12 pages)</h3>
            <p className="text-[11px] text-[#6A7282]">
              Version 1.0 · Effective 13 December 2026 · Includes all 23 sections.
            </p>
          </div>
          <a
            href={PRIVACY_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[40px] px-4 rounded-full jaanify-pink-btn text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Full Privacy PDF</span>
          </a>
        </section>

        <LegalFooterNav current="privacy_policy" onNavigateRoute={onNavigateRoute} />
      </div>
    </main>
  );
}
