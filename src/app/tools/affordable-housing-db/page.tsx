import { ClassToolPage } from "@/components/tools/class-tool-page";
import { classToolMetadata } from "@/components/tools/class-tool-meta";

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
      <HousingExplorer />
    </ClassToolPage>
  );
}
