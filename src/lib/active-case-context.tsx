"use client";

import * as React from "react";
import type { ActiveCase, CaseInput } from "./types";
import { loadActiveCase, persistActiveCase } from "./active-case";

interface ActiveCaseContextValue {
  /** null until the client has hydrated from localStorage — check `ready` before treating null as "no case". */
  activeCase: ActiveCase | null;
  /** True once the initial localStorage read has completed (avoids SSR/hydration mismatches). */
  ready: boolean;
  startCase: (input: CaseInput, label?: string) => void;
  updateCase: (patch: Partial<CaseInput>) => void;
  clearCase: () => void;
}

const ActiveCaseContext = React.createContext<ActiveCaseContextValue | null>(null);

export function ActiveCaseProvider({ children }: { children: React.ReactNode }) {
  const [activeCase, setActiveCase] = React.useState<ActiveCase | null>(null);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    setActiveCase(loadActiveCase());
    setReady(true);
  }, []);

  const startCase = React.useCallback((input: CaseInput, label?: string) => {
    setActiveCase((prev) => {
      const next: ActiveCase = { ...input, startedAt: prev?.startedAt ?? Date.now(), label };
      persistActiveCase(next);
      return next;
    });
  }, []);

  const updateCase = React.useCallback((patch: Partial<CaseInput>) => {
    setActiveCase((prev) => {
      if (!prev) return prev;
      const next: ActiveCase = { ...prev, ...patch };
      persistActiveCase(next);
      return next;
    });
  }, []);

  const clearCase = React.useCallback(() => {
    setActiveCase(null);
    persistActiveCase(null);
  }, []);

  const value = React.useMemo(
    () => ({ activeCase, ready, startCase, updateCase, clearCase }),
    [activeCase, ready, startCase, updateCase, clearCase]
  );

  return <ActiveCaseContext.Provider value={value}>{children}</ActiveCaseContext.Provider>;
}

export function useActiveCase() {
  const ctx = React.useContext(ActiveCaseContext);
  if (!ctx) throw new Error("useActiveCase must be used within an ActiveCaseProvider");
  return ctx;
}

/**
 * Convenience hook for calculator inputs: returns the active case's value
 * for a given CaseInput field, or undefined if there's no active case.
 * Components use this only to *prefill* — they must keep their own local,
 * fully-editable state afterward (never force-lock a field to the case).
 */
export function useActiveCaseField<K extends keyof CaseInput>(field: K): CaseInput[K] | undefined {
  const { activeCase } = useActiveCase();
  return activeCase ? activeCase[field] : undefined;
}
