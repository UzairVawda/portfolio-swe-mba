import { describe, expect, it } from "vitest";

import { move, narrative, priceSources, prices, steps, type Source } from "./nvidia-earnings-narrative";

const allSources: Source[] = [...steps.flatMap((s) => s.sources), ...priceSources];

describe("steps", () => {
  it("has at least one source on every step", () => {
    for (const step of steps) expect(step.sources.length, step.id).toBeGreaterThan(0);
  });

  it("links every source over https, with a label", () => {
    for (const source of allSources) {
      expect(source.href).toMatch(/^https:\/\//);
      expect(source.label.trim().length).toBeGreaterThan(0);
    }
  });

  it("marks exactly one step as Uzair's, and it is the release", () => {
    const mine = steps.filter((s) => s.mine);
    expect(mine.map((s) => s.id)).toEqual(["release"]);
  });

  it("has unique ids and runs in date order", () => {
    expect(new Set(steps.map((s) => s.id)).size).toBe(steps.length);
    const dates = steps.map((s) => s.date);
    expect(dates).toEqual([...dates].sort());
  });

  it("fills every field the page renders", () => {
    for (const step of steps) {
      for (const field of ["when", "title", "said", "reported", "reaction", "assessment"] as const) {
        expect(step[field].trim().length, `${step.id}.${field}`).toBeGreaterThan(0);
      }
      expect(step.figures.length, step.id).toBeGreaterThan(0);
    }
  });

  // Copyright rule for this repo: any direct quote is under 15 words, and at
  // most one per step.
  it("keeps quotes short and rare", () => {
    for (const step of steps) {
      const text = [step.said, step.reported, step.reaction, step.assessment].join(" ");
      const quotes = [...text.matchAll(/“([^”]+)”/g)].map((m) => m[1]);
      const fromSources = quotes.filter((q) => !/^(can this last\?|how big can this get\?)$/i.test(q));
      expect(fromSources.length, step.id).toBeLessThanOrEqual(1);
      for (const quote of quotes) expect(quote.split(/\s+/).length).toBeLessThan(15);
    }
  });
});

describe("prices", () => {
  it("covers May 29 to Sept 4, 2026 in date order with no duplicates", () => {
    const dates = prices.map((row) => row[0]);
    expect(dates[0]).toBe("2026-05-29");
    expect(dates.at(-1)).toBe("2026-09-04");
    expect(dates).toEqual([...dates].sort());
    expect(new Set(dates).size).toBe(dates.length);
  });

  it("holds plausible closes", () => {
    for (const [, nvda, ixic] of prices) {
      expect(nvda).toBeGreaterThan(100);
      expect(nvda).toBeLessThan(400);
      expect(ixic).toBeGreaterThan(20_000);
      expect(ixic).toBeLessThan(35_000);
    }
  });

  // The moves the team presented, recomputed from the raw closes.
  it("reproduces the deck's verified moves", () => {
    expect(move("nvda", "2026-08-25", "2026-08-26")).toBe(-1.6);
    expect(move("nvda", "2026-08-26", "2026-08-27")).toBe(8.7);
    expect(move("nvda", "2026-08-17", "2026-08-26")).toBe(-6.8);
  });

  it("throws on a date with no close", () => {
    expect(() => move("nvda", "2026-08-29", "2026-08-31")).toThrow(/No price/);
  });

  it("shows the computed moves on the timeline", () => {
    const nextDay = steps.find((s) => s.id === "next-day")!;
    expect(nextDay.figures[0].value).toBe("+8.7%");
    const runUp = steps.find((s) => s.id === "run-up")!;
    expect(runUp.figures[0].value).toBe("−6.8%");
  });
});

describe("narrative copy", () => {
  it("carries the not-investment-advice note", () => {
    expect(narrative.disclaimer).toMatch(/not investment advice/i);
  });
});
