import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Section } from "@/components/section";
import { classTools, courses, type ClassTool, type Course } from "@/content/fall-2026";
import { trackCopy } from "@/content/track";
import { toolItem } from "@/lib/routes";

const KIND: Record<ClassTool["kind"], { label: string; cta: string }> = {
  "case-study": { label: "Case study", cta: "Read the case" },
  interactive: { label: "Tool", cta: "Open the tool" },
};

// Within a class, the story comes before the thing you can use.
const KIND_ORDER: ClassTool["kind"][] = ["case-study", "interactive"];

export type ClassGroup = { course: Course; tools: ClassTool[] };

export type TermGroup = {
  term: string;
  classes: ClassGroup[];
  caseStudies: number;
  interactive: number;
};

/**
 * Semesters, then classes, then each class's case study and tool. The term
 * and the class with the newest work lead; inside a class the case study
 * comes first, then the tool.
 */
export function groupByTerm(list: readonly ClassTool[]): TermGroup[] {
  const newestFirst = [...list].sort(
    (a, b) => b.date.localeCompare(a.date) || b.wave - a.wave,
  );

  const terms = new Map<string, Map<Course["code"], ClassTool[]>>();
  for (const tool of newestFirst) {
    const { term } = courses[tool.course];
    const classes = terms.get(term) ?? new Map<Course["code"], ClassTool[]>();
    classes.set(tool.course, [...(classes.get(tool.course) ?? []), tool]);
    terms.set(term, classes);
  }

  return [...terms].map(([term, classes]) => {
    const tools = [...classes.values()].flat();
    return {
      term,
      classes: [...classes].map(([code, list]) => ({
        course: courses[code],
        tools: [...list].sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind)),
      })),
      caseStudies: tools.filter((t) => t.kind === "case-study").length,
      interactive: tools.filter((t) => t.kind === "interactive").length,
    };
  });
}

function count(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}

export function ToolsIndex({
  tools = classTools,
}: {
  tools?: readonly ClassTool[];
}) {
  const terms = groupByTerm(tools);

  return (
    <Section className="pb-20 pt-6 sm:pt-8" data-testid="page-tools">
      <div className="flex flex-col gap-8">
        <Reveal className="flex flex-col gap-2">
          <h1 className="text-balance text-3xl font-medium tracking-tight sm:text-4xl">
            {trackCopy.tools.heading}
          </h1>
          <p className="max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            {trackCopy.tools.body}
          </p>
        </Reveal>

        {terms.map((group) => (
          <section
            key={group.term}
            aria-labelledby={`term-${slugify(group.term)}`}
            data-testid="tools-term"
            data-term={group.term}
            className="flex flex-col gap-4 border-t border-rule pt-5"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2
                id={`term-${slugify(group.term)}`}
                className="text-xl font-medium tracking-tight"
              >
                {group.term}
              </h2>
              <p
                data-testid="tools-term-summary"
                className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground"
              >
                {count(group.caseStudies, "case study", "case studies")} ·{" "}
                {count(group.interactive, "tool", "tools")} ·{" "}
                {count(group.classes.length, "class", "classes")}
              </p>
            </div>

            {/* One column per class; rows line up across columns through
                subgrid: class header, then case study, then tool. */}
            <div className="grid gap-4 lg:grid-cols-3 lg:grid-rows-[auto_1fr_1fr] lg:gap-x-4 lg:gap-y-0">
              {group.classes.map(({ course, tools: classList }, index) => (
                <Reveal
                  key={course.code}
                  delay={Math.min(index, 3) * 0.06}
                  className="lg:row-span-3 lg:grid lg:grid-rows-subgrid"
                >
                  <article
                    aria-labelledby={`class-${slugify(course.code)}`}
                    data-testid="tools-class"
                    data-course={course.code}
                    className="flex flex-col gap-3 rounded-3xl border border-rule bg-card/40 p-4 lg:row-span-3 lg:grid lg:grid-rows-subgrid lg:gap-3"
                  >
                    <h3
                      id={`class-${slugify(course.code)}`}
                      className="flex flex-col gap-1 px-1 pt-1"
                    >
                      <span className="font-mono text-xs uppercase tracking-[0.16em] text-signal">
                        {course.code} · team of {course.team.length}
                      </span>
                      <span className="text-base font-medium leading-snug tracking-tight">{course.name}</span>
                    </h3>
                    <ul className="grid gap-3 lg:contents">
                      {classList.map((tool) => (
                        <li key={tool.slug} className="flex">
                          <ToolCard tool={tool} />
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Section>
  );
}

export function ToolCard({ tool }: { tool: ClassTool }) {
  const kind = KIND[tool.kind];
  return (
    <Link
      href={toolItem(tool.slug)}
      data-testid="gallery-item"
      data-tool={tool.slug}
      data-kind={tool.kind}
      className="group flex w-full flex-col gap-2 rounded-2xl border border-rule bg-surface p-5 transition-[border-color,transform] hover:-translate-y-0.5 hover:border-signal focus-visible:border-signal motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <h4 className="text-base font-medium leading-snug tracking-tight sm:text-[17px]">
        <span className="transition-colors group-hover:text-signal">{tool.title}</span>
        {" "}<span className="whitespace-nowrap font-normal text-muted-foreground">· {kind.label}</span>
      </h4>
      <p className="flex-1 text-pretty text-sm leading-relaxed text-muted-foreground">
        {tool.description}
      </p>
      <span className="pt-1 font-mono text-xs uppercase tracking-[0.16em] text-signal">
        {kind.cta}
        <span
          aria-hidden
          className="ml-1.5 inline-block transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
        >
          →
        </span>
      </span>
    </Link>
  );
}

function slugify(text: string): string {
  return text.toLowerCase().replace(/\s+/g, "-");
}
