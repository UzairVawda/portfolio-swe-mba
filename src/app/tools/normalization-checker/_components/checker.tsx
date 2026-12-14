"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { printElement } from "@/components/tools/export/print";
import { decodeState, shareState, stateFromHash } from "@/components/tools/share/url-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  LIMITS,
  NORMAL_FORMS,
  addColumn,
  addDependency,
  analyze,
  blankTable,
  decompose,
  explain,
  preset,
  presets,
  removeColumn,
  removeDependency,
  tableSchema,
  toggleSide,
  type Table,
} from "@/content/tools/normalization-checker";
import { toolItem } from "@/lib/routes";
import { cn } from "@/lib/utils";

const label = "font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground";
const heading = "text-xl font-medium tracking-tight";
const FIRST = presets[0].id;

const same = (a: Table, b: Table) => JSON.stringify(a) === JSON.stringify(b);

export function Checker() {
  const [table, setTable] = useState<Table>(() => structuredClone(preset(FIRST).table));
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const results = useRef<HTMLDivElement>(null);
  const columnInput = useId();

  const source = presets.find((p) => same(p.table, table)) ?? null;
  const analysis = useMemo(() => analyze(table), [table]);
  const split = useMemo(() => decompose(table), [table]);
  const ready = table.columns.length > 0;

  // Share links carry the table in the URL fragment; ?preset= picks a preset.
  useEffect(() => {
    const encoded = stateFromHash(window.location.hash);
    if (!encoded) {
      const wanted = new URLSearchParams(window.location.search).get("preset");
      const match = wanted === "blank" ? blankTable() : presets.find((p) => p.id === wanted)?.table;
      if (match) queueMicrotask(() => setTable(structuredClone(match)));
      return;
    }
    const decoded = decodeState(encoded, tableSchema);
    queueMicrotask(() => {
      if (decoded.ok) setTable(decoded.value);
      else setNotice({ kind: "error", text: "That share link looks broken or incomplete, so you're seeing the Property example instead." });
    });
  }, []);

  function load(next: Table) {
    setTable(structuredClone(next));
    setNotice(null);
    window.history.replaceState(null, "", window.location.pathname);
  }

  function commitColumn() {
    setTable((t) => addColumn(t, draft));
    setDraft("");
  }

  async function share() {
    const copied = await shareState(table);
    setNotice({ kind: "info", text: copied ? "Link copied. Anyone who opens it sees this exact table." : "Your link is in the address bar. Copy it from there." });
  }

  return (
    <div className="flex flex-col gap-10" data-testid="normalization-checker">
      {/* Presets */}
      <div className="flex flex-col gap-4" data-print-hide>
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <Button
              key={p.id}
              variant={source?.id === p.id ? "default" : "outline"}
              aria-pressed={source?.id === p.id}
              data-testid={`nc-preset-${p.id}`}
              onClick={() => load(p.table)}
            >
              {p.label}
            </Button>
          ))}
          <Button
            variant={same(table, blankTable()) ? "default" : "outline"}
            aria-pressed={same(table, blankTable())}
            data-testid="nc-preset-blank"
            onClick={() => load(blankTable())}
          >
            Start blank
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          {source ? source.note : "Your table."} Everything runs in your browser; nothing you type is sent anywhere.
          {source && (source.id === "property" || source.id === "unit") && (
            <>
              {" "}
              <Link href={toolItem("affordable-housing-db")} className="text-signal underline-offset-4 hover:underline">
                See it in our housing database →
              </Link>
            </>
          )}
        </p>
        {notice && (
          <p role={notice.kind === "error" ? "alert" : "status"} data-testid="nc-notice" className={notice.kind === "error" ? "text-destructive" : "text-signal"}>
            {notice.text}
          </p>
        )}
      </div>

      {/* Input */}
      <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" data-print-hide>
        <section className="flex flex-col gap-4" aria-labelledby="nc-columns-heading">
          <h3 id="nc-columns-heading" className={heading}>
            1 · Columns
          </h3>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="nc-name" className={label}>
              Table name
            </label>
            <Input
              id="nc-name"
              data-testid="nc-name"
              value={table.name}
              maxLength={LIMITS.nameMax}
              placeholder="e.g. Orders"
              onChange={(e) => setTable((t) => ({ ...t, name: e.target.value }))}
            />
          </div>
          <ul className="flex flex-wrap gap-2" data-testid="nc-columns">
            {table.columns.map((c) => (
              <li key={c} className="flex items-center gap-1 rounded-full border border-rule bg-surface py-1 pl-3 pr-1 font-mono text-sm">
                {c}
                <button
                  type="button"
                  aria-label={`Remove column ${c}`}
                  data-testid={`nc-remove-${c}`}
                  onClick={() => setTable((t) => removeColumn(t, c))}
                  className="rounded-full px-1.5 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              commitColumn();
            }}
          >
            <label htmlFor={columnInput} className="sr-only">
              New column name
            </label>
            <Input
              id={columnInput}
              data-testid="nc-column-input"
              value={draft}
              maxLength={LIMITS.nameMax}
              placeholder={table.columns.length >= LIMITS.maxColumns ? `Up to ${LIMITS.maxColumns} columns` : "Add a column, then Enter"}
              disabled={table.columns.length >= LIMITS.maxColumns}
              onChange={(e) => setDraft(e.target.value)}
            />
            <Button type="submit" variant="outline" data-testid="nc-add-column" disabled={!draft.trim() || table.columns.length >= LIMITS.maxColumns}>
              Add
            </Button>
          </form>
        </section>

        <section className="flex flex-col gap-4" aria-labelledby="nc-deps-heading">
          <div className="flex flex-col gap-1">
            <h3 id="nc-deps-heading" className={heading}>
              2 · What determines what?
            </h3>
            <p className="text-sm text-muted-foreground">
              Each row reads “knowing the left side tells you the right side.” Tap columns to add them to a side.
            </p>
          </div>
          {!ready && <p className="text-sm text-muted-foreground">Add a column first.</p>}
          <ol className="flex flex-col gap-3">
            {table.deps.map((d, i) => (
              <li key={i} className="flex flex-col gap-3 rounded-2xl border border-rule p-4" data-testid="nc-dep">
                <div className="flex items-center justify-between gap-2">
                  <span className={label}>Dependency {i + 1}</span>
                  <button
                    type="button"
                    data-testid={`nc-remove-dep-${i}`}
                    onClick={() => setTable((t) => removeDependency(t, i))}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
                  <SidePicker
                    legend="Knowing"
                    columns={table.columns}
                    selected={d.lhs}
                    testId={`nc-lhs-${i}`}
                    onToggle={(c) => setTable((t) => toggleSide(t, i, "lhs", c))}
                  />
                  <span aria-hidden className="-my-1 font-mono text-signal sm:my-0 sm:pt-7 sm:text-center">
                    <span className="sm:hidden">↓</span>
                    <span className="hidden sm:inline">→</span>
                  </span>
                  <SidePicker
                    legend="tells you"
                    columns={table.columns.filter((c) => !d.lhs.includes(c))}
                    selected={d.rhs}
                    testId={`nc-rhs-${i}`}
                    onToggle={(c) => setTable((t) => toggleSide(t, i, "rhs", c))}
                  />
                </div>
              </li>
            ))}
          </ol>
          <Button
            variant="outline"
            className="w-fit"
            data-testid="nc-add-dep"
            disabled={!ready || table.deps.length >= LIMITS.maxDeps}
            onClick={() => setTable(addDependency)}
          >
            + Add dependency
          </Button>
        </section>
      </div>

      {/* Results */}
      {ready && (
        <div ref={results} className="flex flex-col gap-10" data-testid="nc-results">
          <header className="flex flex-wrap items-end justify-between gap-4 border-t border-rule pt-8">
            <div className="flex flex-col gap-2">
              <p className={label}>Result · {table.name.trim() || "Your table"}</p>
              <h3 className="text-3xl font-medium tracking-tight" data-testid="nc-form">
                {analysis.form === "BCNF" ? "In BCNF" : `Highest normal form: ${analysis.form}`}
              </h3>
            </div>
            <div className="flex flex-wrap gap-2" data-print-hide>
              <Button variant="outline" size="sm" data-testid="nc-share" onClick={share}>
                Copy share link
              </Button>
              <Button variant="outline" size="sm" data-testid="nc-pdf" onClick={() => results.current && printElement(results.current)}>
                Result as PDF
              </Button>
            </div>
          </header>

          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Normal forms" data-testid="nc-ladder">
            {NORMAL_FORMS.map((nf) => {
              const met = NORMAL_FORMS.indexOf(nf) <= NORMAL_FORMS.indexOf(analysis.form);
              return (
                <li
                  key={nf}
                  data-met={met}
                  className={cn("flex flex-col gap-1 rounded-2xl border p-4", met ? "border-signal bg-tint" : "border-rule")}
                >
                  <span className="font-mono text-sm">{nf}</span>
                  <span className={cn("text-sm", met ? "text-signal" : "text-muted-foreground")}>
                    {met ? "✓ Meets" : "✗ Fails"}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="-mt-6 text-xs text-muted-foreground">1NF is assumed: the checker can&apos;t see whether each value is a single, atomic value.</p>

          <div className="grid gap-10 lg:grid-cols-2">
            <section className="flex flex-col gap-3" aria-labelledby="nc-keys-heading">
              <h4 id="nc-keys-heading" className={heading}>
                Candidate keys
              </h4>
              <ul className="flex flex-wrap gap-2" data-testid="nc-keys">
                {analysis.keys.map((k) => (
                  <li key={k.join()} className="rounded-full border border-signal px-3 py-1 font-mono text-sm text-signal">
                    {k.length > 1 ? `{${k.join(", ")}}` : k[0]}
                  </li>
                ))}
              </ul>
              {table.deps.length === 0 && (
                <p className="text-sm text-muted-foreground">With no dependencies stated, only all the columns together identify a row.</p>
              )}
              {analysis.severalKeysButFine && (
                <p className="text-sm leading-relaxed" data-testid="nc-several-keys">
                  More than one candidate key is fine. A second key is not a reason to split the table; what matters is that every determinant is a key, and here each one is.
                </p>
              )}
            </section>

            <section className="flex flex-col gap-3" aria-labelledby="nc-violations-heading">
              <h4 id="nc-violations-heading" className={heading}>
                What breaks it
              </h4>
              {analysis.violations.length === 0 ? (
                <p className="text-sm text-muted-foreground" data-testid="nc-no-violations">
                  Nothing. Every column depends on a key, the whole key, and nothing but a key.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {analysis.violations.map((v) => (
                    <li key={`${v.kind}:${v.lhs.join()}:${v.rhs.join()}`} className="flex flex-col gap-1.5 rounded-2xl border border-rule p-4" data-testid="nc-violation" data-kind={v.kind}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-destructive px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.12em] text-destructive">
                          Breaks {v.breaks}
                        </span>
                        <code className="font-mono text-sm">
                          {v.lhs.join(", ")} → {v.rhs.join(", ")}
                        </code>
                      </div>
                      <p className="text-sm leading-relaxed text-muted-foreground">{explain(v)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          {split.steps.length > 0 && (
            <section className="flex flex-col gap-4" aria-labelledby="nc-split-heading" data-testid="nc-split">
              <div className="flex flex-col gap-1">
                <h4 id="nc-split-heading" className={heading}>
                  Split into BCNF
                </h4>
                <ol className="flex flex-col gap-1 text-sm text-muted-foreground">
                  {split.steps.map((s, i) => (
                    <li key={i}>
                      {i + 1}. {s.on.join(", ")} decides {s.determines.join(", ")} but isn&apos;t a key of ({s.from.join(", ")}), so it moves to its own table.
                    </li>
                  ))}
                </ol>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {split.tables.map((r, i) => (
                  <li key={r.columns.join()} className="flex flex-col gap-2 rounded-2xl border border-rule bg-surface p-4" data-testid="nc-split-table">
                    <span className={label}>Table {i + 1}</span>
                    <ul className="flex flex-col gap-0.5 font-mono text-sm">
                      {r.columns.map((c) => (
                        <li key={c} className={cn(r.keys[0]?.includes(c) && "font-semibold text-signal")}>
                          {c}
                          {r.keys[0]?.includes(c) && <span className="text-xs font-normal text-muted-foreground"> · key</span>}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
              {split.lost.length > 0 && (
                <div className="flex flex-col gap-1.5 border-l-2 border-destructive pl-4" data-testid="nc-lost">
                  <p className="text-sm font-medium">The trade-off</p>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    After the split, no single table can enforce{" "}
                    {split.lost.map((d, i) => (
                      <span key={i}>
                        {i > 0 && "; "}
                        <code className="font-mono">
                          {d.lhs.join(", ")} → {d.rhs.join(", ")}
                        </code>
                      </span>
                    ))}
                    . Keeping it means a check across tables in application code, or stopping at 3NF and accepting some repetition.
                  </p>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

function SidePicker({
  legend,
  columns,
  selected,
  testId,
  onToggle,
}: {
  legend: string;
  columns: string[];
  selected: string[];
  testId: string;
  onToggle: (column: string) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-2" data-testid={testId}>
      <legend className={cn(label, "mb-2")}>{legend}</legend>
      <div className="flex flex-wrap gap-1.5">
        {columns.map((c) => {
          const on = selected.includes(c);
          return (
            <button
              key={c}
              type="button"
              aria-pressed={on}
              data-column={c}
              onClick={() => onToggle(c)}
              className={cn(
                "rounded-full border px-2.5 py-1 font-mono text-xs transition-colors focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none",
                on ? "border-signal bg-signal text-background" : "border-rule text-muted-foreground hover:border-signal hover:text-foreground",
              )}
            >
              {on && <span aria-hidden>✓ </span>}
              {c}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
