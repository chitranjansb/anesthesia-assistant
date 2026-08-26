"use client";

import * as React from "react";
import { ClipboardList, Trash2, CheckCircle2, AlertTriangle, ShieldAlert } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getAuditTrail, clearAuditTrail } from "@/lib/db";
import type { AuditEntry } from "@/lib/types";
import { cn } from "@/lib/utils";

const SEVERITY_ICON = {
  ok: { Icon: CheckCircle2, className: "text-emerald-600 dark:text-emerald-400" },
  caution: { Icon: AlertTriangle, className: "text-amber-600 dark:text-amber-400" },
  critical: { Icon: ShieldAlert, className: "text-critical" },
} as const;

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/**
 * Local, append-only record of dose checks performed this session/device.
 * For case reproducibility and clinician self-review only — never
 * surveillance, never uploaded. See master prompt §26 (Audit Trail).
 */
export function AuditTrailPanel({ limit = 20 }: { limit?: number }) {
  const [entries, setEntries] = React.useState<AuditEntry[]>([]);
  const [loaded, setLoaded] = React.useState(false);

  const refresh = React.useCallback(() => {
    getAuditTrail(limit).then((rows) => {
      setEntries(rows);
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, [limit]);

  React.useEffect(() => { refresh(); }, [refresh]);

  async function handleClear() {
    await clearAuditTrail();
    setEntries([]);
  }

  if (!loaded || entries.length === 0) return null;

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <ClipboardList className="h-4 w-4 text-primary" /> Dose check log
        </CardTitle>
        <Button variant="ghost" size="sm" onClick={handleClear} className="gap-1">
          <Trash2 className="h-3.5 w-3.5" /> Clear
        </Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {entries.map((e) => {
          const { Icon, className } = SEVERITY_ICON[e.severity];
          return (
            <div key={e.id} className="flex items-start gap-2 rounded-md bg-secondary/40 px-3 py-2">
              <Icon className={cn("h-4 w-4 shrink-0 mt-0.5", className)} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  {formatTime(e.timestamp)} — {e.drugName} {e.plannedMg} mg {e.route}
                  {e.scenario ? ` (${e.scenario})` : ""}
                </p>
                <p className="text-xs text-muted-foreground">{e.message}</p>
              </div>
            </div>
          );
        })}
        <p className="text-[11px] text-muted-foreground">
          Local to this device only, for case reproducibility — never uploaded or shared automatically.
        </p>
      </CardContent>
    </Card>
  );
}
