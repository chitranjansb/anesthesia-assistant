/**
 * Drug-specific dose safety registry (master prompt §7 — Safety Engine).
 *
 * This layer sits on top of the generic `checkAgainstMax` primitive in
 * `safety.ts` and adds per-drug, per-route mg/kg ceilings so a clinician
 * can check a *planned* dose against the active patient's weight before
 * giving it.
 *
 * IMPORTANT — SCOPE AND LIMITS
 * -----------------------------
 * - Ranges below are common teaching ranges for adult, non-pregnant,
 *   non-pediatric patients with normal renal/hepatic function. They are
 *   NOT a substitute for institutional protocol or clinician judgement.
 * - This registry deliberately covers a small, high-yield set of
 *   induction/paralytic/emergency drugs. A drug absent from the registry
 *   returns `severity: "ok"` with a message saying no limits are
 *   configured — it is never treated as "safe", only "unchecked".
 * - Never used to silently alter a dose. Callers always show the
 *   clinician-entered number alongside the banner.
 */
import { checkAgainstMax, type SafetyCheckResult } from "./safety";

export type DoseRoute = "IV" | "IM" | "PO";

export interface SafetyRegistryEntry {
  route: DoseRoute;
  scenario: string; // e.g. "Induction", "Maintenance infusion", "Intubating dose"
  minMgKg: number;
  maxMgKg: number;
  cautionFraction?: number; // fraction of max at which to show "caution", default 0.8
  notes?: string;
}

// Keyed by lowercased generic name. One drug can have several dosing
// scenarios (e.g. induction vs. maintenance) — the caller picks one.
export const SAFETY_REGISTRY: Record<string, SafetyRegistryEntry[]> = {
  propofol: [
    { route: "IV", scenario: "Induction", minMgKg: 1.5, maxMgKg: 2.5, cautionFraction: 0.85, notes: "Reduce in elderly/ASA III–V/haemodynamically unstable patients." },
    { route: "IV", scenario: "Maintenance bolus", minMgKg: 0.5, maxMgKg: 1, cautionFraction: 0.85 },
  ],
  thiopental: [
    { route: "IV", scenario: "Induction", minMgKg: 3, maxMgKg: 5, cautionFraction: 0.85, notes: "Reduce in elderly/hypovolaemic patients." },
  ],
  etomidate: [
    { route: "IV", scenario: "Induction", minMgKg: 0.2, maxMgKg: 0.3, cautionFraction: 0.85 },
  ],
  ketamine: [
    { route: "IV", scenario: "Induction", minMgKg: 1, maxMgKg: 2, cautionFraction: 0.85, notes: "Dissociative induction dose." },
    { route: "IM", scenario: "Induction", minMgKg: 4, maxMgKg: 5, cautionFraction: 0.85 },
  ],
  midazolam: [
    { route: "IV", scenario: "Sedation/co-induction", minMgKg: 0.02, maxMgKg: 0.1, cautionFraction: 0.85 },
  ],
  succinylcholine: [
    { route: "IV", scenario: "Intubating dose", minMgKg: 1, maxMgKg: 1.5, cautionFraction: 0.85, notes: "Check for contraindications (hyperkalaemia, MH history, burns/denervation)." },
  ],
  rocuronium: [
    { route: "IV", scenario: "Intubating dose", minMgKg: 0.6, maxMgKg: 1.2, cautionFraction: 0.85, notes: "Higher end for rapid-sequence induction." },
  ],
  vecuronium: [
    { route: "IV", scenario: "Intubating dose", minMgKg: 0.08, maxMgKg: 0.15, cautionFraction: 0.85 },
  ],
  atropine: [
    { route: "IV", scenario: "Bradycardia/premedication", minMgKg: 0.01, maxMgKg: 0.02, cautionFraction: 0.85 },
  ],
  glycopyrrolate: [
    { route: "IV", scenario: "Antisialagogue/antimuscarinic", minMgKg: 0.004, maxMgKg: 0.01, cautionFraction: 0.85 },
  ],
  neostigmine: [
    { route: "IV", scenario: "Reversal", minMgKg: 0.03, maxMgKg: 0.07, cautionFraction: 0.85, notes: "Co-administer an antimuscarinic (atropine/glycopyrrolate)." },
  ],
  sugammadex: [
    { route: "IV", scenario: "Reversal (moderate block)", minMgKg: 2, maxMgKg: 4, cautionFraction: 0.85 },
    { route: "IV", scenario: "Reversal (deep block)", minMgKg: 4, maxMgKg: 16, cautionFraction: 0.9, notes: "16 mg/kg only for immediate reversal after rocuronium RSI." },
  ],
  fentanyl: [
    { route: "IV", scenario: "Induction/intraop analgesia", minMgKg: 0.001, maxMgKg: 0.003, cautionFraction: 0.85 },
  ],
  lidocaine: [
    { route: "IV", scenario: "Attenuating airway response / antiarrhythmic", minMgKg: 1, maxMgKg: 1.5, cautionFraction: 0.85, notes: "Local infiltration max (with epinephrine) is separate and typically ~7 mg/kg — not covered here." },
  ],
};

export function getSafetyEntries(drugName: string): SafetyRegistryEntry[] | undefined {
  return SAFETY_REGISTRY[drugName.trim().toLowerCase()];
}

export function hasSafetyEntry(drugName: string): boolean {
  const entries = getSafetyEntries(drugName);
  return !!entries && entries.length > 0;
}

/**
 * Checks a clinician-entered planned dose (in mg) against the registry
 * for a given drug/route/scenario at the given patient weight.
 *
 * Never returns a "safe to give" verdict when the drug/route/scenario
 * combination isn't configured — it says so explicitly instead, so the
 * absence of data is never mistaken for a clean bill of health.
 */
export function checkDoseAgainstSafety(params: {
  drugName: string;
  route: DoseRoute;
  scenario?: string; // if omitted, uses the first matching entry for the route
  plannedMg: number;
  patientWeightKg: number;
}): SafetyCheckResult & { entry?: SafetyRegistryEntry } {
  const { drugName, route, scenario, plannedMg, patientWeightKg } = params;

  if (!Number.isFinite(patientWeightKg) || patientWeightKg <= 0) {
    return { severity: "ok", message: "Enter the patient's weight to check this dose." };
  }
  if (!Number.isFinite(plannedMg) || plannedMg <= 0) {
    return { severity: "ok", message: "Enter the planned dose to check it against safety limits." };
  }

  const entries = getSafetyEntries(drugName);
  if (!entries || entries.length === 0) {
    return { severity: "ok", message: `No safety limits configured for ${drugName} — verify manually against reference/institutional protocol.` };
  }

  const entry = scenario
    ? entries.find((e) => e.route === route && e.scenario === scenario)
    : entries.find((e) => e.route === route);

  if (!entry) {
    return { severity: "ok", message: `No safety limits configured for ${drugName} via ${route} — verify manually against reference/institutional protocol.` };
  }

  const maxDoseMg = entry.maxMgKg * patientWeightKg;
  const dosePerKg = plannedMg / patientWeightKg;
  const result = checkAgainstMax({
    calculated: plannedMg,
    max: maxDoseMg,
    unit: "mg",
    cautionFraction: entry.cautionFraction,
    label: `${drugName} ${entry.scenario} (${dosePerKg.toFixed(2)} mg/kg)`,
  });
  return { ...result, entry };
}
