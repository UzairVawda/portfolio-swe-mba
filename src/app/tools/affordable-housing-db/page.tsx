import Link from "next/link";

import { ClassToolPage } from "@/components/tools/class-tool-page";
import { classToolMetadata } from "@/components/tools/class-tool-meta";
import { toolPreset } from "@/lib/routes";

import { HousingExplorer } from "./_components/housing-explorer";

const SLUG = "affordable-housing-db";

export const metadata = classToolMetadata(SLUG);

export default function AffordableHousingDbPage() {
  return (
    <ClassToolPage
      slug={SLUG}
      takeawaysInUse={[
        "The Design tab: 13 tables and 21 relationships, each written as a plain sentence, and the one decision that reshaped them.",
        "The Normalization tab walks a draft from unnormalized to BCNF, with our two real lessons: ZipCode → Borough, and the Unit table's second key.",
        "The Ask tab runs real SQL in your browser: joins, GROUP BY/HAVING and subqueries answering a housing manager's questions, plus a foreign key stopping bad data.",
      ]}
    >
      <div className="flex flex-col gap-12">
        <HousingExplorer />
        <div className="flex max-w-3xl flex-col gap-3 border-l-2 border-signal pl-6" data-testid="housing-next">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-signal">Run it yourself</p>
          <p className="text-pretty text-lg leading-relaxed">
            The normalization step works on any table: list its columns and what determines what, and the checker finds the keys, the normal form and the split.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href={toolPreset("normalization-checker", "property")} data-testid="housing-open-checker" className="w-fit text-signal underline-offset-4 hover:underline">
              Check our Property draft →
            </Link>
            <Link href={toolPreset("normalization-checker", "blank")} className="w-fit text-signal underline-offset-4 hover:underline">
              Check your own table →
            </Link>
          </div>
        </div>
      </div>
    </ClassToolPage>
  );
}
