import { Bell, Heart, MessageCircle, PhoneIncoming, ShieldAlert, X } from "lucide-react";
import type { JaanifyAlertItem } from "../notifications/notificationEngine";

interface NotificationBannerHostProps {
  alerts: JaanifyAlertItem[];
  onOpenAlert: (alert: JaanifyAlertItem) => void;
  onDismissAlert: (id: string) => void;
}

function getAlertIcon(kind: JaanifyAlertItem["kind"]) {
  switch (kind) {
    case "incoming_call":
      return <PhoneIncoming className="h-4 w-4 text-white" aria-hidden="true" />;
    case "partner_message":
    case "partner_invite":
      return <Heart className="h-4 w-4 text-white" aria-hidden="true" />;
    case "separation_request":
      return <ShieldAlert className="h-4 w-4 text-white" aria-hidden="true" />;
    case "reminder":
      return <Bell className="h-4 w-4 text-white" aria-hidden="true" />;
    default:
      return <MessageCircle className="h-4 w-4 text-white" aria-hidden="true" />;
  }
}

export function NotificationBannerHost({
  alerts,
  onOpenAlert,
  onDismissAlert,
}: NotificationBannerHostProps) {
  if (alerts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Live notifications"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] w-[min(94vw,26rem)] space-y-2 pointer-events-none"
    >
      {alerts.map((alert) => (
        <div
          key={alert.id}
          role="status"
          data-testid={`popup-banner-${alert.kind}`}
          className="pointer-events-auto rounded-2xl bg-white/95 backdrop-blur-xl border border-[#FFD1E3] shadow-[0_14px_34px_rgba(227,0,118,0.18)] p-3 flex items-center gap-3 animate-[fadeIn_180ms_ease-out]"
        >
          <button
            type="button"
            onClick={() => onOpenAlert(alert)}
            className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
          >
            <span className="h-10 w-10 rounded-xl jaanify-pink-btn flex items-center justify-center shrink-0 shadow-sm">
              {getAlertIcon(alert.kind)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-extrabold text-[#101828] truncate">{alert.title}</p>
              <p className="text-[12px] text-[#4B5563] truncate">{alert.body}</p>
            </div>
            <span className="text-[11px] font-extrabold text-[#E30076] shrink-0 px-1.5">
              Open
            </span>
          </button>

          <button
            type="button"
            onClick={() => onDismissAlert(alert.id)}
            aria-label={`Dismiss notification: ${alert.title}`}
            className="h-8 w-8 rounded-full text-[#6A7282] hover:text-[#101828] hover:bg-pink-50 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
