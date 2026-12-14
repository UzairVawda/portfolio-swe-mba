import { forwardRef } from "react";

import { wrapText } from "@/components/tools/export/wrap";
import type { MessageMap } from "@/content/tools/message-map-builder";

const W = 960;
const COL = 290;
const GAP = 25;
const LINE = 15;

/**
 * Core message on top, one column per supporting point, evidence under each.
 * Plain SVG so it exports as a PNG in either theme.
 */
export const MapDiagram = forwardRef<SVGSVGElement, { map: MessageMap }>(function MapDiagram({ map }, ref) {
  const core = wrapText(map.core || "Your core message", 70, 3);
  const coreH = 46 + core.length * 20;
  const points = map.points.slice(0, 3);
  const cols = Math.max(points.length, 1);
  const colW = Math.min(COL, (W - 40 - GAP * (cols - 1)) / cols);
  const startX = (W - (cols * colW + (cols - 1) * GAP)) / 2;
  const chars = Math.floor(colW / 6.4);
  const pointTop = 40 + coreH + 50;

  const laid = points.map((p, i) => {
    const head = wrapText(p.text || `Point ${i + 1}`, chars - 2, 4);
    const ev = p.evidence.filter((e) => e.trim()).map((e) => wrapText(e, chars - 4, 4));
    const headH = 20 + head.length * LINE;
    const evH = ev.reduce((sum, lines) => sum + lines.length * 13 + 12, 0);
    return { head, ev, headH, x: startX + i * (colW + GAP), h: headH + evH + 14 };
  });
  const H = pointTop + Math.max(0, ...laid.map((l) => l.h)) + 30;

  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[40rem]" role="img" aria-label={`Message map: ${map.core}`} data-testid="mm-diagram">
      <rect x={60} y={20} width={W - 120} height={coreH} rx={14} className="fill-signal" opacity={0.14} />
      <rect x={60} y={20} width={W - 120} height={coreH} rx={14} className="fill-none stroke-signal" strokeWidth={1.5} />
      <text x={W / 2} y={42} textAnchor="middle" className="fill-signal font-mono text-[10px] uppercase tracking-[0.16em]">
        CORE MESSAGE
      </text>
      <text x={W / 2} y={64} textAnchor="middle" className="fill-foreground text-[15px] font-semibold">
        {core.map((line, k) => (
          <tspan key={k} x={W / 2} dy={k ? 20 : 0}>
            {line}
          </tspan>
        ))}
      </text>

      {laid.map((l, i) => {
        const cx = l.x + colW / 2;
        let y = pointTop + l.headH + 6;
        return (
          <g key={i}>
            <line x1={W / 2} y1={20 + coreH} x2={cx} y2={pointTop} className="stroke-rule-strong" strokeWidth={1.25} />
            <rect x={l.x} y={pointTop} width={colW} height={l.h} rx={10} className="fill-background stroke-rule-strong" strokeWidth={1} />
            <text x={l.x + 12} y={pointTop + 20} className="fill-foreground text-[12px] font-semibold">
              {l.head.map((line, k) => (
                <tspan key={k} x={l.x + 12} dy={k ? LINE : 0}>
                  {k === 0 ? `${i + 1}. ${line}` : line}
                </tspan>
              ))}
            </text>
            <line x1={l.x + 12} x2={l.x + colW - 12} y1={pointTop + l.headH - 4} y2={pointTop + l.headH - 4} className="stroke-rule" />
            {l.ev.map((lines, k) => {
              const top = y;
              y += lines.length * 13 + 12;
              return (
                <text key={k} x={l.x + 22} y={top + 8} className="fill-muted-foreground text-[11px]">
                  {lines.map((line, j) => (
                    <tspan key={j} x={j === 0 ? l.x + 12 : l.x + 22} dy={j ? 13 : 0}>
                      {j === 0 ? `– ${line}` : line}
                    </tspan>
                  ))}
                </text>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
});
