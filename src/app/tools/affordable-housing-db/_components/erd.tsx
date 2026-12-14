"use client";

import { useRef, useState } from "react";

import { downloadSvgAsPng } from "@/components/tools/export/export";
import {
  DIAGRAM,
  columns,
  designDecision,
  relationships,
  tables,
  type TableName,
} from "@/content/tools/affordable-housing-db";
import { cn } from "@/lib/utils";

const HEADER = 26;
const ROW = 15;
const label = "font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground";

export function boxHeight(name: TableName) {
  return HEADER + 10 + columns[name].length * ROW;
}

function centre(name: TableName) {
  const t = tables[name];
  return { x: t.x + DIAGRAM.boxWidth / 2, y: t.y + boxHeight(name) / 2 };
}

/** Where the line from a box's centre towards (tx, ty) leaves the box. */
function edgePoint(name: TableName, tx: number, ty: number) {
  const c = centre(name);
  const dx = tx - c.x;
  const dy = ty - c.y;
  const hw = DIAGRAM.boxWidth / 2;
  const hh = boxHeight(name) / 2;
  const s = Math.min(hw / Math.abs(dx || 1e-9), hh / Math.abs(dy || 1e-9));
  return { x: c.x + dx * s, y: c.y + dy * s };
}

/** UML class diagram drawn from the schema data. Click a class for detail. */
export function Erd() {
  const [selected, setSelected] = useState<TableName | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const names = Object.keys(tables) as TableName[];
  const related = (r: (typeof relationships)[number]) => selected && (r.parent === selected || r.child === selected);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          13 tables, 21 relationships. Select a table to see its keys and relationships in plain English.
        </p>
        <button
          type="button"
          data-testid="erd-export"
          onClick={() => svgRef.current && downloadSvgAsPng(svgRef.current, "affordable-housing-erd.png")}
          className="rounded-full border border-rule px-4 py-1.5 text-sm outline-none hover:border-rule-strong focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Download PNG
        </button>
      </div>

      <div className="flex flex-col gap-6">
        <p className="text-xs text-muted-foreground md:hidden">Scroll sideways to see all of it →</p>
        <div className="overflow-x-auto rounded-2xl border border-rule bg-card p-2">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${DIAGRAM.width} ${DIAGRAM.height}`}
            className="h-auto w-full min-w-[44rem]"
            role="group"
            aria-label="Entity relationship diagram of the 13-table affordable housing database"
            data-testid="erd"
          >
            {relationships.map((r) => {
              const pc = centre(r.parent);
              const cc = centre(r.child);
              const a = edgePoint(r.parent, cc.x, cc.y);
              const b = edgePoint(r.child, pc.x, pc.y);
              const near = (from: { x: number; y: number }, to: { x: number; y: number }) => ({
                x: from.x + (to.x - from.x) * 0.12,
                y: from.y + (to.y - from.y) * 0.12,
              });
              const la = near(a, b);
              const lb = near(b, a);
              const on = related(r);
              return (
                <g key={`${r.child}.${r.fk}`} className={cn(selected && !on && "opacity-25")}>
                  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={on ? "stroke-signal" : "stroke-muted-foreground"} strokeWidth={on ? 1.75 : 1} />
                  <text x={la.x} y={la.y - 4} textAnchor="middle" className="fill-foreground font-mono text-[10px]">{r.parentMultiplicity}</text>
                  <text x={lb.x} y={lb.y - 4} textAnchor="middle" className="fill-foreground font-mono text-[10px]">{r.childMultiplicity}</text>
                  <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 4} textAnchor="middle" className="fill-muted-foreground text-[11px]">{r.verb}</text>
                </g>
              );
            })}
            {names.map((name) => {
              const t = tables[name];
              const active = selected === name;
              return (
                <g
                  key={name}
                  role="button"
                  tabIndex={0}
                  aria-pressed={active}
                  aria-label={`${name}: ${columns[name].length} columns`}
                  data-testid={`erd-table-${name}`}
                  onClick={() => setSelected(active ? null : name)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(active ? null : name);
                    }
                  }}
                  className="cursor-pointer outline-none [&:focus-visible>rect:first-child]:stroke-signal [&:focus-visible>rect:first-child]:stroke-[3]"
                >
                  <rect x={t.x} y={t.y} width={DIAGRAM.boxWidth} height={boxHeight(name)} rx={4} className={cn("fill-background", active ? "stroke-signal" : "stroke-foreground")} strokeWidth={active ? 2.5 : 1.25} />
                  <line x1={t.x} x2={t.x + DIAGRAM.boxWidth} y1={t.y + HEADER} y2={t.y + HEADER} className="stroke-foreground" strokeWidth={1} />
                  <text x={t.x + DIAGRAM.boxWidth / 2} y={t.y + 17} textAnchor="middle" className="fill-foreground text-[12px] font-semibold">{name}</text>
                  {columns[name].map((c, i) => (
                    <text key={c.name} x={t.x + 8} y={t.y + HEADER + 16 + i * ROW} className={cn("font-mono text-[10px]", c.pk ? "fill-foreground font-semibold" : "fill-muted-foreground")}>
                      {c.name}
                      {c.pk ? " (PK)" : c.fk ? " (FK)" : ""}
                    </text>
                  ))}
                </g>
              );
            })}
          </svg>
        </div>

        <aside className="flex flex-col gap-4" aria-live="polite" data-testid="erd-panel">
          {selected ? <TableDetail name={selected} /> : <Decision />}
        </aside>
      </div>
    </div>
  );
}

function TableDetail({ name }: { name: TableName }) {
  const rels = relationships.filter((r) => r.parent === name || r.child === name);
  return (
    <div className="grid gap-x-10 gap-y-4 rounded-2xl border border-signal/40 p-5 md:grid-cols-2">
      <div className="md:col-span-2">
        <h3 className="text-lg font-medium">{name}</h3>
        <p className="text-sm text-muted-foreground">{tables[name].about}</p>
      </div>
      <ul className="flex flex-col gap-1 font-mono text-xs">
        {columns[name].map((c) => (
          <li key={c.name} className="flex justify-between gap-2">
            <span className={c.pk ? "font-semibold" : ""}>{c.name}</span>
            <span className="text-muted-foreground">
              {c.pk ? "PK " : ""}
              {c.fk ? `FK → ${c.fk} ` : ""}
              {c.nullable ? "nullable" : ""}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2">
        <p className={label}>Relationships</p>
        <ul className="flex list-disc flex-col gap-1.5 pl-4 text-sm leading-relaxed">
          {rels.map((r) => (
            <li key={`${r.child}.${r.fk}`}>{r.sentence}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Decision() {
  return (
    <div className="grid gap-x-8 gap-y-3 rounded-2xl border border-rule bg-muted/40 p-5 text-sm leading-relaxed md:grid-cols-3" data-testid="erd-decision">
      <p className={cn(label, "text-signal md:col-span-3")}>{designDecision.title}</p>
      <p><span className="font-medium">Before:</span> {designDecision.before}</p>
      <p><span className="font-medium">After:</span> {designDecision.after}</p>
      <p className="text-muted-foreground">{designDecision.why}</p>
    </div>
  );
}
