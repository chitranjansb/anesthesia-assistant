"use client";

import * as React from "react";

/**
 * Like a plain numeric input's local state, except: if an Active Case is
 * present, the field prefills from it once (on mount / once the case
 * hydrates) instead of a hardcoded default. After the user edits the
 * field themselves, case updates never silently overwrite it again — they
 * can pull the latest case value back in explicitly via `syncFromCase()`.
 *
 * This keeps calculators honest per the app's transparency rule: nothing
 * changes a number the clinician is looking at without an explicit action.
 */
export function useCaseAwareNum(fallback: number, caseValue?: number) {
  const [raw, setRawState] = React.useState(String(caseValue ?? fallback));
  const touchedRef = React.useRef(false);

  React.useEffect(() => {
    if (!touchedRef.current && caseValue !== undefined) {
      setRawState(String(caseValue));
    }
    // Intentionally depends only on caseValue: this fires once hydration
    // completes (or the active case is edited elsewhere), not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseValue]);

  const setRaw = React.useCallback((v: string) => {
    touchedRef.current = true;
    setRawState(v);
  }, []);

  const syncFromCase = React.useCallback(() => {
    if (caseValue !== undefined) {
      touchedRef.current = false;
      setRawState(String(caseValue));
    }
  }, [caseValue]);

  const value = parseFloat(raw);
  return {
    raw,
    setRaw,
    value: Number.isFinite(value) ? value : 0,
    hasCaseValue: caseValue !== undefined,
    fromCase: caseValue !== undefined && !touchedRef.current,
    syncFromCase,
  };
}
