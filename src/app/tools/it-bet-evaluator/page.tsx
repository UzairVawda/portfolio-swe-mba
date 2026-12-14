import { ClassToolPage } from "@/components/tools/class-tool-page";
import { classToolMetadata } from "@/components/tools/class-tool-meta";

import { Evaluator } from "./_components/evaluator";

const SLUG = "it-bet-evaluator";

export const metadata = classToolMetadata(SLUG);

export default function ItBetEvaluatorPage() {
  return (
    <ClassToolPage
      slug={SLUG}
      takeawaysInUse={[
        "The heatmap and the “changes the business?” lens: a bet that serves no goal, changes no work, or is easy to copy gets flagged.",
        "The decision-ownership lens: Ross & Weill's six decisions, and a flag for each one left to IT alone or to nobody.",
        "The hidden-costs lens, and every flag showing the rule behind it, so the report can be judged by its reasoning.",
      ]}
    >
      <Evaluator />
    </ClassToolPage>
  );
}
