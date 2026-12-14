"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { downloadSvgAsPng } from "@/components/tools/export/export";
import { printElement } from "@/components/tools/export/print";
import { decodeState, shareState, stateFromHash } from "@/components/tools/share/url-state";
import { Button } from "@/components/ui/button";
import { blankCrisis, check, mapSchema, preset, presets, type MessageMap, type Preset } from "@/content/tools/message-map-builder";
import { toolItem } from "@/lib/routes";
import { cn } from "@/lib/utils";

import { MapDiagram } from "./map-diagram";
import { MapEditor } from "./map-editor";
import { TalkingPoints } from "./talking-points";

const label = "font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground";
const FIRST: Preset["id"] = "sunnylake";

function slugify(s: string) {
  return s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40).replace(/^-|-$/g, "") || "message";
}

export function Builder() {
  const [map, setMap] = useState<MessageMap>(preset(FIRST).map);
  const [source, setSource] = useState<Preset["id"] | null>(FIRST);
  const [view, setView] = useState<"map" | "points">("map");
  const [editorOpen, setEditorOpen] = useState(false);
  const [notice, setNotice] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const diagram = useRef<SVGSVGElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const loaded = source ? preset(source) : null;
  const checks = check(map);
  const passed = checks.filter((c) => c.passed).length;

  useEffect(() => {
    const encoded = stateFromHash(window.location.hash);
    if (!encoded) {
      // Sibling pages link here with ?preset=<id>.
      const wanted = new URLSearchParams(window.location.search).get("preset");
      const match = presets.find((p) => p.id === wanted);
      if (match) queueMicrotask(() => {
        setMap(structuredClone(match.map));
        setSource(match.id);
      });
      return;
    }
    const decoded = decodeState(encoded, mapSchema);
    queueMicrotask(() => {
      if (decoded.ok) {
        setMap(decoded.value);
        setSource(null);
      } else setNotice({ kind: "error", text: "That share link looks broken or incomplete, so you're seeing the Sunnylake example instead." });
    });
  }, []);

  function load(id: Preset["id"]) {
    setMap(structuredClone(preset(id).map));
    setSource(id);
    setNotice(null);
    if (id === "blank") setEditorOpen(true);
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }

  function edit(next: MessageMap) {
    setMap(next);
    if (source && JSON.stringify(next) !== JSON.stringify(preset(source).map)) setSource(null);
  }

  async function share() {
    const copied = await shareState(map);
    setNotice({ kind: "info", text: copied ? "Link copied. Anyone who opens it sees exactly this map." : "Your link is in the address bar. Copy it from there." });
  }

  async function exportPng() {
    if (view !== "map") {
      setView("map");
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
    if (diagram.current) await downloadSvgAsPng(diagram.current, `${slugify(map.title)}-message-map.png`);
  }

  return (
    <div className="flex flex-col gap-10" data-testid="message-map-builder">
      <div className="flex flex-col gap-4">
        <p className={label}>Start from</p>
        <div className="flex flex-wrap gap-2">
          {presets.map((p) => (
            <Button key={p.id} variant={source === p.id ? "default" : "outline"} data-testid={`mm-preset-${p.id}`} aria-pressed={source === p.id} onClick={() => load(p.id)}>
              {p.label}
            </Button>
          ))}
          <Button
            variant={map.crisis ? "destructive" : "ghost"}
            data-testid="mm-crisis-toggle"
            aria-pressed={map.crisis !== null}
            onClick={() => edit({ ...map, crisis: map.crisis ? null : blankCrisis() })}
          >
            {map.crisis ? "Crisis mode: on" : "Crisis mode: off"}
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">Everything runs in your browser. Nothing you type is sent anywhere; a share link carries your map inside the link itself.</p>
        {notice && (
          <p role={notice.kind === "error" ? "alert" : "status"} data-testid="mm-notice" className={notice.kind === "error" ? "text-destructive" : "text-signal"}>
            {notice.text}
          </p>
        )}
      </div>

      {loaded?.about && (
        <div className="grid gap-x-10 gap-y-3 border-l-2 border-signal pl-6 lg:grid-cols-[3fr_2fr]" data-testid="mm-preset-note">
          <p className={`${label} lg:col-span-2`}>Worked example · BUS 9558 team project</p>
          <p className="text-pretty leading-relaxed">{loaded.about}</p>
          <p className="text-sm text-muted-foreground">
            Sources:{" "}
            {loaded.sources?.map((s, i) => (
              <span key={s.href}>
                {i > 0 && " · "}
                <a href={s.href} target="_blank" rel="noreferrer" className="text-signal underline-offset-4 hover:underline">
                  {s.label}
                </a>
              </span>
            ))}
            {loaded.id === "nvidia" && (
              <>
                {" · "}
                <Link href={toolItem("nvidia-earnings-narrative")} data-testid="mm-nvidia-link" className="text-signal underline-offset-4 hover:underline">
                  The full NVIDIA earnings story
                </Link>
              </>
            )}
          </p>
        </div>
      )}

      <section className="flex flex-col gap-4" aria-labelledby="mm-output-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 id="mm-output-heading" className="text-xl font-medium tracking-tight">
            {map.title || "Your message"}
          </h3>
          <div className="flex flex-wrap gap-2" data-print-hide>
            <div role="group" aria-label="View" className="flex rounded-lg border border-rule p-0.5">
              {(["map", "points"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  data-testid={`mm-view-${v}`}
                  onClick={() => setView(v)}
                  className={cn("rounded-md px-3 py-1 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring", view === v ? "bg-muted font-medium" : "text-muted-foreground")}
                >
                  {v === "map" ? "Message map" : "Talking points"}
                </button>
              ))}
            </div>
            <Button variant="outline" size="sm" data-testid="mm-share" onClick={share}>
              Copy share link
            </Button>
            <Button variant="outline" size="sm" data-testid="mm-png" onClick={exportPng}>
              Map as PNG
            </Button>
            <Button variant="outline" size="sm" data-testid="mm-pdf" onClick={() => output.current && printElement(output.current)}>
              Talking points as PDF
            </Button>
          </div>
        </div>
        {view === "map" && <p className="text-xs text-muted-foreground md:hidden">Scroll sideways to see all of it →</p>}
        <div className={cn(view === "map" ? "overflow-x-auto rounded-2xl border border-rule bg-card p-3" : "hidden")}>
          <MapDiagram ref={diagram} map={map} />
        </div>
        <div ref={output} className={cn(view === "points" ? "" : "hidden print:block")}>
          <TalkingPoints map={map} />
        </div>
      </section>

      <section className="flex flex-col gap-4" data-testid="mm-checks" aria-labelledby="mm-checks-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 id="mm-checks-heading" className="text-xl font-medium tracking-tight">
            Check
          </h3>
          <p className="font-mono text-xs text-muted-foreground" data-testid="mm-check-score" aria-live="polite">
            {passed} of {checks.length} passing
          </p>
        </div>
        {/* What needs fixing gets a full row with the reason; what passes
            shrinks to a tag, so a clean map doesn't read as a wall of ticks. */}
        {checks.some((c) => !c.passed) && (
          <ul className="flex flex-col border-t border-rule">
            {checks.filter((c) => !c.passed).map((c) => (
              <li key={c.id} className="flex flex-col gap-1 border-b border-rule py-3" data-testid={`mm-check-${c.id}`} data-passed={c.passed}>
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-mono text-xs uppercase tracking-[0.12em] text-destructive">⚑ Fix</span>
                  <span className="font-medium">{c.title}</span>
                  {c.crisisOnly && <span className="font-mono text-xs text-muted-foreground">Crisis</span>}
                </p>
                {c.detail && <p className="text-sm">{c.detail}</p>}
                <p className="text-sm text-muted-foreground">Why: {c.why}</p>
              </li>
            ))}
          </ul>
        )}
        {passed > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Passing checks">
            {checks.filter((c) => c.passed).map((c) => (
              <li
                key={c.id}
                className="rounded-full border border-rule px-3 py-1 text-sm"
                data-testid={`mm-check-${c.id}`}
                data-passed={c.passed}
              >
                <span className="text-signal">✓</span> {c.title}
                {c.crisisOnly && <span className="ml-1.5 font-mono text-xs text-muted-foreground">Crisis</span>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="group" open={editorOpen} onToggle={(e) => setEditorOpen(e.currentTarget.open)} data-testid="mm-edit">
        <summary className="cursor-pointer text-xl font-medium tracking-tight">Build or edit the map</summary>
        <div className="mt-6">
          <MapEditor value={map} onChange={edit} />
        </div>
      </details>
    </div>
  );
}
