import type { ReactNode, Ref } from "react";

import {
  CHANGE_TYPES,
  COST_LABELS,
  DECISIONS,
  OWNERS,
  RATINGS,
  RULES,
  evaluate,
  gaps,
  questions,
  type Evaluation,
  type Flag,
  type RuleId,
} from "@/content/tools/it-bet-evaluator";
import { cn } from "@/lib/utils";

import { Heatmap } from "./heatmap";

const label = "font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground";
const heading = "text-xl font-medium tracking-tight";

/**
 * The evaluator's report. `caseStudy` is the read-only version for a team's
 * own review: no header or export, red flags folded into each bet's card, and
 * card details collapsed so the calls lead.
 */
/** Flags grouped by rule, in the order each rule first fired. */
function byRule(flags: Flag[]): [RuleId, Flag[]][] {
  const groups = new Map<RuleId, Flag[]>();
  for (const flag of flags) groups.set(flag.rule, [...(groups.get(flag.rule) ?? []), flag]);
  return [...groups];
}

export function Report({ evaluation, heatmapRef, actions, caseStudy = false }: { evaluation: Evaluation; heatmapRef: Ref<SVGSVGElement>; actions?: ReactNode; caseStudy?: boolean }) {
  const flags = evaluate(evaluation);
  const { unsupportedGoals, orphanInitiatives } = gaps(evaluation);
  const asks = questions(flags);
  const company = evaluation.company.trim() || "Your company";
  const lensesDone = (["change", "costs", "ownership"] as const).filter((l) => evaluation[l] !== null).length;

  return (
    <article className="flex flex-col gap-10" data-testid="ibe-report">
      {!caseStudy && (
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
        <p className={label}>IT bet report · {lensesDone} of 3 deeper lenses</p>
        <h3 className="text-3xl font-medium tracking-tight" data-testid="ibe-report-company">
          {company}
        </h3>
        <p className="text-muted-foreground" data-testid="ibe-flag-count">
          {flags.length === 0 ? "No red flags." : `${flags.length} red flag${flags.length === 1 ? "" : "s"}, and ${asks.length} question${asks.length === 1 ? "" : "s"} to ask.`}
        </p>
        </div>
        {actions}
      </header>
      )}

      <section className="flex flex-col gap-4">
        <h4 className={heading}>Alignment</h4>
        <p className="text-xs text-muted-foreground md:hidden">Scroll sideways to see all of it →</p>
        <div className="overflow-x-auto rounded-2xl border border-rule bg-card p-3">
          <Heatmap ref={heatmapRef} evaluation={evaluation} />
        </div>
        <dl className="grid gap-4 text-sm sm:grid-cols-2" data-testid="ibe-gaps">
          <div>
            <dt className="font-medium">Goals with no strong support</dt>
            <dd className="text-muted-foreground">{unsupportedGoals.length ? unsupportedGoals.join(" · ") : "None. Every goal has an initiative behind it."}</dd>
          </div>
          <div>
            <dt className="font-medium">Initiatives that serve no goal</dt>
            <dd className="text-muted-foreground">{orphanInitiatives.length ? orphanInitiatives.join(" · ") : "None. Every initiative serves a goal."}</dd>
          </div>
        </dl>
      </section>

      {!caseStudy && (
      <section className="flex flex-col gap-4" data-testid="ibe-flags">
        <h4 className={heading}>Red flags, and why</h4>
        {flags.length === 0 ? (
          <p className="text-muted-foreground">Nothing fired. Try the deeper lenses below; most risks hide there.</p>
        ) : (
          <ul className="flex flex-col divide-y divide-rule border-y border-rule">
            {byRule(flags).map(([rule, list]) => (
              <li key={rule} className="flex flex-col gap-1 py-3" data-testid="ibe-flag-group">
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-mono text-xs uppercase tracking-[0.12em] text-destructive">⚑ {RULES[rule].title}{list.length > 1 ? ` × ${list.length}` : ""}</span>
                  <span className="font-mono text-xs text-muted-foreground">Takeaway {RULES[rule].takeaway}</span>
                </p>
                <ul className="flex flex-col gap-0.5">
                  {list.map((flag) => (
                    <li key={flag.subject} className="font-medium" data-testid="ibe-flag" data-rule={flag.rule}>
                      {flag.message}
                    </li>
                  ))}
                </ul>
                <details className="text-sm text-muted-foreground">
                  <summary className="w-fit cursor-pointer">Why this is a flag</summary>
                  <p className="pt-1">{RULES[rule].why}</p>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
      )}

      <section className="flex flex-col gap-4">
        <h4 className={heading}>Each bet</h4>
        <p className="-mt-2 text-sm text-muted-foreground">
          {caseStudy ? "Open a bet for its fit, the change it makes, its hidden costs and its red flags." : "Open a bet for its fit, the change it makes and its hidden costs."}
        </p>
        <div className="grid gap-4 md:grid-cols-2 md:items-start">
          {evaluation.initiatives.map((name, i) => {
            const title = name.trim() || `Initiative ${i + 1}`;
            const best = Math.max(...evaluation.ratings[i]);
            const bestGoals = evaluation.goals.map((g, k) => ({ g: g.trim() || `Goal ${k + 1}`, v: evaluation.ratings[i][k] })).filter((x) => best > 0 && x.v === best);
            const change = evaluation.change?.[i];
            const cost = evaluation.costs?.[i];
            const own = flags.filter((f) => f.subject === title);
            const count = own.length;
            return (
              <div key={i} className="flex flex-col gap-3 rounded-2xl border border-rule bg-card p-5" data-testid="ibe-card">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-medium">{title}</p>
                  <span className={cn("shrink-0 font-mono text-xs", count ? "text-destructive" : "text-muted-foreground")}>{count ? `⚑ ${count}` : "No flags"}</span>
                </div>
                  <details className="group/details text-sm" data-testid="ibe-card-details">
                    <summary className="w-fit cursor-pointer list-none font-mono text-xs uppercase tracking-[0.16em] text-signal [&::-webkit-details-marker]:hidden">
                      <span className="group-open/details:hidden">Details +</span>
                      <span className="hidden group-open/details:inline">Hide details −</span>
                    </summary>
                    <div className="flex flex-col gap-3 pt-3">
                    <p className="text-sm text-muted-foreground">
                      {best > 0 ? `Best fit (${best} · ${RATINGS[best].label.toLowerCase()}): ${bestGoals.map((x) => x.g).join(", ")}` : "Supports no goal."}
                    </p>
                    {change && (
                      <p className="text-sm">
                        <span className="text-muted-foreground">Change:</span> {CHANGE_TYPES.find((c) => c.value === change.type)?.label}. Barrier to erosion {change.barrier}.
                        {change.what && <span className="text-muted-foreground"> {change.what}</span>}
                      </p>
                    )}
                    {cost && (
                      <p className="text-sm">
                        <span className="text-muted-foreground">Hidden costs:</span>{" "}
                        {(["debt", "complexity", "dependency"] as const).map((k) => `${COST_LABELS[k]} ${cost[k]}`).join(" · ")}
                        {cost.note && <span className="text-muted-foreground"> {cost.note}</span>}
                      </p>
                    )}
                      {caseStudy && own.length > 0 && (
                        <ul className="flex flex-col gap-2 border-t border-rule pt-3" data-testid="ibe-card-flags">
                          {own.map((flag) => (
                            <li key={flag.rule} data-testid="ibe-flag" data-rule={flag.rule}>
                              <span className="font-mono text-xs uppercase tracking-[0.12em] text-destructive">⚑ {RULES[flag.rule].title}</span>
                              <span className="block text-muted-foreground">{RULES[flag.rule].why}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </details>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-10 lg:grid-cols-2">
      {evaluation.ownership && (
        <section className="flex flex-col gap-4">
          <h4 className={heading}>Who owns the decisions</h4>
          <ul className="flex flex-col divide-y divide-rule border-y border-rule text-sm">
            {DECISIONS.map((d, k) => {
              const owner = evaluation.ownership![k];
              return (
                <li key={d} className="flex flex-wrap justify-between gap-2 py-2.5">
                  <span>{d}</span>
                  <span className={cn("font-mono text-xs uppercase tracking-[0.12em]", owner === "business" ? "text-signal" : "text-destructive")}>
                    {owner === "business" ? "✓ " : "⚑ "}
                    {OWNERS.find((o) => o.value === owner)?.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-4" data-testid="ibe-questions">
        <h4 className={heading}>Questions I&apos;d ask the CIO</h4>
        {asks.length === 0 ? (
          <p className="text-muted-foreground">None yet. They come from the red flags.</p>
        ) : (
          <ol className="flex list-decimal flex-col gap-2 pl-5">
            {asks.map((q) => (
              <li key={q} className="leading-relaxed">{q}</li>
            ))}
          </ol>
        )}
      </section>
      </div>
    </article>
  );
}
