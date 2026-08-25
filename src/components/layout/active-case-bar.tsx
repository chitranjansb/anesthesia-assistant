"use client";

import * as React from "react";
import Link from "next/link";
import { UserCheck, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useActiveCase } from "@/lib/active-case-context";
import { describeActiveCase } from "@/lib/active-case";

/**
 * Persistent, app-wide reminder of who the clinician is currently working
 * on — and the fastest way to clear a case between patients. Full editing
 * happens on /case; this bar is deliberately minimal (read + clear only)
 * so it can't become another place to silently drift from what /case shows.
 */
export function ActiveCaseBar() {
  const { activeCase, ready, clearCase } = useActiveCase();

  if (!ready) return null;

  if (!activeCase) {
    return (
      <Link href="/case">
        <Button variant="outline" size="sm" className="gap-1.5 press-feedback hidden sm:flex">
          <UserPlus className="h-3.5 w-3.5" /> Start case
        </Button>
      </Link>
    );
  }

  return (
    <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/5 pl-3 pr-1.5 py-1">
      <UserCheck className="h-3.5 w-3.5 text-primary shrink-0" />
      <Link href="/case" className="text-xs font-medium text-primary hover:underline">
        {describeActiveCase(activeCase)}
      </Link>
      <button
        onClick={clearCase}
        aria-label="Clear active case"
        className="ml-1 flex h-5 w-5 items-center justify-center rounded-full text-primary/70 hover:bg-primary/10 hover:text-primary press-feedback"
      >
        <X className="h-3 w-3" />
      </button>
    </div>
  );
}
