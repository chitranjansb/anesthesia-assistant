"use client";

import { Link2, RefreshCw } from "lucide-react";
import { Label } from "@/components/ui/label";

/**
 * Wraps a calculator field's <Label> with a small "linked to active case"
 * indicator, plus an explicit sync affordance when the user has edited the
 * field away from the case value. Never auto-overwrites — see useCaseAwareNum.
 */
export function CaseAwareLabel({
  children,
  fromCase,
  hasCaseValue,
  onSync,
}: {
  children: React.ReactNode;
  fromCase: boolean;
  hasCaseValue: boolean;
  onSync: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-1">
      <Label className="flex items-center gap-1">
        {children}
        {fromCase && <Link2 className="h-3 w-3 text-primary" aria-label="Prefilled from active case" />}
      </Label>
      {hasCaseValue && !fromCase && (
        <button
          type="button"
          onClick={onSync}
          className="flex items-center gap-0.5 text-[10px] text-primary hover:underline press-feedback"
          aria-label="Sync from active case"
        >
          <RefreshCw className="h-3 w-3" /> sync
        </button>
      )}
    </div>
  );
}
