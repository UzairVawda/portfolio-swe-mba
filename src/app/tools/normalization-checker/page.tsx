import { ClassToolPage } from "@/components/tools/class-tool-page";
import { classToolMetadata } from "@/components/tools/class-tool-meta";

import { Checker } from "./_components/checker";

const SLUG = "normalization-checker";

export const metadata = classToolMetadata(SLUG);

export default function NormalizationCheckerPage() {
  return (
    <ClassToolPage
      slug={SLUG}
      takeawaysInUse={[
        "The tool starts where design does: name the columns and write down what determines what, before deciding on any tables.",
        "The checker itself: keys, normal form and every violation explained, including the lesson from our Unit table, where a second key is not a reason to split.",
        "Each table in the BCNF split shows its key, and the keys are what let the database enforce its own rules. The trade-off panel shows what a split can no longer enforce.",
      ]}
    >
      <Checker />
    </ClassToolPage>
  );
}
