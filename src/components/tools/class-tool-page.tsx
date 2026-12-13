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
      <Section className="pb-10 pt-24">
        <header className="flex max-w-3xl flex-col gap-6">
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
      </Section>

      <Section
        className="py-10"
        aria-labelledby="tool-learned-heading"
        data-testid="tool-learned"
      >
        <div className="flex max-w-3xl flex-col gap-6">
          <h2 id="tool-learned-heading" className={heading}>
            What I learned
          </h2>
          <TakeawaysAccordion takeaways={course.takeaways} />
        </div>
      </Section>

      <Section className="py-10" data-testid="tool-body">
        {children}
      </Section>

      <Section
        className="py-10"
        aria-labelledby="tool-applied-heading"
        data-testid="tool-applied"
      >
        <div className="flex max-w-3xl flex-col gap-6">
          <h2 id="tool-applied-heading" className={heading}>
            Where the takeaways show up
          </h2>
          <ol className="flex flex-col divide-y divide-rule border-y border-rule">
            {course.takeaways.map((takeaway, index) => (
              <li key={takeaway.headline} className="flex gap-4 py-4">
                <span
                  aria-hidden
                  className="font-mono text-xs leading-7 text-signal"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="leading-relaxed">
                  <span className="font-medium">{takeaway.headline}</span>{" "}
                  <span className="text-muted-foreground">
                    {takeawaysInUse[index]}
                  </span>
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section className="py-10 pb-24" data-testid="tool-team">
        <div className="flex max-w-3xl flex-col gap-10">
          <div className="flex flex-col gap-3">
            <p className={label}>Team</p>
            <p className="text-pretty text-lg leading-relaxed">
              Built from a team project with{" "}
              {listNames(course.team.filter((name) => name !== "Uzair Vawda"))}.
            </p>
          </div>
          <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-8">
            <p className="text-pretty text-lg leading-relaxed">
              Want to talk through how I&apos;d use this on your team?
            </p>
            <Link
              href={routes.contact}
              data-testid="tool-contact"
              className="w-fit rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-transform hover:-translate-y-px motion-reduce:transition-none"
            >
              Get in touch
            </Link>
          </div>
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
