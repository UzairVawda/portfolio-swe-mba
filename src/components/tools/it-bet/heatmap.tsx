import { forwardRef } from "react";

import { wrapText } from "@/components/tools/export/wrap";
import { RATINGS, RULES_CONFIG, type Evaluation } from "@/content/tools/it-bet-evaluator";
import { cn } from "@/lib/utils";

const LABEL_W = 230;
const CELL_W = 118;
const CELL_H = 46;
const PAD = 12;

/**
 * Initiatives × goals. Every cell shows its score as a number and a word, so
 * the colour is never the only signal. Plain SVG so it exports as a PNG.
 */
export const Heatmap = forwardRef<SVGSVGElement, { evaluation: Evaluation }>(function Heatmap({ evaluation }, ref) {
  const { goals, initiatives, ratings, company } = evaluation;
  const headLines = Math.max(1, ...goals.map((g, i) => wrapText(g || `Goal ${i + 1}`, 17, 3).length));
  const HEAD_H = 22 + headLines * 13;
  const width = PAD * 2 + LABEL_W + goals.length * CELL_W;
  const height = PAD * 2 + HEAD_H + initiatives.length * CELL_H + 22;
  const supported = goals.map((_, g) => ratings.some((row) => row[g] >= RULES_CONFIG.supportThreshold));
  const useful = initiatives.map((_, i) => ratings[i].some((v) => v >= RULES_CONFIG.supportThreshold));

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full"
      style={{ minWidth: `${Math.min(width, 600)}px` }}
      role="img"
      aria-label={`Alignment heatmap for ${company || "your company"}: ${initiatives.length} initiatives against ${goals.length} goals`}
      data-testid="heatmap"
    >
      {goals.map((goal, g) => {
        const lines = wrapText(goal || `Goal ${g + 1}`, 17, 3);
        const x = PAD + LABEL_W + g * CELL_W + CELL_W / 2;
        return (
          <text key={g} x={x} y={PAD + HEAD_H - 8 - (lines.length - 1) * 13} textAnchor="middle" className={cn("text-[11px] font-medium", supported[g] ? "fill-foreground" : "fill-destructive")}>
            {lines.map((line, k) => (
              <tspan key={k} x={x} dy={k ? 13 : 0}>
                {line}
              </tspan>
            ))}
          </text>
        );
      })}

      {initiatives.map((name, i) => {
        const y = PAD + HEAD_H + i * CELL_H;
        const lines = wrapText(name || `Initiative ${i + 1}`, 34, 2);
        return (
          <g key={i}>
            <text x={PAD} y={y + CELL_H / 2 + 4 - (lines.length - 1) * 6.5} className={cn("text-[11px]", useful[i] ? "fill-foreground" : "fill-destructive")}>
              {lines.map((line, k) => (
                <tspan key={k} x={PAD} dy={k ? 13 : 0}>
                  {line}
                </tspan>
              ))}
            </text>
            {goals.map((_, g) => {
              const v = ratings[i][g];
              const x = PAD + LABEL_W + g * CELL_W;
              return (
                <g key={g}>
                  <rect x={x + 2} y={y + 2} width={CELL_W - 4} height={CELL_H - 4} rx={4} className="fill-background stroke-rule" strokeWidth={1} />
                  {v > 0 && <rect x={x + 2} y={y + 2} width={CELL_W - 4} height={CELL_H - 4} rx={4} className="fill-signal" opacity={0.1 + v * 0.15} />}
                  <text x={x + CELL_W / 2} y={y + CELL_H / 2 + 4} textAnchor="middle" className={cn("font-mono text-[12px]", "fill-foreground", v >= 2 && "font-semibold")}>
                    {v} · {RATINGS[v].label}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      <text x={PAD} y={height - PAD} className="fill-muted-foreground text-[10px]">
        Score 0–3: how much each initiative supports each goal. Red labels: a goal with no score of {RULES_CONFIG.supportThreshold}+, or an initiative with none.
      </text>
    </svg>
  );
});
