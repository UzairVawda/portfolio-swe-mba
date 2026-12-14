"use client";

import dynamic from "next/dynamic";
import { useId, useState } from "react";

import { mysqlNotes } from "@/content/tools/affordable-housing-db";
import { cn } from "@/lib/utils";

import { Erd } from "./erd";
import { NormalizationStepper } from "./normalization-stepper";

// sql.js and the seed load only when the Ask tab is first opened.
const AskPanel = dynamic(() => import("./ask-panel").then((m) => m.AskPanel), {
  ssr: false,
  loading: () => <p className="text-muted-foreground">Loading SQLite in your browser…</p>,
});

const TABS = [
  { id: "design", label: "1 · Design" },
  { id: "normalize", label: "2 · Normalization" },
  { id: "ask", label: "3 · Ask the database" },
] as const;

type Tab = (typeof TABS)[number]["id"];

export function HousingExplorer() {
  const [tab, setTab] = useState<Tab>("design");
  const base = useId();

  function onKey(e: React.KeyboardEvent) {
    const i = TABS.findIndex((t) => t.id === tab);
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = TABS[(i + d + TABS.length) % TABS.length].id;
    setTab(next);
    document.getElementById(`${base}-${next}`)?.focus();
  }

  return (
    <div className="flex flex-col gap-8" data-testid="housing-explorer">
      <div role="tablist" aria-label="Explorer" onKeyDown={onKey} className="flex flex-wrap gap-1 border-b border-rule">
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`${base}-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`${base}-panel`}
            tabIndex={tab === t.id ? 0 : -1}
            data-testid={`tab-${t.id}`}
            onClick={() => setTab(t.id)}
            className={cn(
              "-mb-px border-b-2 px-4 py-2.5 text-sm outline-none focus-visible:bg-muted",
              tab === t.id ? "border-signal font-medium" : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-${tab}`}>
        {tab === "design" ? <Erd /> : tab === "normalize" ? <NormalizationStepper /> : <AskPanel />}
      </div>

      <details className="text-sm text-muted-foreground">
        <summary className="cursor-pointer font-mono text-xs uppercase tracking-[0.16em]">How it&apos;s built</summary>
        <div className="mt-3 flex max-w-3xl flex-col gap-2 leading-relaxed">
          <p>
            The class built this in MySQL. Here it runs as SQLite compiled to WebAssembly (sql.js), entirely in your
            browser. What changed in the translation:
          </p>
          <ul className="list-disc pl-5">
            {mysqlNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          <p>The diagram is plain SVG drawn from the same schema data the tests check against the database.</p>
        </div>
      </details>
    </div>
  );
}
