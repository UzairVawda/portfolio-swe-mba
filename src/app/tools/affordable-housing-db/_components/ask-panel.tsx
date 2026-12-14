"use client";

import type { Database } from "sql.js";
import { useEffect, useRef, useState } from "react";

import { downloadCsv } from "@/components/tools/export/export";
import { AS_OF, integrityDemo, presets } from "@/content/tools/affordable-housing-db";
import { cn } from "@/lib/utils";

import { openDatabase, run, type Result } from "./engine";

const label = "font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground";

type Outcome =
  | { kind: "rows"; title: string; sql: string; result: Result }
  | { kind: "error"; title: string; sql: string; message: string; explanation?: string }
  | { kind: "ok"; title: string; sql: string };

export function AskPanel() {
  const db = useRef<Database | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [freeSql, setFreeSql] = useState("SELECT Borough, COUNT(*) AS Properties\nFROM Property\nGROUP BY Borough;");

  function execute(title: string, sql: string, explanation?: string) {
    if (!db.current) return;
    try {
      const result = run(db.current, sql);
      setOutcome(result.columns.length ? { kind: "rows", title, sql, result } : { kind: "ok", title, sql });
    } catch (error) {
      setOutcome({ kind: "error", title, sql, message: (error as Error).message, explanation });
    }
  }

  useEffect(() => {
    let alive = true;
    openDatabase()
      .then((opened) => {
        if (!alive) return opened.close();
        db.current = opened;
        setStatus("ready");
        const first = presets[0];
        setActivePreset(first.id);
        const result = run(opened, first.sql);
        setOutcome({ kind: "rows", title: first.question, sql: first.sql, result });
      })
      .catch(() => alive && setStatus("failed"));
    return () => {
      alive = false;
      db.current?.close();
      db.current = null;
    };
  }, []);

  async function reset() {
    db.current?.close();
    db.current = await openDatabase();
    setOutcome({ kind: "ok", title: "Reset", sql: "-- Sample data restored." });
  }

  if (status === "failed") {
    return <p role="alert">The database couldn&apos;t load in this browser. Everything else on the page still works.</p>;
  }
  if (status === "loading") {
    return <p className="text-muted-foreground" data-testid="ask-loading">Loading SQLite in your browser…</p>;
  }

  return (
    <div className="flex flex-col gap-6" data-testid="ask">
      <p className="text-sm leading-relaxed text-muted-foreground">
        A real SQLite database running in your browser. Nothing you type leaves this page. The data is made up, and
        &ldquo;today&rdquo; is fixed at {AS_OF} so the answers don&apos;t drift.
      </p>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Questions">
        {presets.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={activePreset === p.id}
            data-testid={`preset-${p.id}`}
            onClick={() => {
              setActivePreset(p.id);
              execute(p.question, p.sql);
            }}
            className={cn(
              "rounded-full border px-4 py-1.5 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              activePreset === p.id ? "border-signal bg-primary text-primary-foreground" : "border-rule hover:border-rule-strong",
            )}
          >
            {p.question}
          </button>
        ))}
        <button
          type="button"
          data-testid="integrity-demo"
          onClick={() => {
            setActivePreset(null);
            execute(integrityDemo.label, integrityDemo.sql, integrityDemo.explanation);
          }}
          className="rounded-full border border-dashed border-rule-strong px-4 py-1.5 text-sm outline-none hover:border-signal focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {integrityDemo.label}
        </button>
      </div>

      {outcome ? <OutcomeView outcome={outcome} /> : null}

      <details className="flex flex-col gap-3 rounded-2xl border border-rule p-5">
        <summary className="cursor-pointer font-medium">Write your own SQL</summary>
        <div className="mt-4 flex flex-col gap-3">
          <label htmlFor="free-sql" className={label}>Query</label>
          <textarea
            id="free-sql"
            data-testid="free-sql"
            value={freeSql}
            onChange={(e) => setFreeSql(e.target.value)}
            spellCheck={false}
            rows={6}
            className="rounded-xl border border-rule bg-background p-3 font-mono text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <div className="flex gap-3">
            <button type="button" data-testid="free-run" onClick={() => { setActivePreset(null); execute("Your query", freeSql); }} className="rounded-full bg-primary px-4 py-1.5 text-sm text-primary-foreground">
              Run
            </button>
            <button type="button" data-testid="reset" onClick={reset} className="rounded-full border border-rule px-4 py-1.5 text-sm">
              Reset sample data
            </button>
          </div>
          <p className="text-xs text-muted-foreground">Inserts, updates and deletes only touch your in-memory copy. Reset restores the original.</p>
        </div>
      </details>
    </div>
  );
}

function OutcomeView({ outcome }: { outcome: Outcome }) {
  const preset = presets.find((p) => p.question === outcome.title);
  return (
    <div className="flex flex-col gap-4" data-testid="ask-result" aria-live="polite">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h3 className="text-lg font-medium">{outcome.title}</h3>
        {preset ? <span className={label}>{preset.shows}</span> : null}
      </div>
      <pre className="overflow-x-auto rounded-xl bg-muted/60 p-4 font-mono text-xs leading-relaxed" data-testid="ask-sql">{outcome.sql}</pre>

      {outcome.kind === "error" ? (
        <div role="alert" data-testid="ask-error" className="rounded-xl border border-destructive/50 p-4">
          <p className="font-mono text-sm text-destructive">Error: {outcome.message}</p>
          {outcome.explanation ? <p className="mt-2 text-sm leading-relaxed">{outcome.explanation}</p> : null}
        </div>
      ) : outcome.kind === "ok" ? (
        <p className="text-sm text-muted-foreground">Done. No rows to show.</p>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" data-testid="ask-count">
              {outcome.result.rows.length} {outcome.result.rows.length === 1 ? "row" : "rows"}
            </p>
            <button
              type="button"
              data-testid="csv-export"
              onClick={() => downloadCsv(outcome.result.columns, outcome.result.rows, "affordable-housing-query.csv")}
              className="rounded-full border border-rule px-4 py-1.5 text-sm hover:border-rule-strong"
            >
              Download CSV
            </button>
          </div>
          <div className="max-h-96 overflow-auto rounded-xl border border-rule">
            <table className="w-full text-left text-sm" data-testid="ask-table">
              <thead className="sticky top-0 bg-card">
                <tr>
                  {outcome.result.columns.map((c) => (
                    <th key={c} scope="col" className="px-3 py-2 font-mono text-xs font-medium">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {outcome.result.rows.map((row, r) => (
                  <tr key={r} className="border-t border-rule">
                    {row.map((cell, c) => (
                      <td key={c} className="whitespace-nowrap px-3 py-1.5">{cell === null ? <span className="text-muted-foreground">NULL</span> : String(cell)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
