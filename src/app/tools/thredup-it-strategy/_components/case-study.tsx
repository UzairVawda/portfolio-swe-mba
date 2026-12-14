"use client";

import { useRef } from "react";

import { Report } from "@/components/tools/it-bet/report";
import { thredup, thredupVerdicts, type Call } from "@/content/tools/it-bet-evaluator";
import { cn } from "@/lib/utils";

const CALL_STYLE: Record<Call, string> = {
  Back: "border-signal text-signal",
  Test: "border-rule text-foreground",
  Keep: "border-rule text-muted-foreground",
  Cut: "border-destructive text-destructive",
};

/**
 * Our team's ThredUp evaluation, read-only: the call on each initiative first,
 * then the report behind it. The evaluator page is where anyone edits it.
 */
export function ThredupReport() {
  const heatmap = useRef<SVGSVGElement>(null);

  return (
    <div className="flex flex-col gap-12" data-testid="thredup-report">
      <section className="flex flex-col gap-4" data-testid="thredup-calls">
        <h2 className="text-xl font-medium tracking-tight">Our calls</h2>
        <ul className="flex flex-col divide-y divide-rule border-y border-rule">
          {thredup.initiatives.map((name, i) => {
            const { call, note } = thredupVerdicts[i];
            return (
              <li
                key={name}
                data-testid="thredup-call"
                data-call={call}
                className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[4.5rem_minmax(0,18rem)_1fr] sm:items-baseline"
              >
                <span
                  className={cn(
                    "w-fit rounded-full border px-2.5 py-0.5 font-mono text-xs uppercase tracking-[0.12em]",
                    CALL_STYLE[call],
                  )}
                >
                  {call}
                </span>
                <span className="font-medium">{name}</span>
                <span className="text-sm text-muted-foreground">{note}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <Report
        evaluation={thredup}
        heatmapRef={heatmap}
        caseStudy
      />
    </div>
  );
}
