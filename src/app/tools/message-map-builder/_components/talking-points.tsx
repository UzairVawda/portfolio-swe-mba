import type { MessageMap } from "@/content/tools/message-map-builder";

const label = "font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground";
const filled = (s: string) => s.trim().length > 0;

/** The one-page view: bottom line first, "if asked" at the end. */
export function TalkingPoints({ map }: { map: MessageMap }) {
  const c = map.crisis;
  return (
    <article className="flex max-w-3xl flex-col gap-7 rounded-2xl border border-rule bg-card p-6 sm:p-8" data-testid="mm-talking-points">
      <header className="flex flex-col gap-1">
        <p className={label}>Talking points{c && filled(c.spokesperson) ? ` · Spokesperson: ${c.spokesperson}` : ""}</p>
        <h3 className="text-2xl font-medium tracking-tight">{map.title || "Untitled message"}</h3>
        {filled(map.audience.who) && <p className="text-sm text-muted-foreground">For: {map.audience.who}</p>}
      </header>

      <section className="flex flex-col gap-1">
        <p className={label}>Bottom line</p>
        <p className="text-lg font-medium leading-relaxed">{map.core || "—"}</p>
      </section>

      {c && filled(c.holding) && (
        <section className="flex flex-col gap-1 border-l-2 border-signal pl-4">
          <p className={label}>Holding statement · every channel uses these words</p>
          <p className="leading-relaxed">{c.holding}</p>
        </section>
      )}

      <ol className="flex flex-col gap-4">
        {map.points.filter((p) => filled(p.text)).map((p, i) => (
          <li key={i} className="flex flex-col gap-1">
            <p className="font-medium">
              {i + 1}. {p.text}
            </p>
            <ul className="list-disc pl-6 text-muted-foreground">
              {p.evidence.filter(filled).map((e, k) => (
                <li key={k}>{e}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      {c && (
        <section className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className={label}>What we know</p>
            <ul className="mt-1 list-disc pl-5">{c.know.filter(filled).map((x, k) => <li key={k}>{x}</li>)}</ul>
          </div>
          <div>
            <p className={label}>What we don&apos;t know yet</p>
            <ul className="mt-1 list-disc pl-5">{c.dontKnow.filter(filled).map((x, k) => <li key={k}>{x}</li>)}</ul>
          </div>
          {filled(c.nextUpdate) && <p className="sm:col-span-2"><span className="font-medium">Next update:</span> {c.nextUpdate}</p>}
        </section>
      )}

      {c && c.stakeholders.some((s) => filled(s.who)) && (
        <section className="flex flex-col gap-2">
          <p className={label}>Who hears what, in this order</p>
          <ol className="flex flex-col gap-1.5">
            {c.stakeholders.filter((s) => filled(s.who)).map((s, k) => (
              <li key={k}>
                <span className="font-medium">{s.who}:</span> <span className="text-muted-foreground">{s.needs}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {map.ifAsked.some((x) => filled(x.q)) && (
        <section className="flex flex-col gap-2">
          <p className={label}>If asked</p>
          <dl className="flex flex-col gap-3">
            {map.ifAsked.filter((x) => filled(x.q)).map((x, k) => (
              <div key={k}>
                <dt className="font-medium">{x.q}</dt>
                <dd className="text-muted-foreground">{x.a || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </article>
  );
}
