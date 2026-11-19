import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  /** Pass null while there is no data yet: renders an em dash instead of a made-up zero. */
  value: string | null;
  hint?: string;
  icon?: LucideIcon;
  className?: string;
};

export function StatCard({ label, value, hint, icon: Icon, className }: StatCardProps) {
  return (
    <div className={cn("rounded-lg border bg-card p-5 shadow-card", className)}>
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
      {hint && <p className="mt-1 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
