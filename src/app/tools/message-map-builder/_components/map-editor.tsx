"use client";

import { useId } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { LIMITS, words, type Crisis, type MessageMap } from "@/content/tools/message-map-builder";
import { cn } from "@/lib/utils";

const label = "font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground";
const step = "text-lg font-medium";

type Props = { value: MessageMap; onChange: (next: MessageMap) => void };

export function MapEditor({ value, onChange }: Props) {
  const id = useId();
  const set = <K extends keyof MessageMap>(key: K, v: MessageMap[K]) => onChange({ ...value, [key]: v });
  const count = words(value.core).length;
  const over = count > LIMITS.coreWords;

  return (
    <div className="flex flex-col gap-10" data-testid="mm-editor">
      <Field id={`${id}-title`} label="What is this message for?">
        <Input id={`${id}-title`} data-testid="mm-title" value={value.title} maxLength={LIMITS.text} placeholder="Q3 update to the leadership team" onChange={(e) => set("title", e.target.value)} />
      </Field>

      <fieldset className="flex flex-col gap-4">
        <legend className={step}>1 · Audience</legend>
        {(
          [
            ["who", "Who are they?", "Regional sales managers"],
            ["cares", "What do they care about?", "Hitting quota without more admin"],
            ["outcome", "What should they think or do afterwards?", "Back the pilot in their region"],
          ] as const
        ).map(([key, text, placeholder]) => (
          <Field key={key} id={`${id}-aud-${key}`} label={text}>
            <Input id={`${id}-aud-${key}`} data-testid={`mm-audience-${key}`} value={value.audience[key]} maxLength={LIMITS.text} placeholder={placeholder} onChange={(e) => set("audience", { ...value.audience, [key]: e.target.value })} />
          </Field>
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-2">
        <legend className={step}>2 · Core message</legend>
        <label htmlFor={`${id}-core`} className="text-sm text-muted-foreground">
          One sentence. The thing you want them to repeat afterwards. Lead with the conclusion.
        </label>
        <Textarea id={`${id}-core`} data-testid="mm-core" value={value.core} maxLength={LIMITS.text} onChange={(e) => set("core", e.target.value)} />
        <p className={cn("font-mono text-xs", over ? "text-destructive" : "text-muted-foreground")} data-testid="mm-word-count" aria-live="polite">
          {count} / {LIMITS.coreWords} words{over ? " · too long" : ""}
        </p>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className={step}>3 · Three supporting points, 4 · evidence for each</legend>
        {value.points.map((point, i) => {
          const update = (next: typeof point) => set("points", value.points.map((p, k) => (k === i ? next : p)));
          return (
            <div key={i} className="flex flex-col gap-3 rounded-2xl border border-rule p-4" data-testid={`mm-point-${i}`}>
              <div className="flex items-end gap-2">
                <Field id={`${id}-p-${i}`} label={`Point ${i + 1}`} className="flex-1">
                  <Input id={`${id}-p-${i}`} data-testid={`mm-point-text-${i}`} value={point.text} maxLength={LIMITS.text} onChange={(e) => update({ ...point, text: e.target.value })} />
                </Field>
                <Button variant="ghost" size="sm" aria-label={`Remove point ${i + 1}`} disabled={value.points.length <= 1} onClick={() => set("points", value.points.filter((_, k) => k !== i))}>
                  ✕
                </Button>
              </div>
              <StringList
                label="Evidence: a fact, figure or example"
                kind="evidence"
                testId={`mm-evidence-${i}`}
                items={point.evidence}
                min={1}
                max={LIMITS.maxEvidence}
                onChange={(evidence) => update({ ...point, evidence })}
              />
            </div>
          );
        })}
        <Button variant="outline" size="sm" className="w-fit" data-testid="mm-add-point" disabled={value.points.length >= LIMITS.maxPoints} onClick={() => set("points", [...value.points, { text: "", evidence: [""] }])}>
          + Add point
        </Button>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className={step}>5 · If asked</legend>
        <p className="text-sm text-muted-foreground">The questions you dread, answered before you&apos;re on the spot.</p>
        {value.ifAsked.map((x, i) => {
          const update = (next: typeof x) => set("ifAsked", value.ifAsked.map((y, k) => (k === i ? next : y)));
          return (
            <div key={i} className="grid gap-2 border-t border-rule pt-3 md:grid-cols-[1fr_1.5fr_auto] md:items-end">
              <Field id={`${id}-q-${i}`} label={`Question ${i + 1}`}>
                <Input id={`${id}-q-${i}`} data-testid={`mm-q-${i}`} value={x.q} maxLength={LIMITS.text} onChange={(e) => update({ ...x, q: e.target.value })} />
              </Field>
              <Field id={`${id}-a-${i}`} label="Prepared answer">
                <Input id={`${id}-a-${i}`} data-testid={`mm-a-${i}`} value={x.a} maxLength={LIMITS.text} onChange={(e) => update({ ...x, a: e.target.value })} />
              </Field>
              <Button variant="ghost" size="sm" aria-label={`Remove question ${i + 1}`} onClick={() => set("ifAsked", value.ifAsked.filter((_, k) => k !== i))}>
                ✕
              </Button>
            </div>
          );
        })}
        <Button variant="outline" size="sm" className="w-fit" disabled={value.ifAsked.length >= LIMITS.maxQuestions} onClick={() => set("ifAsked", [...value.ifAsked, { q: "", a: "" }])}>
          + Add question
        </Button>
      </fieldset>

      {value.crisis && <CrisisEditor value={value.crisis} onChange={(crisis) => set("crisis", crisis)} />}
    </div>
  );
}

function CrisisEditor({ value, onChange }: { value: Crisis; onChange: (c: Crisis) => void }) {
  const id = useId();
  const set = <K extends keyof Crisis>(key: K, v: Crisis[K]) => onChange({ ...value, [key]: v });
  return (
    <fieldset className="flex flex-col gap-5 rounded-2xl border-2 border-destructive/40 p-5" data-testid="mm-crisis-editor">
      <legend className={cn(step, "px-2")}>Crisis mode</legend>
      <p className="text-sm">
        <span className="font-medium">Speed beats completeness.</span>{" "}
        <span className="text-muted-foreground">The first statement goes out before every fact is in. Say what you know, what you don&apos;t, and when you&apos;ll speak next.</span>
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <Field id={`${id}-spk`} label="One spokesperson">
          <Input id={`${id}-spk`} data-testid="mm-spokesperson" value={value.spokesperson} maxLength={LIMITS.text} onChange={(e) => set("spokesperson", e.target.value)} />
        </Field>
        <Field id={`${id}-next`} label="Next update, and when">
          <Input id={`${id}-next`} data-testid="mm-next-update" value={value.nextUpdate} maxLength={LIMITS.text} placeholder="6:00 p.m. today" onChange={(e) => set("nextUpdate", e.target.value)} />
        </Field>
      </div>
      <Field id={`${id}-hold`} label="Holding statement: the approved words every channel uses">
        <Textarea id={`${id}-hold`} data-testid="mm-holding" value={value.holding} maxLength={LIMITS.text * 2} onChange={(e) => set("holding", e.target.value)} />
      </Field>
      <div className="grid gap-4 md:grid-cols-2">
        <StringList label="What we know" kind="fact" testId="mm-know" items={value.know} min={1} max={LIMITS.maxEvidence} onChange={(know) => set("know", know)} />
        <StringList label="What we don't know yet" kind="unknown" testId="mm-dont-know" items={value.dontKnow} min={1} max={LIMITS.maxEvidence} onChange={(dontKnow) => set("dontKnow", dontKnow)} />
      </div>
      <div className="flex flex-col gap-3">
        <p className={label}>Stakeholders, in the order they hear</p>
        {value.stakeholders.map((s, i) => {
          const update = (next: typeof s) => set("stakeholders", value.stakeholders.map((x, k) => (k === i ? next : x)));
          return (
            <div key={i} className="grid gap-2 md:grid-cols-[12rem_1fr_auto] md:items-center">
              <Input aria-label={`Stakeholder ${i + 1}`} value={s.who} maxLength={LIMITS.text} onChange={(e) => update({ ...s, who: e.target.value })} />
              <Input aria-label={`What stakeholder ${i + 1} needs to hear`} placeholder="What they need to hear" value={s.needs} maxLength={LIMITS.text} onChange={(e) => update({ ...s, needs: e.target.value })} />
              <Button variant="ghost" size="sm" aria-label={`Remove stakeholder ${i + 1}`} onClick={() => set("stakeholders", value.stakeholders.filter((_, k) => k !== i))}>
                ✕
              </Button>
            </div>
          );
        })}
        <Button variant="outline" size="sm" className="w-fit" disabled={value.stakeholders.length >= LIMITS.maxStakeholders} onClick={() => set("stakeholders", [...value.stakeholders, { who: "", needs: "" }])}>
          + Add stakeholder
        </Button>
      </div>
    </fieldset>
  );
}


function Field({ id, label: text, className, children }: { id: string; label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      {children}
    </div>
  );
}

function StringList(props: { label: string; kind: string; testId: string; items: string[]; min: number; max: number; onChange: (items: string[]) => void }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <p className={label}>{props.label}</p>
      {props.items.map((item, i) => (
        <div key={i} className="flex gap-2">
          <label htmlFor={`${id}-${i}`} className="sr-only">
            {props.label} {i + 1}
          </label>
          <Input id={`${id}-${i}`} data-testid={`${props.testId}-${i}`} value={item} maxLength={LIMITS.text} onChange={(e) => props.onChange(props.items.map((x, k) => (k === i ? e.target.value : x)))} />
          <Button variant="ghost" size="sm" aria-label={`Remove ${props.kind} ${i + 1}`} disabled={props.items.length <= props.min} onClick={() => props.onChange(props.items.filter((_, k) => k !== i))}>
            ✕
          </Button>
        </div>
      ))}
      <Button variant="ghost" size="sm" className="w-fit" disabled={props.items.length >= props.max} onClick={() => props.onChange([...props.items, ""])}>
        + Add {props.kind}
      </Button>
    </div>
  );
}
