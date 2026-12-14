"use client";

import { useId, useState } from "react";

import type { Source, Step } from "@/content/tools/nvidia-earnings-narrative";
import { cn } from "@/lib/utils";

const label = "font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground";

/**
 * Two views of one earnings cycle. "Step by step" walks the timeline one
 * event at a time; "Said vs. reported" lays every step out side by side.
 * Arrow keys move between steps, as in any tab list.
 */
export function NarrativeTimeline({ steps }: { steps: Step[] }) {
  const [view, setView] = useState<"steps" | "compare">("steps");
  const [active, setActive] = useState(() => Math.max(0, steps.findIndex((s) => s.mine)));
  const base = useId();
  const step = steps[active];

  function onKey(event: React.KeyboardEvent) {
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!delta) return;
    event.preventDefault();
    const next = (active + delta + steps.length) % steps.length;
    setActive(next);
    document.getElementById(`${base}-tab-${next}`)?.focus();
  }

  return (
    <div className="flex flex-col gap-8" data-testid="nvda-timeline">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-medium tracking-tight sm:text-3xl">One quarter, five moments</h2>
        <div role="group" aria-label="View" className="flex rounded-full border border-rule p-1">
          {(
            [
              ["steps", "Step by step"],
              ["compare", "Said vs. reported"],
            ] as const
          ).map(([value, text]) => (
            <button
              key={value}
              type="button"
              aria-pressed={view === value}
              data-testid={`nvda-view-${value}`}
              onClick={() => setView(value)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none",
                view === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {text}
            </button>
          ))}
        </div>
      </div>

      {view === "steps" ? (
        <div className="grid gap-8 md:grid-cols-[14rem_1fr]">
          <div role="tablist" aria-orientation="vertical" aria-label="Timeline" onKeyDown={onKey} className="flex flex-col border-l border-rule">
            {steps.map((s, i) => (
              <button
                key={s.id}
                id={`${base}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === active}
                aria-controls={`${base}-panel`}
                tabIndex={i === active ? 0 : -1}
                data-testid="nvda-step-tab"
                onClick={() => setActive(i)}
                className={cn(
                  "-ml-px flex flex-col gap-0.5 border-l-2 py-3 pl-4 text-left outline-none transition-colors focus-visible:bg-muted motion-reduce:transition-none",
                  i === active ? "border-signal" : "border-transparent hover:border-rule-strong",
                )}
              >
                <span className={label}>{s.when}</span>
                <span className={cn("font-medium", i !== active && "text-muted-foreground")}>{s.title}</span>
                {s.mine ? <MineBadge /> : null}
              </button>
            ))}
          </div>

          <div
            id={`${base}-panel`}
            role="tabpanel"
            aria-labelledby={`${base}-tab-${active}`}
            data-testid="nvda-step-panel"
            className="flex flex-col gap-6"
          >
            <div className="flex flex-wrap items-baseline gap-3">
              <h3 className="text-xl font-medium">{step.title}</h3>
              <span className={label}>{step.when}</span>
              {step.mine ? <MineBadge /> : null}
            </div>

            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {step.figures.map((f) => (
                <div key={f.label} className="flex flex-col gap-1 rounded-xl border border-rule p-4">
                  <dt className={label}>{f.label}</dt>
                  <dd className="text-2xl font-medium tracking-tight">{f.value}</dd>
                  {f.context ? <dd className="text-xs text-muted-foreground">{f.context}</dd> : null}
                </div>
              ))}
            </dl>

            <div className="grid gap-4 sm:grid-cols-2">
              <Block title="What leadership said">{step.said}</Block>
              <Block title="How the media framed it">{step.reported}</Block>
              <Block title="Market reaction">{step.reaction}</Block>
              <Block title="Our assessment" accent>
                {step.assessment}
              </Block>
            </div>

            <Sources sources={step.sources} />
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto" data-testid="nvda-compare">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
            <caption className="sr-only">What NVIDIA said against what the coverage reported, by step</caption>
            <thead>
              <tr className="border-b border-rule">
                <th scope="col" className={cn(label, "w-48 py-3 pr-4")}>Moment</th>
                <th scope="col" className={cn(label, "py-3 pr-4")}>What leadership said</th>
                <th scope="col" className={cn(label, "py-3")}>What the coverage led with</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((s) => (
                <tr key={s.id} className="border-b border-rule align-top" data-testid="nvda-compare-row">
                  <th scope="row" className="py-4 pr-4 text-left font-medium">
                    <span className={cn(label, "block")}>{s.when}</span>
                    <span className="block">{s.title}</span>
                    {s.mine ? (
                      <span className="mt-1.5 block">
                        <MineBadge />
                      </span>
                    ) : null}
                  </th>
                  <td className="py-4 pr-4 leading-relaxed">{s.said}</td>
                  <td className="py-4 leading-relaxed text-muted-foreground">{s.reported}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function MineBadge() {
  return (
    <span data-testid="nvda-mine" className="mt-1 inline-block w-fit whitespace-nowrap rounded-full border border-signal px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-signal">
      The part I presented
    </span>
  );
}

function Block({ title, children, accent }: { title: string; children: React.ReactNode; accent?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-2 rounded-xl p-4", accent ? "border border-signal/40 bg-signal/5" : "bg-muted/50")}>
      <p className={cn(label, accent && "text-signal")}>{title}</p>
      <p className="leading-relaxed">{children}</p>
    </div>
  );
}

function Sources({ sources }: { sources: Source[] }) {
  return (
    <p className="text-xs text-muted-foreground" data-testid="nvda-sources">
      Sources:{" "}
      {sources.map((s, i) => (
        <span key={s.href}>
          {i ? " · " : ""}
          <a href={s.href} target="_blank" rel="noreferrer noopener" className="underline underline-offset-2 hover:text-foreground">
            {s.label}
          </a>
        </span>
      ))}
    </p>
  );
}
