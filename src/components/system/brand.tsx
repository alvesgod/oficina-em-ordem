import { Wrench } from "lucide-react";

import { APP_NAME } from "@/config/app";
import { cn } from "@/lib/utils";

type BrandProps = { className?: string; /** "light" for dark surfaces such as the sidebar. */ tone?: "default" | "light"; compact?: boolean };

export function Brand({ className, tone = "default", compact = false }: BrandProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="grid size-9 shrink-0 place-items-center rounded-md bg-brand text-brand-foreground">
        <Wrench className="size-5" aria-hidden strokeWidth={2.25} />
      </span>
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
