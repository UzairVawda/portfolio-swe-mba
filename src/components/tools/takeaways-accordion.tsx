"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Takeaway } from "@/content/fall-2026";

// Headlines stay visible; the proof points and the "so what" sit one click
// down, so the tool itself stays near the top of the page.
export function TakeawaysAccordion({ takeaways }: { takeaways: Takeaway[] }) {
  return (
    <Accordion className="border-y border-rule" data-testid="tool-takeaways">
      {takeaways.map((takeaway, index) => (
        <AccordionItem
          key={takeaway.headline}
          value={index}
          className="border-rule"
          data-testid="tool-takeaway"
        >
          <AccordionTrigger className="gap-4 py-4 text-base no-underline hover:no-underline">
            <span className="flex gap-4">
              <span
                aria-hidden
                className="font-mono text-xs leading-7 text-signal"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="font-medium">{takeaway.headline}</span>
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col gap-4 pb-4 pl-9 text-base text-muted-foreground">
              <p className="text-pretty leading-relaxed">{takeaway.detail}</p>
              <ul className="flex list-disc flex-col gap-1.5 pl-5 leading-relaxed">
                {takeaway.proofPoints.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
              <p className="leading-relaxed">
                <span className="font-mono text-xs uppercase tracking-[0.16em] text-signal">
                  So what ·{" "}
                </span>
                <span className="text-foreground">{takeaway.soWhat}</span>
              </p>
              {takeaway.credits?.length ? (
                <p className="font-mono text-xs uppercase tracking-[0.12em]">
                  Credit: {takeaway.credits.join(" · ")}
                </p>
              ) : null}
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
