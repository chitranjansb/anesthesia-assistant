import { describe, it, expect } from "vitest";
import { checkDoseAgainstSafety, getSafetyEntries, hasSafetyEntry } from "../lib/safety-engine";

describe("safety-engine registry", () => {
  it("has entries for common induction/paralytic/emergency drugs", () => {
    expect(hasSafetyEntry("propofol")).toBe(true);
    expect(hasSafetyEntry("rocuronium")).toBe(true);
    expect(hasSafetyEntry("succinylcholine")).toBe(true);
  });

  it("is case-insensitive on drug name", () => {
    expect(getSafetyEntries("Propofol")).toBeDefined();
    expect(getSafetyEntries("PROPOFOL")).toBeDefined();
  });

  it("returns undefined for a drug with no configured limits", () => {
    expect(getSafetyEntries("ibuprofen")).toBeUndefined();
    expect(hasSafetyEntry("ibuprofen")).toBe(false);
  });
});

describe("checkDoseAgainstSafety", () => {
  it("clears a standard propofol induction dose (120 mg / 82 kg = 1.46 mg/kg, well under the caution threshold)", () => {
    const result = checkDoseAgainstSafety({
      drugName: "propofol",
      route: "IV",
      scenario: "Induction",
      plannedMg: 120,
      patientWeightKg: 82,
    });
    expect(result.severity).toBe("ok");
  });

  it("flags caution for a propofol dose above the caution fraction of max (e.g. 200 mg / 82 kg = 2.44 mg/kg)", () => {
    const result = checkDoseAgainstSafety({
      drugName: "propofol",
      route: "IV",
      scenario: "Induction",
      plannedMg: 200,
      patientWeightKg: 82,
    });
    expect(result.severity).toBe("caution");
  });

  it("flags a critical rocuronium intubating dose that exceeds the max mg/kg", () => {
    const result = checkDoseAgainstSafety({
      drugName: "rocuronium",
      route: "IV",
      scenario: "Intubating dose",
      plannedMg: 150, // 150/60 = 2.5 mg/kg, well above the 1.2 mg/kg ceiling
      patientWeightKg: 60,
    });
    expect(result.severity).toBe("critical");
    expect(result.message).toMatch(/exceeds/i);
  });

  it("returns ok (unchecked) for a drug/route not in the registry, without implying safety", () => {
    const result = checkDoseAgainstSafety({
      drugName: "unobtainium",
      route: "IV",
      plannedMg: 10,
      patientWeightKg: 70,
    });
    expect(result.severity).toBe("ok");
    expect(result.message).toMatch(/no safety limits configured/i);
  });

  it("never silently alters the entered dose — the message always reflects the entered mg value", () => {
    const result = checkDoseAgainstSafety({
      drugName: "vecuronium",
      route: "IV",
      scenario: "Intubating dose",
      plannedMg: 15,
      patientWeightKg: 70,
    });
    expect(result.message).toContain("15.0");
  });

  it("asks for weight/dose instead of guessing when either is missing or zero", () => {
    const noWeight = checkDoseAgainstSafety({ drugName: "propofol", route: "IV", plannedMg: 100, patientWeightKg: 0 });
    expect(noWeight.severity).toBe("ok");
    expect(noWeight.message).toMatch(/weight/i);

    const noDose = checkDoseAgainstSafety({ drugName: "propofol", route: "IV", plannedMg: 0, patientWeightKg: 70 });
    expect(noDose.severity).toBe("ok");
    expect(noDose.message).toMatch(/dose/i);
  });

  it("computes caution correctly for a dose right at the caution threshold", () => {
    // sugammadex reversal (moderate block): 2-4 mg/kg, cautionFraction 0.85 -> caution at 3.4 mg/kg
    const atCaution = checkDoseAgainstSafety({
      drugName: "sugammadex",
      route: "IV",
      scenario: "Reversal (moderate block)",
      plannedMg: 3.4 * 70, // exactly at 85% of max for a 70kg patient
      patientWeightKg: 70,
    });
    expect(atCaution.severity).toBe("caution");

    const belowCaution = checkDoseAgainstSafety({
      drugName: "sugammadex",
      route: "IV",
      scenario: "Reversal (moderate block)",
      plannedMg: 2 * 70, // 2 mg/kg — squarely within range, below caution threshold
      patientWeightKg: 70,
    });
    expect(belowCaution.severity).toBe("ok");
  });
});
