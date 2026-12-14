import { describe, expect, it } from "vitest";

import { decodeState, encodeState } from "@/components/tools/share/url-state";

import { LIMITS, blankCrisis, blankMap, check, findJargon, mapSchema, presets, preset, type MessageMap } from "./message-map-builder";

const failing = (map: MessageMap) => check(map).filter((c) => !c.passed).map((c) => c.id);

const good = (): MessageMap => ({
  title: "Launch",
  audience: { who: "Sales", cares: "Quota", outcome: "Sell it" },
  core: "The new plan grows revenue by making renewals automatic.",
  points: [
    { text: "Renewals become automatic for customers.", evidence: ["Pilot: 92% renewed."] },
    { text: "Revenue grows without new headcount.", evidence: ["$2M a year."] },
    { text: "The plan starts in March.", evidence: ["Signed off by finance."] },
  ],
  ifAsked: [{ q: "What if churn rises?", a: "We pause the rollout." }],
  crisis: null,
});

describe("presets", () => {
  it("are valid maps", () => {
    for (const p of presets) expect(mapSchema.safeParse(p.map).success, p.id).toBe(true);
  });

  it("pass every check, except the blank one", () => {
    for (const p of presets.filter((p) => p.id !== "blank")) expect(failing(p.map), p.id).toEqual([]);
  });

  it("Sunnylake turns crisis mode on with all its checks; NVIDIA does not", () => {
    expect(preset("sunnylake").map.crisis).not.toBeNull();
    expect(check(preset("sunnylake").map).filter((c) => c.crisisOnly)).toHaveLength(3);
    expect(preset("nvidia").map.crisis).toBeNull();
  });

  it("link their facts to public sources", () => {
    for (const p of presets.filter((p) => p.id !== "blank")) {
      expect(p.sources?.length, p.id).toBeGreaterThan(0);
      for (const s of p.sources!) expect(s.href).toMatch(/^https:\/\//);
    }
  });

  it("never name the contractor in the Sunnylake preset", () => {
    expect(JSON.stringify(preset("sunnylake").map)).not.toMatch(/Dale|Ukrain/);
  });
});

describe("checks", () => {
  it("all pass on a well-built map", () => {
    expect(failing(good())).toEqual([]);
  });

  it("flag an empty map on every rule", () => {
    expect(failing(blankMap())).toEqual(["bottom-line-first", "core-length", "three-points", "evidence", "carry-through", "if-asked"]);
  });

  it("catch a preamble before the bottom line, and clear when it's removed", () => {
    const m = good();
    m.core = "As you know, the new plan grows revenue.";
    expect(failing(m)).toContain("bottom-line-first");
    m.core = "The new plan grows revenue.";
    expect(failing(m)).not.toContain("bottom-line-first");
  });

  it(`hold the core message to ${LIMITS.coreWords} words`, () => {
    const m = good();
    m.core = Array.from({ length: LIMITS.coreWords + 1 }, () => "revenue").join(" ");
    const c = check(m).find((x) => x.id === "core-length")!;
    expect(c.passed).toBe(false);
    expect(c.detail).toBe("26 words. Cut 1.");
  });

  it("want exactly three points, each with evidence", () => {
    const m = good();
    m.points.push({ text: "Revenue also grows abroad.", evidence: ["EU pilot."] });
    expect(failing(m)).toEqual(["three-points"]);
    m.points.pop();
    m.points[1].evidence = [" "];
    expect(failing(m)).toEqual(["evidence"]);
  });

  it("notice a point that shares no key word with the core message", () => {
    const m = good();
    m.points[2].text = "Lunch is on Fridays.";
    expect(check(m).find((x) => x.id === "carry-through")!.detail).toBe("Point 3 shares no key word with the core message.");
  });

  it("find jargon as whole words only", () => {
    expect(findJargon("We will leverage synergies going forward.")).toEqual(["leverage", "synergies", "going forward"]);
    expect(findJargon("Robustness and leverages")).toEqual([]);
  });

  it("want every expected question answered", () => {
    const m = good();
    m.ifAsked.push({ q: "Who pays?", a: "" });
    expect(check(m).find((x) => x.id === "if-asked")!.detail).toBe("1 question has no answer.");
  });

  it("add three crisis rules when crisis mode is on, and drop them when it's off", () => {
    const m = { ...good(), crisis: blankCrisis() };
    expect(failing(m)).toEqual(["crisis-honesty", "crisis-one-voice", "crisis-next-update"]);
    m.crisis = { ...blankCrisis(), know: ["Systems are down."], dontKnow: ["When they return."], spokesperson: "CEO", holding: "We are open.", nextUpdate: "6 p.m." };
    expect(failing(m)).toEqual([]);
    expect(check({ ...m, crisis: null }).some((c) => c.crisisOnly)).toBe(false);
  });

  it("explain every rule", () => {
    for (const c of check({ ...blankMap(), crisis: blankCrisis() })) {
      expect(c.why.length).toBeGreaterThan(20);
      if (!c.passed) expect(c.detail, c.id).toBeTruthy();
    }
  });
});

describe("share links", () => {
  it("restore every preset exactly", () => {
    for (const p of presets) expect(decodeState(encodeState(p.map), mapSchema)).toEqual({ ok: true, value: p.map });
  });

  it("reject a point with no evidence list", () => {
    const broken = { ...good(), points: [{ text: "x", evidence: [] }] };
    expect(decodeState(encodeState(broken), mapSchema)).toEqual({ ok: false });
  });
});
