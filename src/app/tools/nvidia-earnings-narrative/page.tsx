import Link from "next/link";

import { ClassToolPage } from "@/components/tools/class-tool-page";
import { classToolMetadata } from "@/components/tools/class-tool-meta";
import {
  narrative,
  priceSources,
  prices,
  steps,
} from "@/content/tools/nvidia-earnings-narrative";
import { toolPreset } from "@/lib/routes";

import { NarrativeTimeline } from "./_components/narrative-timeline";
import { PriceChart } from "./_components/price-chart";

const SLUG = "nvidia-earnings-narrative";

export const metadata = classToolMetadata(SLUG);

export default function NvidiaEarningsNarrativePage() {
  return (
    <ClassToolPage
      slug={SLUG}
      takeawaysInUse={[
        "The release and the call are planned as separate messages for separate moments; the timeline shows which one landed.",
        "The run-up step shows what fills the silence before a company speaks, and the last step shows the questions it left unanswered.",
        "The whole page: the same numbers, a stock that slipped then jumped, and the story in between. Toggle “Said vs. reported” to see it line by line.",
      ]}
    >
      <div className="flex flex-col gap-14">
        <div className="flex max-w-3xl flex-col gap-4">
          <p className="text-pretty text-lg leading-relaxed">{narrative.intro}</p>
          <p className="text-sm text-muted-foreground">{narrative.quarterNote}</p>
        </div>

        <NarrativeTimeline steps={steps} />

        <PriceChart
          rows={prices}
          sources={priceSources}
          marks={[{ date: "2026-08-26", label: "Report" }]}
        />

        <div className="flex max-w-3xl flex-col gap-3 border-l-2 border-signal pl-6" data-testid="nvda-lesson">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-signal">The lesson</p>
          <p className="text-pretty text-lg leading-relaxed">{narrative.lesson}</p>
          <Link
            href={toolPreset("message-map-builder", "nvidia")}
            data-testid="nvda-message-map"
            className="w-fit text-signal underline-offset-4 hover:underline"
          >
            See NVIDIA&apos;s message as a message map →
          </Link>
        </div>

        <p className="text-xs text-muted-foreground" data-testid="nvda-disclaimer">
          {narrative.disclaimer}
        </p>
      </div>
    </ClassToolPage>
  );
}
