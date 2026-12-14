import Link from "next/link";

import { ClassToolPage } from "@/components/tools/class-tool-page";
import { classToolMetadata } from "@/components/tools/class-tool-meta";
import { thredupIntro, thredupSources } from "@/content/tools/it-bet-evaluator";
import { toolItem, toolPreset } from "@/lib/routes";

import { ThredupReport } from "./_components/case-study";

const SLUG = "thredup-it-strategy";

export const metadata = classToolMetadata(SLUG);

export default function ThredupItStrategyPage() {
  return (
    <ClassToolPage
      slug={SLUG}
      takeawaysInUse={[
        "Each initiative card asks what actually changes at ThredUp. The bets we backed build on what only ThredUp has; the one we cut is a model rivals can buy.",
        "The decision-ownership section: two of Ross & Weill's six decisions have no clear owner in the plan, and the report says so instead of guessing.",
        "Our calls follow the hidden-cost flags: pilot before scaling, and buy widely available AI instead of building it.",
      ]}
    >
      <div className="flex flex-col gap-12">
        <div className="grid gap-x-10 gap-y-3 border-l-2 border-signal pl-6 lg:grid-cols-[3fr_2fr]" data-testid="thredup-intro">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground lg:col-span-2">
            CIS 9000 team project · final recommendations
          </p>
          <p className="text-pretty text-lg leading-relaxed">{thredupIntro}</p>
          <p className="text-sm text-muted-foreground">
            I scored our final recommendations with the{" "}
            <Link href={toolItem("it-bet-evaluator")} className="text-signal underline-offset-4 hover:underline">
              IT Bet Evaluator
            </Link>
            : the goals and bets come from our deck, and each card shows where we landed. Company facts:{" "}
            {thredupSources.map((s, i) => (
              <span key={s.href}>
                {i > 0 && " · "}
                <a href={s.href} target="_blank" rel="noreferrer" className="text-signal underline-offset-4 hover:underline">
                  {s.label}
                </a>
              </span>
            ))}
            .
          </p>
        </div>

        <ThredupReport />

        <div className="flex max-w-3xl flex-col gap-3 border-l-2 border-signal pl-6" data-testid="thredup-next">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-signal">Run it yourself</p>
          <p className="text-pretty text-lg leading-relaxed">
            The same review works on any company: list its goals and IT bets, rate how well they line up, and the evaluator flags the gaps and writes the questions to ask.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href={toolPreset("it-bet-evaluator", "thredup")} data-testid="thredup-open-tool" className="w-fit text-signal underline-offset-4 hover:underline">
              Change our ThredUp scores in the evaluator →
            </Link>
            <Link href={toolPreset("it-bet-evaluator", "blank")} data-testid="thredup-try-own" className="w-fit text-signal underline-offset-4 hover:underline">
              Start on your own company →
            </Link>
          </div>
        </div>
      </div>
    </ClassToolPage>
  );
}
