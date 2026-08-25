import { AlertTriangle, ShieldAlert, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SafetyCheckResult } from "@/lib/safety";

const STYLES = {
  ok: {
    wrap: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    Icon: CheckCircle2,
    label: "Normal",
  },
  caution: {
    wrap: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    Icon: AlertTriangle,
    label: "Caution",
  },
  critical: {
    wrap: "border-critical/50 bg-critical/10 text-critical",
    Icon: ShieldAlert,
    label: "Warning",
  },
} as const;

/**
 * Never rely on color alone (per the app's safety-UX rule): every tier
 * pairs an icon, a text label, and an explanatory sentence.
 */
export function SafetyBanner({ result, className }: { result: SafetyCheckResult; className?: string }) {
  const { wrap, Icon, label } = STYLES[result.severity];
  return (
    <div className={cn("flex items-start gap-2 rounded-md border px-3 py-2.5", wrap, className)} role={result.severity === "critical" ? "alert" : undefined}>
      <Icon className="h-4 w-4 shrink-0 mt-0.5" />
      <div className="space-y-0.5">
        <p className="text-xs font-semibold uppercase tracking-wide">{label}</p>
        <p className="text-sm">{result.message}</p>
      </div>
    </div>
  );
}
