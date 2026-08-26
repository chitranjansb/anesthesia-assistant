"use client";

import * as React from "react";
import { ShieldCheck, ClipboardCheck } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SafetyBanner } from "@/components/shared/safety-banner";
import { useActiveCase } from "@/lib/active-case-context";
import { getSafetyEntries, checkDoseAgainstSafety, type DoseRoute } from "@/lib/safety-engine";
import { addAuditEntry } from "@/lib/db";

/**
 * "Check dose for this patient" — opens only for drugs that have entries in
 * the safety registry. The clinician enters the dose they plan to give;
 * the app never suggests or pre-fills a dose here (see safety-engine.ts —
 * this is a check, not a recommendation).
 */
export function DoseCheckDialog({ drugName, className }: { drugName: string; className?: string }) {
  const { activeCase } = useActiveCase();
  const entries = getSafetyEntries(drugName) ?? [];
  const [open, setOpen] = React.useState(false);
  const [route, setRoute] = React.useState<DoseRoute>(entries[0]?.route ?? "IV");
  const [scenario, setScenario] = React.useState<string>(entries[0]?.scenario ?? "");
  const [plannedDose, setPlannedDose] = React.useState("");
  const [weightOverride, setWeightOverride] = React.useState("");
  const [logged, setLogged] = React.useState(false);

  if (entries.length === 0) return null;

  const scenariosForRoute = entries.filter((e) => e.route === route);
  const activeEntry = scenariosForRoute.find((e) => e.scenario === scenario) ?? scenariosForRoute[0];
  const weightKg = parseFloat(weightOverride) || activeCase?.weightKg || 0;
  const plannedMg = parseFloat(plannedDose) || 0;

  const result =
    plannedMg > 0 && weightKg > 0
      ? checkDoseAgainstSafety({ drugName, route, scenario: activeEntry?.scenario, plannedMg, patientWeightKg: weightKg })
      : null;

  async function handleLog() {
    if (!result || !activeEntry) return;
    try {
      await addAuditEntry({
        id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `audit-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        timestamp: Date.now(),
        action: "dose-check",
        drugName,
        route,
        scenario: activeEntry.scenario,
        plannedMg,
        patientWeightKg: weightKg,
        severity: result.severity,
        message: result.message,
      });
      setLogged(true);
    } catch {
      // IndexedDB can fail (private browsing, quota) — logging is best-effort
      // and must never block the clinician from seeing the safety result.
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setPlannedDose("");
          setWeightOverride("");
          setLogged(false);
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <ShieldCheck className="h-4 w-4" /> Check dose
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" /> {drugName} dose check
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground">
            {activeCase ? (
              <>Patient: {activeCase.ageYears || "?"}{activeCase.sex === "male" ? "M" : "F"} · {activeCase.weightKg || "?"} kg · ASA {activeCase.asa}</>
            ) : (
              "No active case set — enter the patient's weight below to check this dose."
            )}
          </p>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Route</Label>
              <select
                value={route}
                onChange={(e) => {
                  const nextRoute = e.target.value as DoseRoute;
                  setRoute(nextRoute);
                  const first = entries.find((en) => en.route === nextRoute);
                  setScenario(first?.scenario ?? "");
                }}
                className="h-9 w-full rounded-md border border-border bg-background px-2 text-sm"
              >
                {Array.from(new Set(entries.map((e) => e.route))).map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <Label className="text-xs">Scenario</Label>
              <select
                value={activeEntry?.scenario ?? ""}
                onChange={(e) => setScenario(e.target.value)}
                className="h-9 w-full rounded-md border border-border bg-background px-2 text-sm"
              >
                {scenariosForRoute.map((e) => (
                  <option key={e.scenario} value={e.scenario}>{e.scenario}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Patient weight (kg)</Label>
              <Input
                type="number"
                value={weightOverride}
                onChange={(e) => setWeightOverride(e.target.value)}
                placeholder={activeCase?.weightKg ? String(activeCase.weightKg) : "70"}
              />
            </div>
            <div>
              <Label className="text-xs">Planned dose (mg)</Label>
              <Input type="number" value={plannedDose} onChange={(e) => setPlannedDose(e.target.value)} placeholder="0" />
            </div>
          </div>

          {activeEntry && (
            <p className="text-xs text-muted-foreground">
              Configured range: {activeEntry.minMgKg}–{activeEntry.maxMgKg} mg/kg{activeEntry.notes ? ` · ${activeEntry.notes}` : ""}
            </p>
          )}

          {result && <SafetyBanner result={result} />}

          {result && (
            <Button size="sm" variant={logged ? "secondary" : "default"} className="w-full" onClick={handleLog} disabled={logged}>
              <ClipboardCheck className="h-4 w-4" /> {logged ? "Logged to case" : "Confirm & log to case"}
            </Button>
          )}

          <p className="text-[11px] text-muted-foreground">
            This checks your entered dose against a configured mg/kg range — it never calculates or suggests a dose for you. Verify against institutional protocol before administration.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
