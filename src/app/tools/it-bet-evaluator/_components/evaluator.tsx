"use client";

import { useEffect, useRef, useState } from "react";

import { downloadSvgAsPng } from "@/components/tools/export/export";
import { printElement } from "@/components/tools/export/print";
import { decodeState, shareState, stateFromHash } from "@/components/tools/share/url-state";
import { Button } from "@/components/ui/button";
import {
  blankEvaluation,
  evaluationSchema,
  thredup,
  thredupIntro,
  thredupSources,
  thredupVerdicts,
  type Evaluation,
} from "@/content/tools/it-bet-evaluator";

import { Editor } from "./editor";
import { Report } from "./report";

const label = "font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground";

const same = (a: Evaluation, b: Evaluation) => JSON.stringify(a) === JSON.stringify(b);

function slugify(name: string) {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "company";
}

export function Evaluator() {
  const [evaluation, setEvaluation] = useState<Evaluation>(thredup);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const heatmap = useRef<SVGSVGElement>(null);
  const report = useRef<HTMLDivElement>(null);
  const isPreset = same(evaluation, thredup);

  // A share link carries the whole evaluation in the URL fragment. It can only
  // be read after hydration, because the page itself is static.
  useEffect(() => {
    const encoded = stateFromHash(window.location.hash);
    if (!encoded) return;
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
          <Button variant={isPreset && !editing ? "default" : "outline"} data-testid="ibe-preset" onClick={() => load(thredup, false)}>
            ThredUp: our team&apos;s analysis
          </Button>
          <Button variant={editing && !isPreset ? "default" : "outline"} data-testid="ibe-try" onClick={() => load(blankEvaluation(), true)}>
            Try your own company
          </Button>
          {!editing && (
            <Button variant="ghost" data-testid="ibe-edit" onClick={() => setEditing(true)}>
              Edit these answers
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">Everything runs in your browser. Nothing you type is sent anywhere; a share link carries your answers inside the link itself.</p>
        {notice && (
          <p role={notice.kind === "error" ? "alert" : "status"} data-testid="ibe-notice" className={notice.kind === "error" ? "text-destructive" : "text-signal"}>
            {notice.text}
          </p>
        )}
      </div>

      {isPreset && (
        <div className="flex max-w-3xl flex-col gap-3 border-l-2 border-signal pl-6" data-testid="ibe-preset-note">
          <p className={label}>Worked example · CIS 9000 team project</p>
          <p className="text-pretty leading-relaxed">{thredupIntro}</p>
          <p className="text-sm text-muted-foreground">
            I scored our final recommendations with this tool: the goals and bets come from our deck, and each card shows where we landed. Company facts:{" "}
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
      )}

      {editing && <Editor value={evaluation} onChange={setEvaluation} />}

      <div className="flex flex-col gap-4">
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
        <div ref={report}>
          <Report evaluation={evaluation} verdicts={isPreset ? thredupVerdicts : undefined} heatmapRef={heatmap} />
        </div>
      </div>
    </div>
  );
}
