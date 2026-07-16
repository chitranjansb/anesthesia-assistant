"use client";

import * as React from "react";
import { Star, ChevronDown } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { SourceCitation } from "@/components/shared/source-citation";
import { toggleFavorite, isFavorite } from "@/lib/db";
import type { Drug } from "@/lib/types";
import { cn } from "@/lib/utils";

const DOSE_ROWS: Array<{ key: keyof Drug["doses"]; label: string }> = [
  { key: "adult", label: "Adult" },
  { key: "pediatric", label: "Pediatric" },
  { key: "geriatric", label: "Geriatric" },
  { key: "obese", label: "Obese" },
  { key: "renalAdjustment", label: "Renal adjustment" },
  { key: "hepaticAdjustment", label: "Hepatic adjustment" },
  { key: "infusion", label: "Infusion" },
  { key: "emergency", label: "Emergency" },
  { key: "maximum", label: "Maximum" },
];

export function DrugCard({ drug, defaultOpen = false }: { drug: Drug; defaultOpen?: boolean }) {
  const [open, setOpen] = React.useState(defaultOpen);
  const [fav, setFav] = React.useState(false);

  React.useEffect(() => {
    isFavorite(`drug:${drug.id}`).then(setFav).catch(() => {});
  }, [drug.id]);

  async function handleFav(e: React.MouseEvent) {
    e.stopPropagation();
    const nowFav = await toggleFavorite({ id: `drug:${drug.id}`, kind: "drug", refId: drug.id, createdAt: Date.now() });
    setFav(nowFav);
  }

  return (
    <Card id={drug.id} className="scroll-mt-20">
      <CardHeader
        className="cursor-pointer flex-row items-start justify-between gap-3 space-y-0"
        onClick={() => setOpen((o) => !o)}
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>{drug.genericName}</CardTitle>
            <VerificationBadge status={drug.verificationStatus} />
          </div>
          <CardDescription>{drug.drugClass}</CardDescription>
          <div className="flex flex-wrap gap-1.5">
            {drug.tags.map((t) => (
              <Badge key={t} variant="outline">{t}</Badge>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <Button variant="ghost" size="icon" onClick={handleFav} aria-label="Toggle favorite">
            <Star className={cn("h-4 w-4", fav && "fill-primary text-primary")} />
          </Button>
          <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition-transform", open && "rotate-180")} />
        </div>
      </CardHeader>

      {open && (
        <CardContent className="space-y-5 border-t border-border/60 pt-5">
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Brand examples (India)</h4>
            <p className="text-sm">{drug.brandExamplesIndia.join(", ") || "—"}</p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Mechanism</h4>
            <p className="text-sm">{drug.mechanism}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Object.entries(drug.pharmacokinetics).map(([k, v]) =>
              v ? (
                <div key={k}>
                  <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{k}</p>
                  <p className="clinical-value text-sm">{v}</p>
                </div>
              ) : null
            )}
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Dosing</h4>
            <div className="space-y-2">
              {DOSE_ROWS.map(({ key, label }) => {
                const dose = drug.doses[key];
                if (!dose) return null;
                return (
                  <div key={key} className="rounded-md bg-secondary/50 px-3 py-2">
                    <p className="text-xs text-muted-foreground">{label} — {dose.label}</p>
                    <p className="clinical-value text-sm font-medium">{dose.value}</p>
                    {dose.notes && <p className="text-xs text-muted-foreground mt-0.5">{dose.notes}</p>}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Contraindications</h4>
              <ul className="list-disc list-inside text-sm space-y-0.5">
                {drug.contraindications.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Side effects</h4>
              <ul className="list-disc list-inside text-sm space-y-0.5">
                {drug.sideEffects.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Interactions</h4>
              <ul className="list-disc list-inside text-sm space-y-0.5">
                {drug.interactions.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Monitoring</h4>
              <ul className="list-disc list-inside text-sm space-y-0.5">
                {drug.monitoring.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
          </div>

          {drug.overdoseManagement && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-1">Overdose management</h4>
              <p className="text-sm">{drug.overdoseManagement}</p>
            </div>
          )}

          {drug.quickTips && drug.quickTips.length > 0 && (
            <div className="rounded-md border border-primary/30 bg-primary/5 p-3">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-primary mb-1">Quick tips</h4>
              <ul className="list-disc list-inside text-sm space-y-0.5">
                {drug.quickTips.map((t, i) => <li key={i}>{t}</li>)}
              </ul>
            </div>
          )}

          <SourceCitation source={drug.source} />
        </CardContent>
      )}
    </Card>
  );
}
