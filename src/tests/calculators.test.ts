import { describe, it, expect } from "vitest";
import {
  bmi,
  idealBodyWeight,
  leanBodyWeight,
  adjustedBodyWeight,
  maintenanceFluidRateMlPerHr,
  parklandFormula,
  meanArterialPressure,
  anionGap,
  correctedSodium,
  correctedCalcium,
  aaGradient,
  mcgKgMinToMlPerHr,
  pediatricEttSizeMm,
  pediatricEttDepthCm,
  gcsTotal,
  apfelScore,
  rcriScore,
  stopBangScore,
  childPughScore,
  meldScore,
} from "../lib/calculators";

describe("anthropometric", () => {
  it("computes BMI", () => {
    expect(bmi(70, 175)).toBeCloseTo(22.86, 1);
  });

  it("computes Devine IBW for a 70-inch male", () => {
    // 70 inches = 177.8 cm; IBW = 50 + 2.3*(70-60) = 73
    expect(idealBodyWeight(177.8, "male")).toBeCloseTo(73, 1);
  });

  it("computes Boer LBW", () => {
    const lbw = leanBodyWeight(90, 180, "male");
    expect(lbw).toBeCloseTo(0.407 * 90 + 0.267 * 180 - 19.2, 5);
  });

  it("computes adjusted body weight", () => {
    expect(adjustedBodyWeight(100, 70)).toBeCloseTo(70 + 0.4 * 30, 5);
  });
});

describe("fluids", () => {
  it("computes 4-2-1 maintenance rate for 25kg child", () => {
    // 10*4 + 10*2 + 5*1 = 40+20+5 = 65
    expect(maintenanceFluidRateMlPerHr(25)).toBe(65);
  });

  it("computes 4-2-1 maintenance rate for 8kg infant", () => {
    expect(maintenanceFluidRateMlPerHr(8)).toBe(32);
  });

  it("computes Parkland formula split", () => {
    const r = parklandFormula(70, 30); // 4*70*30 = 8400
    expect(r.total24hMl).toBe(8400);
    expect(r.first8hMl).toBe(4200);
    expect(r.next16hMl).toBe(4200);
  });
});

describe("hemodynamics and labs", () => {
  it("computes MAP", () => {
    expect(meanArterialPressure(120, 80)).toBeCloseTo(93.33, 1);
  });

  it("computes anion gap", () => {
    expect(anionGap(140, 100, 24)).toBe(16);
  });

  it("computes corrected sodium", () => {
    // Na 130, glucose 400 -> 130 + 1.6*((400-100)/100) = 130 + 4.8 = 134.8
    expect(correctedSodium(130, 400)).toBeCloseTo(134.8, 5);
  });

  it("computes corrected calcium", () => {
    expect(correctedCalcium(7.5, 2)).toBeCloseTo(7.5 + 0.8 * 2, 5);
  });

  it("computes A-a gradient on room air", () => {
    const { pAO2, gradient } = aaGradient({ fiO2: 0.21, paCO2: 40, paO2: 90 });
    expect(pAO2).toBeCloseTo(0.21 * 713 - 50, 1);
    expect(gradient).toBeCloseTo(pAO2 - 90, 5);
  });
});

describe("infusion math", () => {
  it("converts mcg/kg/min to mL/hr", () => {
    // 0.1 mcg/kg/min, 70kg, concentration 16 mcg/mL (norepi 4mg/250mL)
    // = 0.1*70*60/16 = 26.25
    expect(mcgKgMinToMlPerHr(0.1, 70, 16)).toBeCloseTo(26.25, 2);
  });
});

describe("airway sizing", () => {
  it("computes pediatric uncuffed ETT size (Cole)", () => {
    expect(pediatricEttSizeMm(4, false)).toBe(5); // 4/4+4=5
  });
  it("computes pediatric cuffed ETT size", () => {
    expect(pediatricEttSizeMm(4, true)).toBe(4.5); // 4/4+3.5=4.5
  });
  it("computes pediatric ETT depth estimate", () => {
    expect(pediatricEttDepthCm(4)).toBe(14); // 4/2+12=14
  });
});

describe("scoring systems", () => {
  it("sums GCS", () => {
    expect(gcsTotal(4, 5, 6)).toBe(15);
    expect(gcsTotal(1, 1, 1)).toBe(3);
  });

  it("computes Apfel score and risk", () => {
    expect(apfelScore({ female: true, nonSmoker: true, historyPonvOrMotionSickness: false, postopOpioids: false })).toEqual({
      score: 2,
      approxRiskPercent: 39,
    });
  });

  it("computes RCRI", () => {
    expect(
      rcriScore({
        highRiskSurgery: true,
        ischemicHeartDisease: true,
        congestiveHeartFailure: false,
        cerebrovascularDisease: false,
        insulinDependentDiabetes: false,
        renalInsufficiency: false,
      })
    ).toEqual({ score: 2, approxRiskPercent: 6.6 });
  });

  it("computes STOP-BANG risk bands", () => {
    expect(
      stopBangScore({
        snoring: true,
        tiredness: true,
        observedApnea: true,
        bloodPressureHigh: false,
        bmiOver35: false,
        ageOver50: false,
        neckCircumferenceOver40cm: false,
        maleGender: false,
      }).risk
    ).toBe("Intermediate");
  });

  it("computes Child-Pugh class", () => {
    expect(
      childPughScore({
        bilirubinPoints: 2,
        albuminPoints: 2,
        inrPoints: 2,
        ascitesPoints: 1,
        encephalopathyPoints: 1,
      })
    ).toEqual({ score: 8, grade: "B" });
  });

  it("computes MELD score", () => {
    // bilirubin 2, INR 1.5, creatinine 1.5
    const score = meldScore(2, 1.5, 1.5);
    const expected = Math.round(3.78 * Math.log(2) + 11.2 * Math.log(1.5) + 9.57 * Math.log(1.5) + 6.43);
    expect(score).toBe(expected);
  });
});
