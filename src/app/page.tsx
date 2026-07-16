"use client";

import * as React from "react";
import Link from "next/link";
import { Pill, Calculator, Wind, Siren, ListChecks, NotebookPen, ArrowRight, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DisclaimerBanner } from "@/components/shared/disclaimer-banner";
import { VitalsTrace } from "@/components/shared/vitals-trace";
import { getFavorites } from "@/lib/db";
import type { FavoriteRecord } from "@/lib/types";

const MODULES = [
  { href: "/drugs", label: "Drug Handbook", icon: Pill, desc: "Searchable drug cards with dosing, kinetics, and safety data." },
  { href: "/calculators", label: "Calculators", icon: Calculator, desc: "Dosing weights, fluids, infusions, and risk scores." },
  { href: "/airway", label: "Airway", icon: Wind, desc: "Assessment tools, tube sizing, and difficult airway reference." },
  { href: "/crisis", label: "Crisis Management", icon: Siren, desc: "Step-by-step algorithms for perioperative emergencies." },
  { href: "/checklists", label: "Protocols & Checklists", icon: ListChecks, desc: "Searchable protocol library and interactive checklists." },
  { href: "/notes", label: "Notes & Favorites", icon: NotebookPen, desc: "Your saved items and personal notes, stored on this device." },
];

export default function DashboardPage() {
  const [favorites, setFavorites] = React.useState<FavoriteRecord[]>([]);

  React.useEffect(() => {
    getFavorites().then(setFavorites).catch(() => {});
  }, []);

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl glass-card p-6 md:p-10">
        <VitalsTrace className="absolute inset-x-0 top-0 h-16 opacity-70" />
        <div className="relative pt-6 space-y-4">
          <p className="text-xs font-mono uppercase tracking-widest text-primary">Offline-first · installs like an app</p>
          <h1 className="font-display text-2xl md:text-4xl font-semibold tracking-tight max-w-2xl">
            Everything you reach for on call, in one place.
          </h1>
          <p className="text-muted-foreground max-w-xl text-sm md:text-base">
            Drug doses, crisis algorithms, dosing calculators, and checklists — built to work with a bad
            wifi signal in the OT complex, and to say clearly when a fact still needs your consultant&apos;s sign-off.
          </p>
        </div>
      </section>

      <DisclaimerBanner />

      <section>
        <h2 className="font-display text-lg font-semibold mb-3">Modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULES.map((m) => (
            <Link key={m.href} href={m.href}>
              <Card className="h-full transition-transform hover:-translate-y-0.5 hover:shadow-md">
                <CardHeader className="flex-row items-start justify-between space-y-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <m.icon className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent className="space-y-1 -mt-2">
                  <CardTitle>{m.label}</CardTitle>
                  <CardDescription>{m.desc}</CardDescription>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {favorites.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-semibold mb-3 flex items-center gap-2">
            <Star className="h-4 w-4 text-primary" /> Your favorites
          </h2>
          <div className="flex flex-wrap gap-2">
            {favorites.map((f) => (
              <span key={f.id} className="rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs">
                {f.kind}: {f.refId}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
