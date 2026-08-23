"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  Clock3,
  ExternalLink,
  HeartPulse,
  Layers3,
  ListChecks,
  Pill,
  Search,
  Siren,
  Sparkles,
  Star,
  Stethoscope,
  Target,
  Wind,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllDrugs, getAllCrisisAlgorithms, getAllProtocols } from "@/lib/data";
import { getFavorites, getRecent, getCases } from "@/lib/db";
import { CALCULATOR_REGISTRY } from "@/lib/calculator-registry";
import type { Drug, CrisisAlgorithm, Protocol, FavoriteRecord, CaseRecord } from "@/lib/types";

const quickTools = [
  { href: "/drugs", label: "Drug handbook", description: "Doses, kinetics & cautions", icon: Pill, tone: "teal" },
  { href: "/calculators", label: "Calculators", description: "Weight, fluids & risk", icon: Calculator, tone: "amber" },
  { href: "/airway", label: "Airway", description: "Plans, sizes & rescue", icon: Wind, tone: "blue" },
  { href: "/icu", label: "ICU", description: "Ventilation & critical care", icon: HeartPulse, tone: "violet" },
  { href: "/regional", label: "Regional", description: "Blocks & local anaesthesia", icon: Target, tone: "rose" },
];

const toneClasses: Record<string, string> = {
  teal: "bg-teal-500/10 text-teal-700 dark:text-teal-300 ring-teal-500/20",
  amber: "bg-amber-500/10 text-amber-700 dark:text-amber-300 ring-amber-500/20",
  blue: "bg-sky-500/10 text-sky-700 dark:text-sky-300 ring-sky-500/20",
  violet: "bg-violet-500/10 text-violet-700 dark:text-violet-300 ring-violet-500/20",
  rose: "bg-rose-500/10 text-rose-700 dark:text-rose-300 ring-rose-500/20",
};

function labelForRecent(kind: string, refId: string, drugs: Drug[]): string {
  if (kind === "drug") return drugs.find((d) => d.id === refId)?.genericName ?? refId;
  const calc = CALCULATOR_REGISTRY.find((c) => c.id === refId);
  if (kind === "calculator" && calc) return calc.title;
  return refId;
}

function EmptyState({ children, icon: Icon }: { children: React.ReactNode; icon: React.ElementType }) {
  return (
    <div className="flex min-h-28 flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-background/40 px-4 text-center">
      <Icon className="mb-2 h-4 w-4 text-muted-foreground/70" />
      <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}

export default function DashboardPage() {
  const [crises, setCrises] = React.useState<CrisisAlgorithm[]>([]);
  const [favs, setFavs] = React.useState<FavoriteRecord[]>([]);
  const [recent, setRecent] = React.useState<Array<{ kind: string; refId: string }>>([]);
  const [cases, setCases] = React.useState<CaseRecord[]>([]);
  const [drugs, setDrugs] = React.useState<Drug[]>([]);
  const [protocols, setProtocols] = React.useState<Protocol[]>([]);

  React.useEffect(() => {
    Promise.all([
      getAllCrisisAlgorithms(),
      getAllDrugs(),
      getAllProtocols(),
      getFavorites(),
      getRecent(),
      getCases(),
    ]).then(([c, d, p, f, r, cs]) => {
      setCrises(c);
      setDrugs(d);
      setProtocols(p);
      setFavs(f);
      setRecent(r);
      setCases(cs);
    });
  }, []);

  const quickCrisis = crises.slice(0, 6);
  const recentDrugs = recent.filter((r) => r.kind === "drug").slice(0, 4);
  const recentCalcs = recent.filter((r) => r.kind === "calculator").slice(0, 4);
  const topProtocols = protocols.slice(0, 3);
  const currentCase = cases[0];

  return (
    <div className="space-y-8 pb-8">
      <section className="relative overflow-hidden rounded-[2rem] bg-[#0b2025] px-6 py-7 text-white shadow-[0_20px_60px_-24px_rgba(7,39,45,0.7)] md:px-9 md:py-9">
        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full bg-teal-400/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-32 w-80 rounded-full bg-cyan-300/10 blur-3xl" />
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-200/80">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1"><Activity className="h-3 w-3" /> OR command center</span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-white/60"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Local-first</span>
            </div>
            <h1 className="max-w-xl text-3xl font-semibold tracking-[-0.04em] text-white md:text-4xl">Everything you need, one calm screen at a time.</h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300">Rapid case support for the moments that matter. Search a drug, run a calculation, or step into an emergency algorithm in seconds.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href="/case"><Button className="h-11 gap-2 rounded-xl bg-white px-4 text-[#0b2025] shadow-none hover:bg-teal-50"><Stethoscope className="h-4 w-4" /> Start case mode</Button></Link>
            <Link href="/drugs"><Button variant="outline" className="h-11 gap-2 rounded-xl border-white/20 bg-white/5 px-4 text-white hover:bg-white/10 hover:text-white"><Search className="h-4 w-4" /> Browse handbook</Button></Link>
          </div>
        </div>
        <div className="relative mt-8 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:grid-cols-4">
          <div><p className="clinical-value text-2xl font-medium text-white">{drugs.length || "—"}</p><p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-slate-400">Drug references</p></div>
          <div><p className="clinical-value text-2xl font-medium text-white">{crises.length || "—"}</p><p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-slate-400">Crisis algorithms</p></div>
          <div><p className="clinical-value text-2xl font-medium text-white">{CALCULATOR_REGISTRY.length}</p><p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-slate-400">Calculators</p></div>
          <div><p className="clinical-value text-2xl font-medium text-white">{favs.length || "0"}</p><p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-slate-400">Saved items</p></div>
        </div>
      </section>

      {currentCase && (
        <Link href="/case" className="group block">
          <div className="flex items-center gap-4 rounded-2xl border border-teal-500/20 bg-teal-500/[0.06] px-4 py-3.5 transition-colors hover:bg-teal-500/[0.1] md:px-5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-300"><Activity className="h-4 w-4" /></span>
            <div className="min-w-0 flex-1"><p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">Current case</p><p className="truncate text-sm font-semibold">{currentCase.label ?? `${currentCase.input.ageYears}${currentCase.input.sex === "male" ? "M" : "F"} · ${currentCase.input.asa}`}</p></div>
            <span className="hidden items-center gap-1 text-xs font-semibold text-primary sm:flex">Resume case <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></span>
          </div>
        </Link>
      )}

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4"><div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-critical">Time-critical</p><h2 className="mt-1 text-xl font-semibold tracking-tight">Emergency algorithms</h2></div><Link href="/crisis" className="hidden items-center gap-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground sm:flex">View all <ArrowUpRight className="h-3.5 w-3.5" /></Link></div>
        <div className="overflow-hidden rounded-[1.5rem] bg-[#3a1720] p-3 text-white shadow-[0_18px_50px_-25px_rgba(122,24,47,0.75)] md:p-4">
          <div className="mb-3 flex items-center gap-3 px-2 py-1"><div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-300/10 text-rose-200"><Siren className="h-4 w-4" /></div><p className="text-xs text-rose-100/70">Step-by-step guidance with timers when every second counts.</p></div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {quickCrisis.map((c) => <Link key={c.id} href={`/crisis#${c.id}`} className="group flex min-h-[68px] items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.06] px-4 py-3 transition-all hover:-translate-y-0.5 hover:border-rose-200/40 hover:bg-white/10"><span className="flex items-center gap-2.5 text-sm font-medium leading-snug text-rose-50"><span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-300 shadow-[0_0_12px_rgba(253,164,175,0.8)]" />{c.title}</span><ArrowUpRight className="h-4 w-4 shrink-0 text-rose-200/50 transition-colors group-hover:text-rose-100" /></Link>)}
            {quickCrisis.length === 0 && <p className="col-span-full px-3 py-4 text-sm text-rose-100/70">No emergency algorithms loaded.</p>}
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between"><div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">Quick access</p><h2 className="mt-1 text-xl font-semibold tracking-tight">Your most useful tools</h2></div><span className="hidden text-xs text-muted-foreground sm:block">Built for one-handed scanning</span></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {quickTools.map((tool) => { const Icon = tool.icon; return <Link key={tool.href} href={tool.href} className="group rounded-2xl border border-border/70 bg-card p-4 shadow-[0_8px_24px_-20px_rgba(8,45,53,0.6)] transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_16px_30px_-18px_rgba(8,95,99,0.35)]"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${toneClasses[tool.tone]}`}><Icon className="h-5 w-5" /></span><div className="mt-4 flex items-start justify-between gap-2"><div><p className="text-sm font-semibold">{tool.label}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{tool.description}</p></div><ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" /></div></Link>; })}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[1.5rem] border border-border/70 bg-card p-5 shadow-[0_8px_24px_-20px_rgba(8,45,53,0.6)] md:p-6">
          <div className="mb-5 flex items-start justify-between"><div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Workspace</p><h2 className="mt-1 text-lg font-semibold tracking-tight">Recent activity</h2></div><Clock3 className="h-5 w-5 text-muted-foreground/60" /></div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><div className="mb-3 flex items-center gap-2 text-xs font-semibold"><Pill className="h-3.5 w-3.5 text-primary" /> Drug lookups</div>{recentDrugs.length === 0 ? <EmptyState icon={Pill}>Open a drug reference to see it appear here.</EmptyState> : <div className="space-y-2">{recentDrugs.map((r, i) => <Link key={`${r.refId}-${i}`} href={`/drugs#${r.refId}`} className="flex items-center gap-3 rounded-xl bg-secondary/50 px-3 py-2.5 text-sm transition-colors hover:bg-secondary"><span className="clinical-value text-[10px] text-muted-foreground">0{i + 1}</span><span className="min-w-0 flex-1 truncate font-medium">{labelForRecent(r.kind, r.refId, drugs)}</span><ExternalLink className="h-3.5 w-3.5 text-muted-foreground/50" /></Link>)}</div>}<Link href="/drugs"><Button variant="outline" size="sm" className="mt-3 w-full rounded-xl">Open drug handbook</Button></Link></div>
            <div><div className="mb-3 flex items-center gap-2 text-xs font-semibold"><Calculator className="h-3.5 w-3.5 text-primary" /> Calculations</div>{recentCalcs.length === 0 ? <EmptyState icon={Calculator}>Run a calculation to build your recent list.</EmptyState> : <div className="space-y-2">{recentCalcs.map((r, i) => { const calc = CALCULATOR_REGISTRY.find((c) => c.id === r.refId); return <Link key={`${r.refId}-${i}`} href={`/calculators#${r.refId}`} className="flex items-center gap-3 rounded-xl bg-secondary/50 px-3 py-2.5 text-sm transition-colors hover:bg-secondary"><span className="clinical-value text-[10px] text-muted-foreground">0{i + 1}</span><span className="min-w-0 flex-1 truncate font-medium">{calc?.title ?? r.refId}</span><ExternalLink className="h-3.5 w-3.5 text-muted-foreground/50" /></Link>; })}</div>}<Link href="/calculators"><Button variant="outline" size="sm" className="mt-3 w-full rounded-xl">Open calculators</Button></Link></div>
          </div>
        </section>

        <section className="rounded-[1.5rem] border border-border/70 bg-card p-5 shadow-[0_8px_24px_-20px_rgba(8,45,53,0.6)] md:p-6">
          <div className="mb-5 flex items-start justify-between"><div><p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Reference shelf</p><h2 className="mt-1 text-lg font-semibold tracking-tight">Today&apos;s protocols</h2></div><ListChecks className="h-5 w-5 text-muted-foreground/60" /></div>
          {topProtocols.length === 0 ? <EmptyState icon={ListChecks}>Protocols will appear here once the reference library is available.</EmptyState> : <div className="space-y-2">{topProtocols.map((p) => <Link key={p.id} href={`/checklists#${p.id}`} className="group flex items-center gap-3 rounded-xl border border-border/60 px-3.5 py-3 transition-colors hover:bg-secondary/60"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><CheckCircle2 className="h-4 w-4" /></span><span className="min-w-0 flex-1"><span className="block text-sm font-medium leading-snug">{p.title}</span><span className="mt-0.5 block text-[11px] text-muted-foreground">{p.category}</span></span><ArrowUpRight className="h-4 w-4 text-muted-foreground/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>)}</div>}
          <Link href="/checklists"><Button variant="outline" size="sm" className="mt-4 w-full rounded-xl">Browse all protocols</Button></Link>
        </section>
      </div>

      <section className="flex flex-col gap-3 rounded-2xl border border-dashed border-border/70 bg-secondary/30 px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-5"><div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /><span>Keep your highest-signal references close with favorites.</span></div><Link href="/notes" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">Manage favorites <ArrowUpRight className="h-3.5 w-3.5" /></Link></section>
    </div>
  );
}
