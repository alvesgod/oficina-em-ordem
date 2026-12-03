import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  /** Pass null while there is no data yet: renders an em dash instead of a made-up zero. */
  value: string | null;
  hint?: string;
  icon?: LucideIcon;
  className?: string;
  /** Wrap the card in a link (e.g. a pre-filtered list). The card gets hover/focus styles and a chevron. */
  wrap?: (card: ReactNode) => ReactNode;
};

export function StatCard({ label, value, hint, icon: Icon, className, wrap }: StatCardProps) {
  const card = (
    <div
      className={cn(
        "h-full rounded-lg border bg-card p-5 shadow-card",
        wrap && "transition-colors group-hover:border-primary group-focus-visible:ring-2 group-focus-visible:ring-ring",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {Icon && (
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary-soft text-primary">
            <Icon className="size-[18px]" aria-hidden />
          </span>
        )}
      </div>
      <p className="tabular mt-2 font-display text-3xl font-bold text-foreground">
        {value ?? <span className="text-muted-foreground">—</span>}
      </p>
      {hint && (
        <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
          {hint}
          {wrap && <ChevronRight className="size-4 text-primary" aria-hidden />}
        </p>
      )}
    </div>
  );
  return wrap ? wrap(card) : card;
}
