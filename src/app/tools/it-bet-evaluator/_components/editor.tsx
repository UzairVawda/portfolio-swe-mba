"use client";

import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  BARRIERS,
  CHANGE_TYPES,
  COST_LABELS,
  DECISIONS,
  LEVELS,
  LIMITS,
  OWNERS,
  RATINGS,
  addGoal,
  addInitiative,
  removeGoal,
  removeInitiative,
  setRating,
  skipLens,
  startLens,
  type Evaluation,
  type Lens,
} from "@/content/tools/it-bet-evaluator";

const label = "font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground";
const select =
  "h-8 rounded-lg border border-input bg-background px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";
const stepHeading = "text-lg font-medium";

type Props = { value: Evaluation; onChange: (next: Evaluation) => void };

const nameOf = (list: string[], i: number, kind: string) => list[i]?.trim() || `${kind} ${i + 1}`;

export function Editor({ value, onChange }: Props) {
  const id = useId();
  const set = <K extends keyof Evaluation>(key: K, v: Evaluation[K]) => onChange({ ...value, [key]: v });
  const replace = (list: string[], i: number, text: string) => list.map((item, k) => (k === i ? text : item));

  return (
    <div className="flex flex-col gap-10" data-testid="ibe-editor">
      <fieldset className="flex flex-col gap-5">
        <legend className={stepHeading}>1 · Company, goals and IT bets</legend>
        <div className="flex max-w-md flex-col gap-1.5">
          <label htmlFor={`${id}-company`} className={label}>
            Company
          </label>
          <Input id={`${id}-company`} data-testid="ibe-company" value={value.company} maxLength={LIMITS.textMax} placeholder="Acme Corp" onChange={(e) => set("company", e.target.value)} />
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          <ListEditor
            title="Business goals"
            hint="What the business is trying to achieve. 3–5 works best."
            kind="Goal"
            testId="ibe-goal"
            items={value.goals}
            onEdit={(i, text) => set("goals", replace(value.goals, i, text))}
            onAdd={() => onChange(addGoal(value))}
            onRemove={(i) => onChange(removeGoal(value, i))}
          />
          <ListEditor
            title="IT initiatives"
            hint="The technology bets on the table. 3–5 works best."
            kind="Initiative"
            testId="ibe-initiative"
            items={value.initiatives}
            onEdit={(i, text) => set("initiatives", replace(value.initiatives, i, text))}
            onAdd={() => onChange(addInitiative(value))}
            onRemove={(i) => onChange(removeInitiative(value, i))}
          />
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className={stepHeading}>2 · How much does each bet support each goal?</legend>
        <p className="text-sm text-muted-foreground">
          {RATINGS.map((r) => `${r.value} = ${r.label.toLowerCase()}`).join(" · ")}
        </p>
        <div className="overflow-x-auto">
          <table className="text-sm">
            <thead>
              <tr>
                <th className="p-2 text-left font-normal text-muted-foreground">Initiative ↓ · Goal →</th>
                {value.goals.map((_, g) => (
                  <th key={g} scope="col" className="max-w-36 p-2 text-left font-medium">
                    {nameOf(value.goals, g, "Goal")}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {value.initiatives.map((_, i) => (
                <tr key={i} className="border-t border-rule">
                  <th scope="row" className="max-w-56 p-2 text-left font-medium">
                    {nameOf(value.initiatives, i, "Initiative")}
                  </th>
                  {value.goals.map((_, g) => (
                    <td key={g} className="p-2">
                      <select
                        className={select}
                        data-testid={`ibe-rate-${i}-${g}`}
                        aria-label={`How much ${nameOf(value.initiatives, i, "Initiative")} supports ${nameOf(value.goals, g, "Goal")}`}
                        value={value.ratings[i][g]}
                        onChange={(e) => onChange(setRating(value, i, g, Number(e.target.value)))}
                      >
                        {RATINGS.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.value} · {r.label}
                          </option>
                        ))}
                      </select>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </fieldset>

      <div className="flex flex-col gap-4">
        <h3 className={stepHeading}>3 · Go deeper (optional)</h3>
        <p className="text-sm text-muted-foreground">Each lens is optional. Start any of them, in any order; the report updates as you answer.</p>

        <LensBox lens="change" title="Does it change how the business works?" value={value} onChange={onChange}>
          {value.change && (
            <div className="flex flex-col gap-6">
              <details className="text-sm text-muted-foreground">
                <summary className="cursor-pointer">Piccoli&apos;s four barriers to erosion</summary>
                <ul className="mt-2 list-disc pl-5">
                  {BARRIERS.map((b) => (
                    <li key={b.name}>
                      <span className="text-foreground">{b.name}:</span> {b.hint}
                    </li>
                  ))}
                </ul>
              </details>
              {value.change.map((answer, i) => {
                const update = (patch: Partial<typeof answer>) => set("change", value.change!.map((a, k) => (k === i ? { ...a, ...patch } : a)));
                const name = nameOf(value.initiatives, i, "Initiative");
                return (
                  <div key={i} className="grid gap-3 border-t border-rule pt-4 md:grid-cols-[1fr_14rem_10rem]">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`${id}-what-${i}`} className="text-sm font-medium">
                        {name}: what changes in people, process or structure?
                      </label>
                      <Input id={`${id}-what-${i}`} value={answer.what} maxLength={LIMITS.noteMax} onChange={(e) => update({ what: e.target.value })} />
                    </div>
                    <LabelledSelect label="Type of change" value={answer.type} testId={`ibe-change-type-${i}`} onChange={(v) => update({ type: v as typeof answer.type })} options={CHANGE_TYPES.map((c) => ({ value: c.value, label: c.label }))} />
                    <LabelledSelect label="Barrier to erosion" value={answer.barrier} testId={`ibe-barrier-${i}`} onChange={(v) => update({ barrier: v as typeof answer.barrier })} options={LEVELS.map((l) => ({ value: l, label: l }))} />
                  </div>
                );
              })}
            </div>
          )}
        </LensBox>

        <LensBox lens="costs" title="What are the hidden costs?" value={value} onChange={onChange}>
          {value.costs && (
            <div className="flex flex-col gap-6">
              {value.costs.map((answer, i) => {
                const update = (patch: Partial<typeof answer>) => set("costs", value.costs!.map((a, k) => (k === i ? { ...a, ...patch } : a)));
                return (
                  <div key={i} className="flex flex-col gap-3 border-t border-rule pt-4">
                    <p className="text-sm font-medium">{nameOf(value.initiatives, i, "Initiative")}</p>
                    <div className="grid gap-3 sm:grid-cols-3">
                      {(["debt", "complexity", "dependency"] as const).map((k) => (
                        <LabelledSelect key={k} label={COST_LABELS[k]} value={answer[k]} testId={`ibe-cost-${k}-${i}`} onChange={(v) => update({ [k]: v })} options={LEVELS.map((l) => ({ value: l, label: l }))} />
                      ))}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={`${id}-note-${i}`} className={label}>
                        Note (optional)
                      </label>
                      <Input id={`${id}-note-${i}`} value={answer.note} maxLength={LIMITS.noteMax} onChange={(e) => update({ note: e.target.value })} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </LensBox>

        <LensBox lens="ownership" title="Who owns the decisions? (Ross & Weill)" value={value} onChange={onChange}>
          {value.ownership && (
            <div className="flex flex-col gap-3">
              {DECISIONS.map((decision, d) => (
                <div key={decision} className="flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-3">
                  <span className="text-sm">{decision}</span>
                  <select
                    className={select}
                    aria-label={`Who owns: ${decision}`}
                    data-testid={`ibe-owner-${d}`}
                    value={value.ownership![d]}
                    onChange={(e) => set("ownership", value.ownership!.map((o, k) => (k === d ? (e.target.value as typeof o) : o)))}
                  >
                    {OWNERS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          )}
        </LensBox>
      </div>
    </div>
  );
}

function ListEditor(props: {
  title: string;
  hint: string;
  kind: string;
  testId: string;
  items: string[];
  onEdit: (i: number, text: string) => void;
  onAdd: () => void;
  onRemove: (i: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <p className="font-medium">{props.title}</p>
      <p className="text-sm text-muted-foreground">{props.hint}</p>
      <ol className="flex flex-col gap-2">
        {props.items.map((item, i) => (
          <li key={i} className="flex gap-2">
            <label htmlFor={`${id}-${i}`} className="sr-only">
              {props.kind} {i + 1}
            </label>
            <Input id={`${id}-${i}`} data-testid={`${props.testId}-${i}`} value={item} maxLength={LIMITS.textMax} placeholder={`${props.kind} ${i + 1}`} onChange={(e) => props.onEdit(i, e.target.value)} />
            <Button variant="ghost" size="sm" aria-label={`Remove ${props.kind.toLowerCase()} ${i + 1}`} disabled={props.items.length <= LIMITS.minItems} onClick={() => props.onRemove(i)}>
              ✕
            </Button>
          </li>
        ))}
      </ol>
      <Button variant="outline" size="sm" className="w-fit" disabled={props.items.length >= LIMITS.maxItems} onClick={props.onAdd}>
        + Add {props.kind.toLowerCase()}
      </Button>
    </div>
  );
}

function LabelledSelect(props: { label: string; value: string; testId: string; options: { value: string; label: string }[]; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={label}>
        {props.label}
      </label>
      <select id={id} className={`${select} capitalize`} data-testid={props.testId} value={props.value} onChange={(e) => props.onChange(e.target.value)}>
        {props.options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function LensBox({ lens, title, value, onChange, children }: { lens: Lens; title: string; value: Evaluation; onChange: (e: Evaluation) => void; children: React.ReactNode }) {
  const on = value[lens] !== null;
  // A lens that arrives answered (the ThredUp example, a share link) starts
  // folded so the page isn't a wall of dropdowns; starting one opens it.
  const [open, setOpen] = useState(false);
  const panel = `ibe-lens-${lens}-panel`;
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-rule p-5" data-testid={`ibe-lens-${lens}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="font-medium">{title}</h4>
        {on ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" data-testid={`ibe-toggle-${lens}`} aria-expanded={open} aria-controls={panel} onClick={() => setOpen((o) => !o)}>
              {open ? "Hide answers" : "Show answers"}
            </Button>
            <Button variant="ghost" size="sm" data-testid={`ibe-skip-${lens}`} onClick={() => onChange(skipLens(value, lens))}>
              Skip this lens
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            data-testid={`ibe-start-${lens}`}
            onClick={() => {
              onChange(startLens(value, lens));
              setOpen(true);
            }}
          >
            Start this lens
          </Button>
        )}
      </div>
      {on && open && <div id={panel}>{children}</div>}
    </section>
  );
}
