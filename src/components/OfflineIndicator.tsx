import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "../hooks/useOnlineStatus";

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#1D1520] px-3.5 py-2 text-xs font-semibold text-white shadow-[0_8px_24px_rgba(29,21,32,0.28)]"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#FF85C0]" aria-hidden="true" />
      <span>Offline Mode — Cached views active</span>
    </div>
  );
}
