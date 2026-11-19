import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";

const tones = {
  info: { icon: Info, className: "border-info/25 bg-info-soft text-info" },
  success: { icon: CheckCircle2, className: "border-success/25 bg-success-soft text-success" },
  warning: { icon: AlertTriangle, className: "border-warning/30 bg-warning-soft text-warning-foreground" },
  danger: { icon: XCircle, className: "border-destructive/25 bg-destructive-soft text-destructive" },
} as const;

type NoticeProps = {
  tone?: keyof typeof tones;
  title: string;
  children?: ReactNode;
  className?: string;
};

/** Inline, persistent message inside a page or form (use toasts for transient feedback). */
export function Notice({ tone = "info", title, children, className }: NoticeProps) {
  const { icon: Icon, className: toneClass } = tones[tone];
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={cn("flex gap-3 rounded-lg border p-4", toneClass, className)}>
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="space-y-1">
        <p className="text-sm font-semibold">{title}</p>
        {children && <div className="text-sm text-foreground/80">{children}</div>}
      </div>
    </div>
  );
}
