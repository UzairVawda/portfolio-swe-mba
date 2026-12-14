"use client";

import { useState } from "react";

import { normalization } from "@/content/tools/affordable-housing-db";
import { cn } from "@/lib/utils";

const label = "font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground";

export function NormalizationStepper() {
  const [index, setIndex] = useState(0);
  const step = normalization[index];

  return (
    <div className="flex flex-col gap-6" data-testid="normalization">
      <ol className="flex flex-wrap gap-2" aria-label="Normal forms">
        {normalization.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              aria-current={i === index ? "step" : undefined}
              data-testid="nf-step"
              onClick={() => setIndex(i)}
              className={cn(
                "rounded-full border px-4 py-1.5 font-mono text-xs uppercase tracking-[0.12em] outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                i === index ? "border-signal bg-primary text-primary-foreground" : "border-rule text-muted-foreground hover:text-foreground",
              )}
            >
              {i + 1}. {s.label}
            </button>
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-5" data-testid="nf-panel">
        <div className="flex flex-col gap-1">
          <h3 className="text-xl font-medium">{step.label}</h3>
          <p className="leading-relaxed text-muted-foreground">{step.rule}</p>
        </div>

        <div className="flex flex-col gap-2">
          <p className={label}>Functional dependencies</p>
          <ul className="flex flex-col gap-1 font-mono text-sm">
            {step.fds.map((fd) => (
              <li key={fd}>{fd}</li>
            ))}
          </ul>
        </div>

        <div className="grid gap-4 xl:grid-cols-2">
          {step.tables.map((t) => (
            <div key={t.name} className="flex flex-col gap-2">
              <p className={label}>{t.name}</p>
              <div className="overflow-x-auto rounded-xl border border-rule">
                <table className="w-full text-left font-mono text-xs">
                  <thead>
                    <tr className="bg-muted/50">
                      {t.columns.map((c) => (
                        <th key={c} scope="col" className="px-3 py-2 font-medium">{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {t.rows.map((row, r) => (
                      <tr key={r} className="border-t border-rule">
                        {row.map((cell, c) => {
                          const flagged = t.highlight?.includes(`${r}:${c}`);
                          return (
                            <td key={c} className={cn("px-3 py-1.5", flagged && "bg-signal/10 font-semibold text-signal")}>
                              {flagged ? <span className="sr-only">Flagged: </span> : null}
                              {cell ?? "NULL"}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {t.note ? <p className="text-sm leading-relaxed text-muted-foreground">{t.note}</p> : null}
            </div>
          ))}
        </div>

        <p className="leading-relaxed"><span className="font-medium">Change made:</span> {step.change}</p>
        {step.lesson ? (
          <p className="border-l-2 border-signal pl-4 leading-relaxed" data-testid="nf-lesson">
            <span className={cn(label, "text-signal")}>Lesson from our project · </span>
            {step.lesson}
          </p>
        ) : null}

        <div className="flex gap-3">
          <button type="button" disabled={index === 0} onClick={() => setIndex(index - 1)} className="rounded-full border border-rule px-4 py-1.5 text-sm disabled:opacity-40">
            ← Back
          </button>
          <button type="button" data-testid="nf-next" disabled={index === normalization.length - 1} onClick={() => setIndex(index + 1)} className="rounded-full bg-primary px-4 py-1.5 text-sm text-primary-foreground disabled:opacity-40">
            Next form →
          </button>
        </div>
        <p className="text-xs text-muted-foreground">Sample rows are illustrative, drawn from the made-up data.</p>
      </div>
    </div>
  );
}
