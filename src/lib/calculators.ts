/**
 * Clinical calculators.
 *
 * Everything in this file is a fixed, published mathematical formula or a
 * standard published scoring rubric (e.g. Apfel, RCRI, Child-Pugh) — not a
 * dosing recommendation. These are safe to compute deterministically because
 * there is a single, well-defined, citable equation behind each one.
 *
 * Where a widely-cited tool has too many edge-case-dependent point tables to
 * reproduce reliably from memory (e.g. full POSSUM), it is intentionally
 * left as "not implemented" rather than guessed — see calculators/registry.ts.
 */

export type Sex = "male" | "female";

// ---------- Anthropometric ----------

/** BMI = weight(kg) / height(m)^2 */
export function bmi(weightKg: number, heightCm: number): number {
  const h = heightCm / 100;
  return weightKg / (h * h);
}

/**
 * Ideal Body Weight — Devine formula (1974).
 * Male: 50 + 2.3 * (height_in_inches - 60)
 * Female: 45.5 + 2.3 * (height_in_inches - 60)
 */
export function idealBodyWeight(heightCm: number, sex: Sex): number {
  const inches = heightCm / 2.54;
  const base = sex === "male" ? 50 : 45.5;
  return base + 2.3 * (inches - 60);
}

/**
 * Lean Body Weight — Boer formula (1984).
 * Male: 0.407*weight(kg) + 0.267*height(cm) - 19.2
 * Female: 0.252*weight(kg) + 0.473*height(cm) - 48.3
 */
export function leanBodyWeight(weightKg: number, heightCm: number, sex: Sex): number {
  return sex === "male"
    ? 0.407 * weightKg + 0.267 * heightCm - 19.2
    : 0.252 * weightKg + 0.473 * heightCm - 48.3;
}

/** Adjusted Body Weight = IBW + 0.4 * (actual weight - IBW). Commonly used for dosing in obesity. */
export function adjustedBodyWeight(actualWeightKg: number, ibwKg: number): number {
  return ibwKg + 0.4 * (actualWeightKg - ibwKg);
}

// ---------- Fluids ----------

/**
 * Maintenance fluid rate — Holliday-Segar "4-2-1" rule (1957).
 * First 10kg: 4 mL/kg/hr; next 10kg: 2 mL/kg/hr; each kg over 20: 1 mL/kg/hr.
 */
export function maintenanceFluidRateMlPerHr(weightKg: number): number {
  if (weightKg <= 0) return 0;
  let rate = 0;
  const first10 = Math.min(weightKg, 10);
  rate += first10 * 4;
  if (weightKg > 10) {
    const next10 = Math.min(weightKg - 10, 10);
    rate += next10 * 2;
  }
  if (weightKg > 20) {
    rate += (weightKg - 20) * 1;
  }
  return rate;
}

/** NPO fluid deficit = maintenance hourly rate × hours fasted. */
export function npoFluidDeficitMl(weightKg: number, hoursNPO: number): number {
  return maintenanceFluidRateMlPerHr(weightKg) * hoursNPO;
}

/**
 * Parkland formula (burns resuscitation): 4 mL × weight(kg) × %TBSA burned,
 * over 24h from time of injury — half in the first 8h, half over the next 16h.
 */
export function parklandFormula(weightKg: number, tbsaPercent: number) {
  const total24h = 4 * weightKg * tbsaPercent;
  return {
    total24hMl: total24h,
    first8hMl: total24h / 2,
    next16hMl: total24h / 2,
  };
}

// ---------- Hemodynamics / labs ----------

/** MAP = DBP + 1/3 (SBP - DBP) */
export function meanArterialPressure(sbp: number, dbp: number): number {
  return dbp + (sbp - dbp) / 3;
}

/** Anion gap = Na - (Cl + HCO3). Add K in the bracket if using the K-inclusive variant. */
export function anionGap(na: number, cl: number, hco3: number, k?: number): number {
  const cation = k !== undefined ? na + k : na;
  return cation - (cl + hco3);
}

/**
 * Corrected sodium for hyperglycemia — Katz formula (1973):
 * corrected Na = measured Na + 1.6 × ((glucose - 100) / 100)
 * (A 2.4 factor variant (Hillier 1999) also exists in some references.)
 */
export function correctedSodium(measuredNa: number, glucoseMgDl: number, factor: 1.6 | 2.4 = 1.6): number {
  return measuredNa + factor * ((glucoseMgDl - 100) / 100);
}

/** Corrected calcium for hypoalbuminemia: corrected Ca = measured Ca + 0.8 × (4 - albumin g/dL) */
export function correctedCalcium(measuredCa: number, albuminGDl: number): number {
  return measuredCa + 0.8 * (4 - albuminGDl);
}

/**
 * Alveolar gas equation (simplified, sea level, R=0.8):
 * PAO2 = FiO2 × (Patm - PH2O) - PaCO2 / R
 * A-a gradient = PAO2 - PaO2
 */
export function aaGradient(params: {
  fiO2: number; // 0.21–1.0
  paCO2: number;
  paO2: number;
  patmMmHg?: number; // default 760
  pH2OMmHg?: number; // default 47
  respiratoryQuotient?: number; // default 0.8
}): { pAO2: number; gradient: number } {
  const patm = params.patmMmHg ?? 760;
  const pH2O = params.pH2OMmHg ?? 47;
  const r = params.respiratoryQuotient ?? 0.8;
  const pAO2 = params.fiO2 * (patm - pH2O) - params.paCO2 / r;
  return { pAO2, gradient: pAO2 - params.paO2 };
}

// ---------- Estimated blood volume / allowable blood loss ----------

/** Average EBV by population, mL/kg (standard teaching values). */
export const EBV_ML_PER_KG = {
  prematureNeonate: 100,
  termNeonate: 90,
  infant: 80,
  adultMale: 75,
  adultFemale: 65,
} as const;

export function estimatedBloodVolumeMl(weightKg: number, category: keyof typeof EBV_ML_PER_KG): number {
  return weightKg * EBV_ML_PER_KG[category];
}

/** Allowable Blood Loss = EBV × (Hct_initial - Hct_target) / Hct_initial */
export function allowableBloodLossMl(ebvMl: number, hctInitial: number, hctTarget: number): number {
  return ebvMl * ((hctInitial - hctTarget) / hctInitial);
}

// ---------- Infusion math ----------

/**
 * Convert a mcg/kg/min infusion order into a mL/hr pump rate.
 * rate(mL/hr) = dose(mcg/kg/min) × weight(kg) × 60 / concentration(mcg/mL)
 */
export function mcgKgMinToMlPerHr(doseMcgKgMin: number, weightKg: number, concentrationMcgPerMl: number): number {
  return (doseMcgKgMin * weightKg * 60) / concentrationMcgPerMl;
}

/** rate(mL/hr) = dose(mg/kg/hr) × weight(kg) / concentration(mg/mL) */
export function mgKgHrToMlPerHr(doseMgKgHr: number, weightKg: number, concentrationMgPerMl: number): number {
  return (doseMgKgHr * weightKg) / concentrationMgPerMl;
}

/** Simple weight-based bolus dose in mg. */
export function weightBasedDoseMg(doseMgPerKg: number, weightKg: number): number {
  return doseMgPerKg * weightKg;
}

// ---------- Airway sizing ----------

/**
 * Pediatric uncuffed ETT internal diameter (mm) — Cole's formula:
 * ID = (age in years / 4) + 4     (age ≥ 1 year)
 * Cuffed tubes are typically 0.5 mm smaller: ID = (age/4) + 3.5
 */
export function pediatricEttSizeMm(ageYears: number, cuffed: boolean): number {
  return cuffed ? ageYears / 4 + 3.5 : ageYears / 4 + 4;
}

/** Pediatric oral ETT insertion depth at lips (cm) — common estimate: (age/2) + 12 */
export function pediatricEttDepthCm(ageYears: number): number {
  return ageYears / 2 + 12;
}

/** Alternative pediatric depth estimate: 3 × internal tube diameter (mm) → depth in cm */
export function pediatricEttDepthByTubeSizeCm(tubeSizeMm: number): number {
  return 3 * tubeSizeMm;
}

export interface LmaSizeGuide {
  size: number;
  weightRangeKg: string;
}
export const LMA_SIZE_CHART: LmaSizeGuide[] = [
  { size: 1, weightRangeKg: "< 5" },
  { size: 1.5, weightRangeKg: "5 – 10" },
  { size: 2, weightRangeKg: "10 – 20" },
  { size: 2.5, weightRangeKg: "20 – 30" },
  { size: 3, weightRangeKg: "30 – 50" },
  { size: 4, weightRangeKg: "50 – 70" },
  { size: 5, weightRangeKg: "> 70" },
];

// ---------- Scoring systems ----------

/** GCS total from component scores. Eye 1–4, Verbal 1–5, Motor 1–6. Range 3–15. */
export function gcsTotal(eye: number, verbal: number, motor: number): number {
  return eye + verbal + motor;
}

/**
 * Apfel simplified PONV risk score (Apfel et al. 1999).
 * 4 risk factors, 1 point each: female sex, non-smoker, history of PONV/motion
 * sickness, planned postoperative opioids.
 * Approximate risk: 0=10%, 1=21%, 2=39%, 3=61%, 4=78%.
 */
export function apfelScore(factors: {
  female: boolean;
  nonSmoker: boolean;
  historyPonvOrMotionSickness: boolean;
  postopOpioids: boolean;
}): { score: number; approxRiskPercent: number } {
  const score = [factors.female, factors.nonSmoker, factors.historyPonvOrMotionSickness, factors.postopOpioids].filter(Boolean).length;
  const riskTable = [10, 21, 39, 61, 78];
  return { score, approxRiskPercent: riskTable[score] };
}

/**
 * Revised Cardiac Risk Index / Lee Index (Lee et al. 1999).
 * 6 factors, 1 point each. Estimated risk of major cardiac event:
 * 0 = 0.4%, 1 = 0.9%, 2 = 6.6%, ≥3 = 11%.
 */
export function rcriScore(factors: {
  highRiskSurgery: boolean;
  ischemicHeartDisease: boolean;
  congestiveHeartFailure: boolean;
  cerebrovascularDisease: boolean;
  insulinDependentDiabetes: boolean;
  renalInsufficiency: boolean; // creatinine > 2 mg/dL
}): { score: number; approxRiskPercent: number } {
  const score = Object.values(factors).filter(Boolean).length;
  const risk = score === 0 ? 0.4 : score === 1 ? 0.9 : score === 2 ? 6.6 : 11;
  return { score, approxRiskPercent: risk };
}

/**
 * STOP-BANG OSA screening (Chung et al. 2008). 8 yes/no items, 1 point each.
 * 0–2 low risk, 3–4 intermediate risk, 5–8 high risk.
 */
export function stopBangScore(answers: {
  snoring: boolean;
  tiredness: boolean;
  observedApnea: boolean;
  bloodPressureHigh: boolean;
  bmiOver35: boolean;
  ageOver50: boolean;
  neckCircumferenceOver40cm: boolean;
  maleGender: boolean;
}): { score: number; risk: "Low" | "Intermediate" | "High" } {
  const score = Object.values(answers).filter(Boolean).length;
  const risk = score <= 2 ? "Low" : score <= 4 ? "Intermediate" : "High";
  return { score, risk };
}

/**
 * Child-Pugh score. Each of 5 parameters scored 1–3; total 5–15.
 * Class A: 5–6, Class B: 7–9, Class C: 10–15.
 */
export function childPughScore(points: {
  bilirubinPoints: 1 | 2 | 3;
  albuminPoints: 1 | 2 | 3;
  inrPoints: 1 | 2 | 3;
  ascitesPoints: 1 | 2 | 3;
  encephalopathyPoints: 1 | 2 | 3;
}): { score: number; grade: "A" | "B" | "C" } {
  const score = Object.values(points).reduce((a, b) => a + b, 0);
  const grade = score <= 6 ? "A" : score <= 9 ? "B" : "C";
  return { score, grade };
}

/**
 * MELD score (original, Kamath et al. 2001):
 * 3.78×ln(bilirubin mg/dL) + 11.2×ln(INR) + 9.57×ln(creatinine mg/dL) + 6.43
 * Lab values below 1.0 are floored to 1.0 per the original specification.
 */
export function meldScore(bilirubin: number, inr: number, creatinine: number): number {
  const b = Math.max(bilirubin, 1);
  const i = Math.max(inr, 1);
  const c = Math.max(Math.min(creatinine, 4), 1); // creatinine capped at 4 in original formula
  const raw = 3.78 * Math.log(b) + 11.2 * Math.log(i) + 9.57 * Math.log(c) + 6.43;
  return Math.round(raw);
}

/**
 * NEWS2 (Royal College of Physicians, 2017) — early warning score.
 * Each parameter is scored 0–3 against its own published threshold table;
 * +2 if supplemental oxygen is required. This function totals pre-scored
 * sub-scores rather than re-deriving thresholds, since the RCP tables have
 * several breakpoints best shown to the user directly (see NEWS2 component).
 */
export function news2Total(subScores: {
  respiratoryRate: number;
  spo2: number;
  airOrOxygen: number; // 0 or 2
  systolicBp: number;
  pulse: number;
  consciousness: number;
  temperature: number;
}): number {
  return Object.values(subScores).reduce((a, b) => a + b, 0);
}
