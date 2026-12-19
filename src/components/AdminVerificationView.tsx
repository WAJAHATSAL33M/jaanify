import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  Phone,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import type { VerificationRecord, VerificationStatus } from "../couple/model";

interface AdminVerificationViewProps {
  records: VerificationRecord[];
  error?: string;
  reviewerEmail: string;
  onReview: (
    targetUid: string,
    decision: "verified" | "rejected",
    reviewNote: string
  ) => Promise<void>;
  onBack: () => void;
}

type FilterTab = "pending" | "verified" | "rejected" | "all";

function formatTimestamp(ms: number | null | undefined): string {
  if (!ms) return "Just now";
  return new Date(ms).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusLabel({ status }: { status: VerificationStatus }) {
  if (status === "verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        Verified
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFE4E6] px-2.5 py-0.5 text-[11px] font-bold text-[#9F1239]">
        <XCircle className="h-3 w-3" aria-hidden="true" />
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-bold text-[#92400E]">
      <Clock className="h-3 w-3" aria-hidden="true" />
      Pending
    </span>
  );
}

export function AdminVerificationView({
  records,
  error = "",
  reviewerEmail,
  onReview,
  onBack,
}: AdminVerificationViewProps) {
  const [filter, setFilter] = useState<FilterTab>("pending");
  const [notesByUid, setNotesByUid] = useState<Record<string, string>>({});
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [actionErrorByUid, setActionErrorByUid] = useState<Record<string, string>>({});
  const [actionNotice, setActionNotice] = useState("");
  const [previewImage, setPreviewImage] = useState<{ src: string; title: string } | null>(null);

  const counts = useMemo(() => {
    let pending = 0;
    let verified = 0;
    let rejected = 0;
    for (const r of records) {
      if (r.status === "pending") pending += 1;
      else if (r.status === "verified") verified += 1;
      else if (r.status === "rejected") rejected += 1;
    }
    return { pending, verified, rejected, all: records.length };
  }, [records]);

  const filteredRecords = useMemo(() => {
    if (filter === "all") return records;
    return records.filter((r) => r.status === filter);
  }, [filter, records]);

  async function handleDecision(record: VerificationRecord, decision: "verified" | "rejected") {
    const uid = record.uid || "";
    if (!uid) return;
    const note = (notesByUid[uid] ?? record.reviewNote ?? "").trim();

    if (decision === "rejected" && note.length < 3) {
      setActionErrorByUid((prev) => ({
        ...prev,
        [uid]: "Enter a brief reason (at least 3 characters) before rejecting.",
      }));
      return;
    }

    setBusyUid(uid);
    setActionNotice("");
    setActionErrorByUid((prev) => ({ ...prev, [uid]: "" }));
    try {
      await onReview(uid, decision, note);
      setActionNotice(
        decision === "verified"
          ? `Approved KYC verification for ${record.applicantName || uid}.`
          : `Rejected KYC verification for ${record.applicantName || uid}.`
      );
    } catch (cause) {
      setActionErrorByUid((prev) => ({
        ...prev,
        [uid]: cause instanceof Error ? cause.message : "Could not save review decision.",
      }));
    } finally {
      setBusyUid(null);
    }
  }

  const tabs: Array<{ id: FilterTab; label: string; count: number }> = [
    { id: "pending", label: "Pending", count: counts.pending },
    { id: "verified", label: "Verified", count: counts.verified },
    { id: "rejected", label: "Rejected", count: counts.rejected },
    { id: "all", label: "All", count: counts.all },
  ];

  return (
    <div className="min-h-[100dvh] jaanify-canvas px-4 sm:px-6 pt-3.5 pb-8">
      <div className="mx-auto w-full max-w-2xl space-y-4">
        <header className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to settings"
            className="h-11 w-11 rounded-full bg-white shadow-[0_3px_12px_rgba(16,24,40,0.06)] text-[#E30076] hover:bg-[#FFF0F7] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-5 w-5 text-[#E30076] shrink-0" aria-hidden="true" />
              <h1 className="text-[20px] sm:text-[22px] font-black tracking-tight text-[#101828] truncate">
                Admin KYC Console
              </h1>
            </div>
            <p className="text-xs text-[#6A7282] break-all">
              Reviewer: {reviewerEmail} · {counts.pending} awaiting decision
            </p>
          </div>
        </header>

        {/* Queue Summary Bar */}
        <section className="jaanify-card rounded-[22px] p-3 grid grid-cols-3 divide-x divide-pink-100 text-center">
          <div>
            <p className="text-lg font-black text-[#101828] tabular-nums">{counts.pending}</p>
            <p className="text-[11px] font-bold text-[#92400E]">Pending</p>
          </div>
          <div>
            <p className="text-lg font-black text-[#101828] tabular-nums">{counts.verified}</p>
            <p className="text-[11px] font-bold text-[#15803D]">Verified</p>
          </div>
          <div>
            <p className="text-lg font-black text-[#101828] tabular-nums">{counts.rejected}</p>
            <p className="text-[11px] font-bold text-[#9F1239]">Rejected</p>
          </div>
        </section>

        {/* Filter Tabs */}
        <div className="grid grid-cols-4 gap-1.5">
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[40px] px-2 rounded-full text-[11px] sm:text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "jaanify-pink-btn text-white"
                    : "bg-white border border-pink-100 text-[#4B5563] hover:text-[#101828]"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-[#FECDD3] bg-[#FFF1F5] px-4 py-3 text-xs font-semibold text-[#9F1239] leading-relaxed"
          >
            {error}
          </div>
        )}

        {actionNotice && (
          <div
            role="status"
            className="rounded-2xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-xs font-semibold text-[#15803D]"
          >
            {actionNotice}
          </div>
        )}

        {/* Verification Submissions List */}
        {filteredRecords.length === 0 ? (
          <section className="jaanify-card rounded-[24px] p-8 text-center space-y-2">
            <ShieldCheck className="h-8 w-8 text-[#E30076] mx-auto" aria-hidden="true" />
            <p className="text-sm font-extrabold text-[#101828]">
              No {filter === "all" ? "" : `${filter} `}KYC submissions
            </p>
            <p className="text-xs text-[#6A7282]">
              New user identity documents and selfies appear here automatically for review.
            </p>
          </section>
        ) : (
          <div className="space-y-4">
            {filteredRecords.map((record) => {
              const uid = record.uid || "unknown";
              const isBusy = busyUid === uid;
              const noteValue = notesByUid[uid] ?? record.reviewNote ?? "";
              const rowError = actionErrorByUid[uid];

              return (
                <article
                  key={uid}
                  data-testid={`admin-kyc-card-${uid}`}
                  className="jaanify-card rounded-[24px] p-4 sm:p-5 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-[15px] font-extrabold text-[#101828] truncate">
                          {record.applicantName || "Jaanify Member"}
                        </h2>
                        <StatusLabel status={record.status} />
                      </div>
                      <p className="text-[11px] font-medium text-[#6A7282] mt-0.5 tabular-nums truncate">
                        UID: {uid} · Submitted {formatTimestamp(record.submittedAtMs)}
                      </p>
                    </div>
                  </div>

                  {/* Contact & Verification Snapshot (clean inline metadata) */}
                  <div className="rounded-2xl bg-[#FFF8FB] border border-pink-100/80 px-3.5 py-2.5 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2 text-[#374151] flex-wrap">
                      <Mail className="h-3.5 w-3.5 text-[#E30076] shrink-0" aria-hidden="true" />
                      <span className="font-semibold truncate">
                        {record.applicantEmail || "No email linked"}
                      </span>
                      <span className="text-[#6A7282]">
                        · {record.emailVerified ? "Email Verified" : "Email Unverified"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#374151] flex-wrap">
                      <Phone className="h-3.5 w-3.5 text-[#E30076] shrink-0" aria-hidden="true" />
                      <span className="font-semibold tabular-nums">
                        {record.applicantPhone || "No phone linked"}
                      </span>
                      <span className="text-[#6A7282]">
                        · {record.phoneVerified ? "Phone Verified" : "Phone Unverified"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[#374151]">
                      <FileText className="h-3.5 w-3.5 text-[#E30076] shrink-0" aria-hidden="true" />
                      <span className="font-semibold">{record.idDocType || "CNIC / National ID"}</span>
                    </div>
                  </div>

                  {/* Document & Selfie Inspection Thumbnails */}
                  {(record.idDocPreview || record.selfiePreview) && (
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          record.idDocPreview &&
                          setPreviewImage({
                            src: record.idDocPreview,
                            title: `${record.applicantName || uid} — ${record.idDocType}`,
                          })
                        }
                        className="rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2 text-left hover:border-[#E30076] transition-colors cursor-pointer"
                      >
                        {record.idDocPreview ? (
                          <img
                            src={record.idDocPreview}
                            alt={`${record.applicantName || uid} ID document`}
                            className="h-28 w-full rounded-xl object-cover bg-white"
                          />
                        ) : (
                          <div className="h-28 w-full rounded-xl bg-gray-100 flex items-center justify-center text-xs text-[#6A7282]">
                            No ID image
                          </div>
                        )}
                        <p className="mt-1.5 text-[11px] font-bold text-[#374151]">
                          ID Document · Tap to inspect
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          record.selfiePreview &&
                          setPreviewImage({
                            src: record.selfiePreview,
                            title: `${record.applicantName || uid} — Live Selfie`,
                          })
                        }
                        className="rounded-2xl bg-[#FFF8FB] border border-pink-100 p-2 text-left hover:border-[#E30076] transition-colors cursor-pointer"
                      >
                        {record.selfiePreview ? (
                          <img
                            src={record.selfiePreview}
                            alt={`${record.applicantName || uid} selfie`}
                            className="h-28 w-full rounded-xl object-cover bg-white"
                          />
                        ) : (
                          <div className="h-28 w-full rounded-xl bg-gray-100 flex items-center justify-center text-xs text-[#6A7282]">
                            No selfie image
                          </div>
                        )}
                        <p className="mt-1.5 text-[11px] font-bold text-[#374151]">
                          Live Selfie · Tap to inspect
                        </p>
                      </button>
                    </div>
                  )}

                  {/* Admin Review Note & Approve/Reject Controls */}
                  <div className="space-y-2.5 pt-1">
                    <div>
                      <label
                        htmlFor={`note-${uid}`}
                        className="block text-xs font-bold text-[#374151] mb-1"
                      >
                        Admin Review Note (required if rejecting)
                      </label>
                      <input
                        id={`note-${uid}`}
                        type="text"
                        maxLength={400}
                        value={noteValue}
                        onChange={(e) =>
                          setNotesByUid((prev) => ({ ...prev, [uid]: e.target.value }))
                        }
                        placeholder="e.g., ID & selfie verified cleanly, or ID photo blurry"
                        className="w-full min-h-[42px] rounded-xl border border-pink-200 bg-[#FFF8FB] px-3.5 text-sm text-[#101828]"
                      />
                    </div>

                    {rowError && (
                      <p role="alert" className="text-xs font-semibold text-[#9F1239]">
                        {rowError}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDecision(record, "verified")}
                        className="flex-1 min-w-[130px] min-h-[44px] rounded-2xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        <Check className="h-4 w-4" aria-hidden="true" />
                        {isBusy ? "Saving…" : "Approve KYC"}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDecision(record, "rejected")}
                        className="flex-1 min-w-[130px] min-h-[44px] rounded-2xl border border-[#FECDD3] bg-[#FFF1F5] hover:bg-[#FFE4E6] text-[#9F1239] text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        Reject
                      </button>
                    </div>

                    {record.reviewedBy && (
                      <p className="text-[11px] text-[#6A7282]">
                        Last reviewed by {record.reviewedBy}
                        {record.reviewedAtMs ? ` · ${formatTimestamp(record.reviewedAtMs)}` : ""}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Fullscreen Document / Selfie Inspection Lightbox */}
      {previewImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewImage.title}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="w-full max-w-lg rounded-[24px] bg-white p-4 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-extrabold text-[#101828] truncate">
                {previewImage.title}
              </p>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                aria-label="Close image preview"
                className="h-9 w-9 rounded-full bg-gray-100 hover:bg-gray-200 text-[#101828] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <img
              src={previewImage.src}
              alt={previewImage.title}
              className="max-h-[70dvh] w-full rounded-2xl object-contain bg-[#FFF8FB]"
            />
          </div>
        </div>
      )}
    </div>
  );
}
