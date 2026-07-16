/**
 * Core data schema for the Anesthesia Resident Assistant.
 *
 * IMPORTANT — DATA PROVENANCE MODEL
 * ----------------------------------
 * Every clinical fact in this app carries a `SourceRef` and a
 * `verificationStatus`. Nothing should ever be marked "verified"
 * unless it has been checked, by a qualified clinician, against the
 * actual primary document (ISA guideline PDF, AHA/ACLS algorithm,
 * institutional protocol, etc.) — not against an AI's memory.
 *
 * `unverified-ai-seed` entries exist only as structural placeholders
 * so the UI and search index have something to render; they must be
 * reviewed before this app is used for real clinical decisions.
 */

export type EvidenceLevel =
  | "Guideline (Class I)"
  | "Guideline (Class IIa)"
  | "Guideline (Class IIb)"
  | "Guideline (Class III)"
  | "Expert consensus"
  | "Not graded";

export type VerificationStatus =
  | "verified"          // Checked against primary source by a clinician reviewer
  | "needs-review"       // Imported but not yet clinician-reviewed
  | "unverified-ai-seed"; // Placeholder seed data — DO NOT use clinically as-is

export interface SourceRef {
  organization: string;   // e.g. "Indian Society of Anaesthesiologists (ISA)"
  title: string;          // e.g. "ISA Guidelines for Difficult Airway Management"
  year: number;
  version?: string;
  lastUpdated?: string;   // ISO date
  url?: string;
  evidenceLevel?: EvidenceLevel;
}

export interface DrugDose {
  label: string;          // e.g. "Adult induction"
  value: string;          // e.g. "1–2.5 mg/kg IV"
  notes?: string;
}

export interface Drug {
  id: string;
  genericName: string;
  brandExamplesIndia: string[];
  drugClass: string;
  mechanism: string;
  concentrations: string[];
  preparation?: string;
  dilution?: string;
  pharmacokinetics: {
    onset?: string;
    peak?: string;
    duration?: string;
    proteinBinding?: string;
    halfLife?: string;
    metabolism?: string;
    excretion?: string;
  };
  doses: {
    adult?: DrugDose;
    pediatric?: DrugDose;
    geriatric?: DrugDose;
    obese?: DrugDose;
    renalAdjustment?: DrugDose;
    hepaticAdjustment?: DrugDose;
    infusion?: DrugDose;
    emergency?: DrugDose;
    maximum?: DrugDose;
  };
  pregnancy?: string;
  lactation?: string;
  contraindications: string[];
  interactions: string[];
  sideEffects: string[];
  overdoseManagement?: string;
  monitoring: string[];
  storage?: string;
  ampouleColor?: string; // per ISA colour-coding convention where applicable
  quickTips?: string[];
  tags: string[]; // e.g. "emergency", "RSI", "ACLS", "push-dose-pressor"
  source: SourceRef;
  verificationStatus: VerificationStatus;
}

export interface ProtocolSection {
  heading: string;
  body: string; // plain-language summary, NOT verbatim guideline text
}

export interface Protocol {
  id: string;
  title: string;
  category: string;
  summary: string;
  sections: ProtocolSection[];
  flowchartDescription?: string; // textual description of decision flow
  source: SourceRef;
  verificationStatus: VerificationStatus;
}

export interface CrisisStep {
  id: string;
  title: string;
  instruction: string;
  timerSeconds?: number;
  drugSuggestions?: string[]; // free text, cross-links to Drug.id where possible
  checklist?: string[];
}

export interface CrisisAlgorithm {
  id: string;
  title: string;
  category: string;
  triggerCriteria: string;
  steps: CrisisStep[];
  source: SourceRef;
  verificationStatus: VerificationStatus;
}

export interface ChecklistItem {
  id: string;
  label: string;
  critical?: boolean;
}

export interface Checklist {
  id: string;
  title: string;
  phase: string; // e.g. "Sign In", "Time Out", "Sign Out"
  items: ChecklistItem[];
  source: SourceRef;
  verificationStatus: VerificationStatus;
}

export type SearchableKind = "drug" | "protocol" | "crisis" | "checklist" | "calculator" | "airway";

export interface SearchDoc {
  kind: SearchableKind;
  id: string;
  title: string;
  subtitle?: string;
  keywords: string[];
  href: string;
}

// -------- IndexedDB record shapes (user-generated, local-only) --------

export interface FavoriteRecord {
  id: string;          // `${kind}:${refId}`
  kind: SearchableKind;
  refId: string;
  createdAt: number;
}

export interface NoteRecord {
  id: string;
  title: string;
  body: string;
  linkedRefId?: string;
  createdAt: number;
  updatedAt: number;
}

export interface CalculatorHistoryRecord {
  id: string;
  calculatorId: string;
  inputs: Record<string, number | string>;
  result: Record<string, number | string>;
  createdAt: number;
}
