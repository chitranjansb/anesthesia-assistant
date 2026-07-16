import type { SearchDoc } from "./types";
import { getAllDrugs, getAllProtocols, getAllCrisisAlgorithms, getAllChecklists } from "./data";
import { CALCULATOR_REGISTRY } from "./calculator-registry";

export async function buildSearchIndex(): Promise<SearchDoc[]> {
  const [drugs, protocols, crisis, checklists] = await Promise.all([
    getAllDrugs(),
    getAllProtocols(),
    getAllCrisisAlgorithms(),
    getAllChecklists(),
  ]);

  const docs: SearchDoc[] = [];

  for (const d of drugs) {
    docs.push({
      kind: "drug",
      id: d.id,
      title: d.genericName,
      subtitle: d.drugClass,
      keywords: [d.genericName, d.drugClass, ...d.brandExamplesIndia, ...d.tags],
      href: `/drugs#${d.id}`,
    });
  }

  for (const p of protocols) {
    docs.push({
      kind: "protocol",
      id: p.id,
      title: p.title,
      subtitle: p.category,
      keywords: [p.title, p.category, p.summary],
      href: `/checklists#${p.id}`,
    });
  }

  for (const c of crisis) {
    docs.push({
      kind: "crisis",
      id: c.id,
      title: c.title,
      subtitle: c.category,
      keywords: [c.title, c.category, c.triggerCriteria],
      href: `/crisis#${c.id}`,
    });
  }

  for (const ch of checklists) {
    docs.push({
      kind: "checklist",
      id: ch.id,
      title: ch.title,
      subtitle: ch.phase,
      keywords: [ch.title, ch.phase],
      href: `/checklists#${ch.id}`,
    });
  }

  for (const calc of CALCULATOR_REGISTRY) {
    docs.push({
      kind: "calculator",
      id: calc.id,
      title: calc.title,
      subtitle: calc.category,
      keywords: [calc.title, calc.category, calc.description],
      href: `/calculators#${calc.id}`,
    });
  }

  docs.push(
    { kind: "airway", id: "mallampati", title: "Mallampati classification", subtitle: "Airway assessment", keywords: ["mallampati", "airway assessment"], href: "/airway#mallampati" },
    { kind: "airway", id: "lemon", title: "LEMON assessment", subtitle: "Difficult airway prediction", keywords: ["lemon", "difficult airway"], href: "/airway#lemon" }
  );

  return docs;
}

export function filterDocs(docs: SearchDoc[], query: string): SearchDoc[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return docs
    .filter((d) => d.title.toLowerCase().includes(q) || d.keywords.some((k) => k.toLowerCase().includes(q)))
    .slice(0, 20);
}
