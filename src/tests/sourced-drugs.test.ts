import { describe, expect, it } from "vitest";
import sourcedDrugs from "../data/sourced-drugs.json";
import type { Drug } from "../lib/types";

describe("source-backed drug bundle", () => {
  const drugs = sourcedDrugs as Drug[];

  it("contains the intended high-use perioperative agents", () => {
    expect(drugs.map((drug) => drug.id)).toEqual([
      "etomidate",
      "dexmedetomidine",
      "ketamine",
      "phenylephrine",
      "norepinephrine",
    ]);
  });

  it("keeps every imported record explicitly review-gated", () => {
    for (const drug of drugs) {
      expect(drug.verificationStatus).toBe("needs-review");
      expect(drug.source.organization).toContain("DailyMed");
      expect(drug.source.url).toMatch(/^https:\/\/dailymed\.nlm\.nih\.gov\/dailymed\/drugInfo\.cfm\?setid=/);
      expect(drug.source.lastUpdated).toMatch(/^202[0-9]-[0-9]{2}-[0-9]{2}$/);
      expect(drug.concentrations.length).toBeGreaterThan(0);
      expect(drug.monitoring.length).toBeGreaterThan(0);
      expect(drug.sideEffects.length).toBeGreaterThan(0);
    }
  });
});
