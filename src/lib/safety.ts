/**
 * Minimal, generic safety-severity primitive for calculators and drug
 * dosing displays. Deliberately dumb: it takes a calculated value and a
 * configured ceiling and returns a severity tier + plain-language message.
 * It never alters the calculated value — callers always show the real
 * number alongside this banner, per the "never silently alter a
 * calculation" rule.
 */
export type SafetySeverity = "ok" | "caution" | "critical";

export interface SafetyCheckResult {
  severity: SafetySeverity;
  message: string;
}

/**
 * Compares a calculated value against a maximum, with an optional
 * caution threshold below the hard max (e.g. 80% of max → caution).
 */
export function checkAgainstMax(params: {
  calculated: number;
  max: number;
  unit: string;
  cautionFraction?: number; // fraction of max at which to show "caution", default 0.8
  label?: string; // e.g. "planned dose"
}): SafetyCheckResult {
  const { calculated, max, unit, cautionFraction = 0.8, label = "Calculated value" } = params;
  if (max <= 0 || !Number.isFinite(max)) {
    return { severity: "ok", message: "No configured maximum to check against." };
  }
  const pct = (calculated / max) * 100;
  if (calculated > max) {
    return {
      severity: "critical",
      message: `${label} (${calculated.toFixed(1)} ${unit}) exceeds the configured maximum of ${max.toFixed(1)} ${unit} (${pct.toFixed(0)}% of max). Verify before administration.`,
    };
  }
  if (calculated >= max * cautionFraction) {
    return {
      severity: "caution",
      message: `${label} (${calculated.toFixed(1)} ${unit}) is ${pct.toFixed(0)}% of the configured maximum (${max.toFixed(1)} ${unit}). Double-check before proceeding.`,
    };
  }
  return {
    severity: "ok",
    message: `${label} is ${pct.toFixed(0)}% of the configured maximum (${max.toFixed(1)} ${unit}).`,
  };
}
