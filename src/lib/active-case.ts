import type { ActiveCase } from "./types";

/**
 * Local-only persistence for the "Active Case" — the current patient the
 * clinician is working on right now. Deliberately kept out of IndexedDB
 * (which holds case *history*) — this is small, ephemeral, session-scoped
 * data, so plain localStorage is the simplest correct tool. Never leaves
 * the device.
 */
const STORAGE_KEY = "ara-active-case";

export function loadActiveCase(): ActiveCase | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveCase;
    // Minimal shape guard — corrupt/old data should never crash the app.
    if (typeof parsed !== "object" || parsed === null || typeof parsed.weightKg !== "number") {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function persistActiveCase(activeCase: ActiveCase | null) {
  if (typeof window === "undefined") return;
  try {
    if (activeCase === null) {
      window.localStorage.removeItem(STORAGE_KEY);
    } else {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(activeCase));
    }
  } catch {
    // Storage can fail (private browsing, quota) — the app must keep working
    // with in-memory state even if persistence silently no-ops.
  }
}

/** Short display label, e.g. "62M · 82kg · ASA III". */
export function describeActiveCase(c: ActiveCase): string {
  const sexLetter = c.sex === "male" ? "M" : "F";
  const parts = [`${c.ageYears || "?"}${sexLetter}`, `${c.weightKg || "?"}kg`, `ASA ${c.asa}`];
  return parts.join(" · ");
}
