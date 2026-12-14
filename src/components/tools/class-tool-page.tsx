import Link from "next/link";
import type { ReactNode } from "react";

import { Section } from "@/components/section";
import { TakeawaysAccordion } from "@/components/tools/takeaways-accordion";
import { TERM, classTool, courses } from "@/content/fall-2026";
import { routes } from "@/lib/routes";

const label =
  "font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground";
const heading = "text-2xl font-medium tracking-tight sm:text-3xl";

/**
 * The frame every class tool sits in, top to bottom: header, what I learned,
 * the tool, where the takeaways show up, team, contact. The tool supplies only
 * its own body and one line per takeaway saying which feature applies it.
 */
export function ClassToolPage({
  slug,
  takeawaysInUse,
  children,
}: {
  slug: string;
  /** One line per takeaway, in the same order as the course's takeaways. */
  takeawaysInUse: [string, string, string];
  children: ReactNode;
}) {
  const tool = classTool(slug);
  const course = courses[tool.course];

  return (
    <main data-testid="page-class-tool" data-tool={slug}>
      {/* Header and "What I learned" share a row on wide screens, so the
          tool starts within the first screen instead of below a tall stack. */}
      <Section className="pb-8 pt-20 sm:pt-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <header className="flex flex-col gap-5">
            <Link
              href={routes.tools}
              data-testid="tool-back"
              className="w-fit font-mono text-xs uppercase tracking-[0.16em] text-signal underline-offset-4 hover:underline"
            >
              <span aria-hidden>← </span>
              All tools
            </Link>
            <p className={label} data-testid="tool-course">
              {course.code} · {course.name} · {TERM}
            </p>
            <h1 className="text-balance text-4xl font-medium tracking-tight sm:text-5xl">
              {tool.title}
            </h1>
            <p className="text-pretty text-lg leading-relaxed text-muted-foreground">
              {tool.description}
            </p>
          </header>

          <section
            aria-labelledby="tool-learned-heading"
            data-testid="tool-learned"
            className="flex flex-col gap-4 lg:pt-9"
          >
            <h2 id="tool-learned-heading" className={label}>
              What I learned
            </h2>
            <TakeawaysAccordion takeaways={course.takeaways} />
          </section>
        </div>
      </Section>

      <Section className="py-8" data-testid="tool-body">
        {children}
      </Section>

      <Section
        className="py-10"
        aria-labelledby="tool-applied-heading"
        data-testid="tool-applied"
      >
        <div className="flex flex-col gap-4">
          <h2 id="tool-applied-heading" className={heading}>
            Where the takeaways show up
          </h2>
          {/* Plain columns, not boxed cards: the headlines already sit in
              "What I learned" above, so this only needs to point at the
              feature. */}
          <ol className="grid gap-x-10 gap-y-5 border-t border-rule pt-5 md:grid-cols-3">
            {course.takeaways.map((takeaway, index) => (
              <li
                key={takeaway.headline}
                className="flex flex-col gap-1.5"
              >
                <span aria-hidden className="font-mono text-xs text-signal">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="font-medium leading-snug">{takeaway.headline}</p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {takeawaysInUse[index]}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section className="pb-20 pt-6" data-testid="tool-team">
        <div className="grid items-center gap-6 rounded-3xl border border-border bg-card p-8 md:grid-cols-[minmax(0,1fr)_auto] md:gap-10">
          <div className="flex flex-col gap-2">
            <p className={label}>Team</p>
            <p className="text-pretty text-lg leading-relaxed">
              Built from a team project with{" "}
              {listNames(course.team.filter((name) => name !== "Uzair Vawda"))}.
            </p>
            <p className="text-muted-foreground">
              Want to talk through how I&apos;d use this on your team?
            </p>
          </div>
          <Link
            href={routes.contact}
            data-testid="tool-contact"
            className="w-fit rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-px motion-reduce:transition-none"
          >
            Get in touch
          </Link>
        </div>
      </Section>
    </main>
  );
}

/** "A", "A and B", "A, B and C". */
export function listNames(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}
