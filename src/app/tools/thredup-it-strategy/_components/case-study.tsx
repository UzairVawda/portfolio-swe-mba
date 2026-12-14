"use client";

import { useRef } from "react";

import { downloadSvgAsPng } from "@/components/tools/export/export";
import { printElement } from "@/components/tools/export/print";
import { Report } from "@/components/tools/it-bet/report";
import { Button } from "@/components/ui/button";
import { thredup, thredupVerdicts } from "@/content/tools/it-bet-evaluator";

/**
 * Our team's ThredUp evaluation as a fixed, read-only report, with the call we
 * made on each initiative. The evaluator page is where anyone edits it.
 */
export function ThredupReport() {
  const heatmap = useRef<SVGSVGElement>(null);
  const report = useRef<HTMLDivElement>(null);

  return (
    <div ref={report} data-testid="thredup-report">
      <Report
        evaluation={thredup}
        verdicts={thredupVerdicts}
        heatmapRef={heatmap}
        actions={
          <div className="flex flex-wrap gap-2" data-print-hide>
            <Button
              variant="outline"
              size="sm"
              data-testid="ibe-png"
              onClick={() =>
                heatmap.current &&
                downloadSvgAsPng(heatmap.current, "thredup-it-alignment.png")
              }
            >
              Heatmap as PNG
            </Button>
            <Button
              variant="outline"
              size="sm"
              data-testid="ibe-pdf"
              onClick={() => report.current && printElement(report.current)}
            >
              Report as PDF
            </Button>
          </div>
        }
      />
    </div>
  );
}
