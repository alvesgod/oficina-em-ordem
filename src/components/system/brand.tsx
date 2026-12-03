import { APP_NAME } from "@/config/app";
import { cn } from "@/lib/utils";

type BrandProps = {
  className?: string;
  /** "light" for dark surfaces such as the sidebar. */ tone?: "default" | "light";
  compact?: boolean;
};

export function Brand({ className, tone = "default", compact = false }: BrandProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 512 512" className="size-9 shrink-0" aria-hidden>
        <rect width="512" height="512" rx="112" fill="#123E73" />
        <path
          d="M150 96h158l74 74v226a20 20 0 0 1-20 20H150a20 20 0 0 1-20-20V116a20 20 0 0 1 20-20z"
          fill="#fff"
        />
        <path d="M308 96v54a20 20 0 0 0 20 20h54z" fill="#C9D6E8" />
        <rect x="168" y="196" width="120" height="16" rx="8" fill="#C9D6E8" />
        <rect x="168" y="236" width="176" height="16" rx="8" fill="#C9D6E8" />
        <path
          d="M182 318l44 44 104-104"
          fill="none"
          stroke="#F7931E"
          strokeWidth="40"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!compact && (
        <span
          className={cn(
            "font-display text-lg font-bold tracking-tight",
            tone === "light" ? "text-sidebar-foreground" : "text-foreground",
          )}
        >
          {APP_NAME}
        </span>
      )}
    </span>
  );
}
