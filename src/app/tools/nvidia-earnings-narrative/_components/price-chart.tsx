import type { PriceRow, Source } from "@/content/tools/nvidia-earnings-narrative";

const W = 720;
const H = 260;
const PAD = { top: 16, right: 96, bottom: 28, left: 40 };

/** Indexes each series to its first value = 100. */
export function indexSeries(rows: readonly PriceRow[]) {
  const [, nvda0, ixic0] = rows[0];
  return rows.map(([date, nvda, ixic]) => ({
    date,
    nvda: (nvda / nvda0) * 100,
    nasdaq: (ixic / ixic0) * 100,
  }));
}

/**
 * NVDA against the Nasdaq Composite, both indexed to the first day. Plain
 * SVG from hand-entered data, no chart library. The lines are told apart by
 * dash pattern and direct labels as well as colour; the full data sits in a
 * table below for screen readers and anyone who wants the numbers.
 */
export function PriceChart({
  rows,
  marks,
  sources,
}: {
  rows: readonly PriceRow[];
  /** Dates to call out with a vertical rule and a label. */
  marks: { date: string; label: string }[];
  sources: Source[];
}) {
  const points = indexSeries(rows);
  const values = points.flatMap((p) => [p.nvda, p.nasdaq]);
  const lo = Math.floor(Math.min(...values) / 5) * 5;
  const hi = Math.ceil(Math.max(...values) / 5) * 5;
  const x = (i: number) =>
    PAD.left + (i / (points.length - 1)) * (W - PAD.left - PAD.right);
  const y = (v: number) =>
    PAD.top + (1 - (v - lo) / (hi - lo)) * (H - PAD.top - PAD.bottom);
  const path = (key: "nvda" | "nasdaq") =>
    points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p[key]).toFixed(1)}`).join("");
  const ticks = Array.from({ length: (hi - lo) / 5 + 1 }, (_, i) => lo + i * 5);
  const last = points.at(-1)!;
  const first = points[0].date;
  const end = last.date;

  return (
    <figure className="flex flex-col gap-3" data-testid="nvda-chart">
      <figcaption className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
        NVDA vs. Nasdaq Composite, indexed ({first} = 100)
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full"
        role="img"
        aria-label={`NVDA ended at ${last.nvda.toFixed(1)} and the Nasdaq at ${last.nasdaq.toFixed(1)} on ${end}, indexed to 100 on ${first}.`}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-rule" strokeWidth={1} />
            <text x={PAD.left - 6} y={y(t) + 4} textAnchor="end" className="fill-muted-foreground font-mono text-[10px]">
              {t}
            </text>
          </g>
        ))}
        {marks.map((mark) => {
          const i = points.findIndex((p) => p.date === mark.date);
          if (i === -1) return null;
          return (
            <g key={mark.date}>
              <line x1={x(i)} x2={x(i)} y1={PAD.top} y2={H - PAD.bottom} className="stroke-muted-foreground" strokeDasharray="2 3" />
              <text x={x(i)} y={H - 8} textAnchor="middle" className="fill-muted-foreground font-mono text-[10px]">
                {mark.label}
              </text>
            </g>
          );
        })}
        <path d={path("nasdaq")} fill="none" className="stroke-muted-foreground" strokeWidth={1.5} strokeDasharray="5 4" />
        <path d={path("nvda")} fill="none" className="stroke-signal" strokeWidth={2.25} />
        <text x={W - PAD.right + 8} y={y(last.nvda) + 4} textAnchor="start" className="fill-signal font-mono text-[11px]">
          NVDA {last.nvda.toFixed(1)}
        </text>
        <text x={W - PAD.right + 8} y={y(last.nasdaq) + 4} textAnchor="start" className="fill-muted-foreground font-mono text-[11px]">
          Nasdaq {last.nasdaq.toFixed(1)}
        </text>
      </svg>
      <details className="text-sm text-muted-foreground">
        <summary className="cursor-pointer font-mono text-xs uppercase tracking-[0.16em]">
          The data
        </summary>
        <div className="mt-3 max-h-64 overflow-auto rounded-lg border border-rule">
          <table className="w-full text-left font-mono text-xs">
            <thead className="sticky top-0 bg-card">
              <tr>
                <th scope="col" className="px-3 py-2">Date</th>
                <th scope="col" className="px-3 py-2 text-right">NVDA close</th>
                <th scope="col" className="px-3 py-2 text-right">Nasdaq close</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([date, nvda, ixic]) => (
                <tr key={date} className="border-t border-rule">
                  <td className="px-3 py-1.5">{date}</td>
                  <td className="px-3 py-1.5 text-right">{nvda.toFixed(2)}</td>
                  <td className="px-3 py-1.5 text-right">{ixic.toLocaleString("en-US", { minimumFractionDigits: 2 })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className="text-xs text-muted-foreground">
        Sources:{" "}
        {sources.map((source, i) => (
          <span key={source.href}>
            {i ? " · " : ""}
            <a href={source.href} target="_blank" rel="noreferrer noopener" className="underline underline-offset-2 hover:text-foreground">
              {source.label}
            </a>
          </span>
        ))}
      </p>
    </figure>
  );
}
