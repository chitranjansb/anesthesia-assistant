import type { AsaStatus } from "./types";

export const COMORBIDITY_OPTIONS = [
  "pregnancy", "renal-failure", "ckd", "hepatic-failure", "cirrhosis",
  "copd", "asthma", "bronchospasm", "diabetes", "hypertension",
  "cardiac", "obesity", "neck", "bleeding-disorder",
];

export const ASA_OPTIONS: AsaStatus[] = ["I", "II", "III", "IV", "V", "VI", "E"];

export const COMMON_ALLERGIES = [
  "penicillin", "sulfa", "latex", "NSAIDs", "iodine/contrast", "opioids", "eggs/soy (propofol)",
];
