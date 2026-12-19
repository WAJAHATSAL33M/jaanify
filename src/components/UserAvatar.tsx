import { useEffect, useState } from "react";
import { isAcceptedImageSource } from "../couple/model";

interface UserAvatarProps {
  name: string;
  photoUrl?: string;
  size?: "sm" | "md" | "lg" | "xl";
  ring?: boolean;
  tone?: "pink" | "rose";
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "J";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function isRenderableAvatarUrl(raw: string | undefined): string | null {
  const trimmed = raw?.trim() || "";
  if (!trimmed) return null;
  if (isAcceptedImageSource(trimmed)) return trimmed;
  if (/^http:\/\/[^\s]+$/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  return null;
}

const SIZE_MAP = {
  sm: "h-10 w-10 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-16 w-16 text-lg",
  xl: "h-24 w-24 text-2xl",
};

export function UserAvatar({
  name,
  photoUrl,
  size = "md",
  ring = true,
  tone = "pink",
  className = "",
}: UserAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [photoUrl]);

  const safeSrc = isRenderableAvatarUrl(photoUrl);
  const validPhoto = Boolean(safeSrc && !imgFailed);

  const ringClass = ring ? "ring-[3px] ring-white shadow-sm" : "";
  const bgClass =
    tone === "rose"
      ? "bg-gradient-to-br from-[#F9A8D4] to-[#E00078] text-white"
      : "bg-gradient-to-br from-[#FCE7F3] to-[#FBCFE8] text-[#B80060]";

  if (validPhoto && safeSrc) {
    return (
      <img
        src={safeSrc}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${SIZE_MAP[size]} rounded-full object-cover shrink-0 ${ringClass} ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${SIZE_MAP[size]} rounded-full font-extrabold inline-flex items-center justify-center shrink-0 select-none ${bgClass} ${ringClass} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
