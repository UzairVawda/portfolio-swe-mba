"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { downloadSvgAsPng } from "@/components/tools/export/export";
import { printElement } from "@/components/tools/export/print";
import { decodeState, shareState, stateFromHash } from "@/components/tools/share/url-state";
import { Button } from "@/components/ui/button";
import {
  blankEvaluation,
  evaluationSchema,
  thredup,
  type Evaluation,
} from "@/content/tools/it-bet-evaluator";
import { toolItem } from "@/lib/routes";

import { Editor } from "./editor";
import { Report } from "@/components/tools/it-bet/report";

const same = (a: Evaluation, b: Evaluation) => JSON.stringify(a) === JSON.stringify(b);

function slugify(name: string) {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "company";
}

export function Evaluator() {
  const [evaluation, setEvaluation] = useState<Evaluation>(thredup);
  // This page is the tool, so the inputs are open from the start. The ThredUp
  // answers fill them so a first visit shows a finished report, not a form.
  const [editing, setEditing] = useState(true);
  const [notice, setNotice] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const heatmap = useRef<SVGSVGElement>(null);
  const report = useRef<HTMLDivElement>(null);
  const isPreset = same(evaluation, thredup);
  const isBlank = same(evaluation, blankEvaluation());

  // A share link carries the whole evaluation in the URL fragment. It can only
  // be read after hydration, because the page itself is static.
  useEffect(() => {
    const encoded = stateFromHash(window.location.hash);
    if (!encoded) {
      // The ThredUp case study links here with ?preset=thredup or ?preset=blank.
      const wanted = new URLSearchParams(window.location.search).get("preset");
      if (wanted === "blank") queueMicrotask(() => setEvaluation(blankEvaluation()));
      return;
    }
    const decoded = decodeState(encoded, evaluationSchema);
    queueMicrotask(() => {
      if (decoded.ok) setEvaluation(decoded.value);
      else setNotice({ kind: "error", text: "That share link looks broken or incomplete, so you're seeing our ThredUp example instead." });
    });
  }, []);

  function load(next: Evaluation, edit: boolean) {
    setEvaluation(next);
    setEditing(edit);
    setNotice(null);
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }

  async function share() {
    const copied = await shareState(evaluation);
    setNotice({ kind: "info", text: copied ? "Link copied. Anyone who opens it sees exactly this report." : "Your link is in the address bar. Copy it from there." });
  }

  return (
    <div className="flex flex-col gap-10" data-testid="it-bet-evaluator">
      <div className="flex flex-col gap-4" data-print-hide>
        <div className="flex flex-wrap gap-2">
          <Button variant={isPreset ? "default" : "outline"} aria-pressed={isPreset} data-testid="ibe-preset" onClick={() => load(thredup, true)}>
            ThredUp example
          </Button>
          <Button variant={isBlank ? "default" : "outline"} aria-pressed={isBlank} data-testid="ibe-try" onClick={() => load(blankEvaluation(), true)}>
            Start blank
          </Button>
          <Button variant="ghost" data-testid="ibe-edit" aria-expanded={editing} onClick={() => setEditing((open) => !open)}>
            {editing ? "Hide the inputs" : "Show the inputs"}
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">Everything runs in your browser. Nothing you type is sent anywhere; a share link carries your answers inside the link itself.</p>
        {notice && (
          <p role={notice.kind === "error" ? "alert" : "status"} data-testid="ibe-notice" className={notice.kind === "error" ? "text-destructive" : "text-signal"}>
            {notice.text}
          </p>
        )}
      </div>

      {isPreset && (
        <p className="text-sm text-muted-foreground" data-testid="ibe-preset-note">
          Loaded with our team&apos;s ThredUp scores as an example. Change anything, or{" "}
          <Link href={toolItem("thredup-it-strategy")} className="text-signal underline-offset-4 hover:underline">
            read the ThredUp case study
          </Link>{" "}
          for the calls we made and why.
        </p>
      )}

      {editing && <Editor value={evaluation} onChange={setEvaluation} />}

      <div className="flex flex-col gap-4">
        <div ref={report}>
          <Report evaluation={evaluation} heatmapRef={heatmap} actions={
        <div className="flex flex-wrap gap-2" data-print-hide>
          <Button variant="outline" size="sm" data-testid="ibe-share" onClick={share}>
            Copy share link
          </Button>
          <Button variant="outline" size="sm" data-testid="ibe-png" onClick={() => heatmap.current && downloadSvgAsPng(heatmap.current, `${slugify(evaluation.company)}-it-alignment.png`)}>
            Heatmap as PNG
          </Button>
          <Button variant="outline" size="sm" data-testid="ibe-pdf" onClick={() => report.current && printElement(report.current)}>
            Report as PDF
          </Button>
        </div>
          } />
        </div>
      </div>
    </div>
  );
}
