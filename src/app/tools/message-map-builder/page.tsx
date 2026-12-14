import { ClassToolPage } from "@/components/tools/class-tool-page";
import { classToolMetadata } from "@/components/tools/class-tool-meta";

import { Builder } from "./_components/builder";

const SLUG = "message-map-builder";

export const metadata = classToolMetadata(SLUG);

export default function MessageMapBuilderPage() {
  return (
    <ClassToolPage
      slug={SLUG}
      takeawaysInUse={[
        "The builder itself: audience first, one core message, three points with evidence, the hard questions answered ahead of time, and a check that holds the bottom line to the top.",
        "Crisis mode, loaded with my Sunnylake talking points: who hears first, what we know and don't, one spokesperson, one holding statement, and when we speak next.",
        "The NVIDIA preset maps the story NVIDIA told on its call. The same numbers, framed around next year, moved the stock.",
      ]}
    >
      <div className="flex flex-col gap-8">
        <Builder />
        <p className="text-xs text-muted-foreground" data-testid="mm-reading">
          Course reading behind this tool: Mai & Akerson, <cite>The Leader as Communicator</cite>.
        </p>
      </div>
    </ClassToolPage>
  );
}
