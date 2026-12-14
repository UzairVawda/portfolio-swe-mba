import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { Section } from "@/components/section";
import { groupByTerm, type ClassGroup } from "@/components/tools/tools-index";
import { classTools, type ClassTool } from "@/content/fall-2026";
import { eyebrow } from "@/content/sections";
import { trackCopy } from "@/content/track";
import { routes, toolItem } from "@/lib/routes";

const KIND_LABEL: Record<ClassTool["kind"], string> = {
  "case-study": "Case study",
  interactive: "Tool",
};

/**
 * The classes the strip shows: the newest semester's, at most three. Takes the
 * list rather than closing over the registry so it can be proved against
 * fixtures.
 */
export function stripClasses(
  list: readonly ClassTool[],
  limit = 3,
): ClassGroup[] {
  return groupByTerm(list)[0]?.classes.slice(0, limit) ?? [];
}

// A compact pointer from the home page into /tools: one card per class, each
// linking to that class's case study and tool. The full index lives at /tools.
export function TrackSection() {
  const classes = stripClasses(classTools);
  if (classes.length === 0) return null;

  return (
    <Section id="track" data-testid="section-track">
      <div className="flex flex-col gap-6">
        <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <div className="flex flex-col gap-3">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">
              {eyebrow("track")}
            </p>
            <h2 className="text-balance text-3xl font-medium tracking-tight sm:text-4xl">
              {trackCopy.section.heading}
            </h2>
            <p className="max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
              {trackCopy.section.body}
            </p>
          </div>
          <Link
            href={routes.tools}
            data-testid="track-link-tools"
            className="text-sm text-signal underline underline-offset-4"
          >
            All tools <span aria-hidden>→</span>
          </Link>
        </Reveal>

        <ul className="grid gap-4 md:grid-cols-3">
          {classes.map(({ course, tools }, index) => (
            <li key={course.code} className="flex">
              <Reveal delay={Math.min(index, 3) * 0.06} className="flex w-full">
                <article
                  data-testid="track-class"
                  data-course={course.code}
                  className="flex w-full flex-col gap-4 rounded-2xl border border-rule bg-card/40 p-5"
                >
                  <h3 className="flex flex-col gap-1">
                    <span className="font-mono text-xs uppercase tracking-[0.16em] text-signal">
                      {course.code}
                    </span>
                    <span className="text-base font-medium leading-snug tracking-tight">
                      {course.name}
                    </span>
                  </h3>
                  <ul className="mt-auto flex flex-col gap-2">
                    {tools.map((tool) => (
                      <li key={tool.slug}>
                        <Link
                          href={toolItem(tool.slug)}
                          data-testid="track-class-link"
                          data-kind={tool.kind}
                          className="group flex flex-col text-sm"
                        >
                          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                            {KIND_LABEL[tool.kind]}
                          </span>
                          <span className="transition-colors group-hover:text-signal">
                            {tool.title}{" "}
                            <span
                              aria-hidden
                              className="inline-block text-signal transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                            >
                              →
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
