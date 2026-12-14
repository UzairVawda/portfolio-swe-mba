import { describe, expect, it } from "vitest";

import { decodeState, encodeState } from "@/components/tools/share/url-state";

import {
  DECISIONS,
  MAX_QUESTIONS,
  QUESTION_PRIORITY,
  RULES,
  RULES_CONFIG,
  addGoal,
  addInitiative,
  blankEvaluation,
  evaluate,
  evaluationSchema,
  gaps,
  questions,
  removeGoal,
  removeInitiative,
  setRating,
  skipLens,
  startLens,
  thredup,
  thredupSources,
  thredupVerdicts,
  type Evaluation,
  type Flag,
  type RuleId,
} from "./it-bet-evaluator";

const rules = (e: Evaluation) => evaluate(e).map((f) => `${f.rule}: ${f.subject}`);

describe("ThredUp preset", () => {
  it("is a valid evaluation with every lens completed", () => {
    expect(evaluationSchema.safeParse(thredup).success).toBe(true);
    expect(thredup.change).not.toBeNull();
    expect(thredup.costs).not.toBeNull();
    expect(thredup.ownership).toHaveLength(DECISIONS.length);
    expect(thredupVerdicts).toHaveLength(thredup.initiatives.length);
  });

  it("gives every initiative a call and the deck's note", () => {
    for (const { call, note } of thredupVerdicts) {
      expect(["Back", "Test", "Keep", "Cut"]).toContain(call);
      expect(note.length).toBeGreaterThan(0);
    }
  });

  it("raises exactly the flags our analysis expects", () => {
    expect(rules(thredup)).toEqual([
      "hidden-costs: AI condition grading with human review",
      "orphan-initiative: Third-party AI shopping integrations",
      "easy-to-copy: Third-party AI shopping integrations",
      "easy-to-copy: Direct Listing for sellers",
      "orphan-initiative: Building its own general-purpose AI models",
      "no-business-change: Building its own general-purpose AI models",
      "hidden-costs: Building its own general-purpose AI models",
      `decision-unclear: ${DECISIONS[2]}`,
      `decision-unclear: ${DECISIONS[4]}`,
    ]);
  });

  it("supports every goal, and the two deferred bets are the orphans", () => {
    expect(gaps(thredup)).toEqual({
      unsupportedGoals: [],
      orphanInitiatives: ["Third-party AI shopping integrations", "Building its own general-purpose AI models"],
    });
  });

  it("links its public facts to public sources", () => {
    for (const source of thredupSources) expect(source.href).toMatch(/^https:\/\//);
  });
});

describe("rules", () => {
  const two = (): Evaluation => ({
    ...blankEvaluation(),
    goals: ["Grow", "Save"],
    initiatives: ["CRM", "ERP"],
    ratings: [
      [3, 0],
      [0, 0],
    ],
  });

  it("flags a goal with no strong support and an initiative that supports nothing", () => {
    expect(rules(two())).toEqual(["unsupported-goal: Save", "orphan-initiative: ERP"]);
  });

  it("uses the configured support threshold, not a hard-coded one", () => {
    const e = setRating(two(), 1, 1, RULES_CONFIG.supportThreshold);
    expect(rules(e)).toEqual([]);
    expect(rules(setRating(e, 1, 1, RULES_CONFIG.supportThreshold - 1))).toHaveLength(2);
  });

  it("names unnamed goals and initiatives by position", () => {
    const flags = evaluate(blankEvaluation());
    expect(flags.map((f) => f.subject)).toContain("Goal 1");
    expect(flags.map((f) => f.subject)).toContain("Initiative 3");
  });

  it("flags no change before easy-to-copy, never both", () => {
    const e = startLens(setRating(two(), 1, 1, 3), "change");
    e.change![0] = { what: "", type: "none", barrier: "low" };
    e.change![1] = { what: "", type: "automates", barrier: "low" };
    expect(rules(e)).toEqual(["no-business-change: CRM", "easy-to-copy: ERP"]);
  });

  it("flags hidden costs only at the configured count of highs", () => {
    const e = startLens(setRating(two(), 1, 1, 3), "costs");
    e.costs![0] = { debt: "high", complexity: "medium", dependency: "low", note: "" };
    expect(rules(e)).toEqual([]);
    e.costs![0] = { debt: "high", complexity: "high", dependency: "low", note: "" };
    expect(evaluate(e)[0].message).toContain("technical debt and complexity and variety");
  });

  it("flags decisions left to IT alone or to nobody, and ties each flag to its takeaway", () => {
    const e = startLens(setRating(two(), 1, 1, 3), "ownership");
    expect(evaluate(e)).toHaveLength(DECISIONS.length);
    e.ownership = ["business", "it-alone", "business", "business", "business", "business"];
    const [flag] = evaluate(e);
    expect(flag).toMatchObject({ rule: "decision-it-alone", takeaway: 2, subject: DECISIONS[1] });
  });

  it("explains every rule", () => {
    for (const rule of Object.values(RULES)) {
      expect(rule.title.length).toBeGreaterThan(0);
      expect(rule.why.length).toBeGreaterThan(20);
      expect([1, 2, 3]).toContain(rule.takeaway);
    }
  });
});

describe("questions", () => {
  const flag = (rule: RuleId, subject: string): Flag => ({ rule, takeaway: RULES[rule].takeaway, subject, message: "" });

  it("is deterministic and capped at five", () => {
    const asks = questions(evaluate(thredup));
    expect(asks.length).toBeLessThanOrEqual(MAX_QUESTIONS);
    expect(asks).toEqual(questions(evaluate(thredup)));
  });

  it("ranks the rules in priority order", () => {
    const asks = questions([flag("easy-to-copy", "A"), flag("unsupported-goal", "B")]);
    expect(asks[0]).toContain("“B”");
    expect(asks[1]).toContain("“A”");
  });

  it("covers every kind of flag before repeating one", () => {
    const flags = [
      ...["D1", "D2", "D3", "D4", "D5", "D6"].map((d) => flag("decision-unclear", d)),
      flag("easy-to-copy", "X"),
    ];
    const asks = questions(flags);
    expect(asks).toHaveLength(MAX_QUESTIONS);
    expect(asks.some((q) => q.includes("“X”"))).toBe(true);
  });

  it("never repeats a question", () => {
    const asks = questions([flag("orphan-initiative", "A"), flag("orphan-initiative", "A")]);
    expect(asks).toHaveLength(1);
  });

  it("ranks every rule", () => {
    expect([...QUESTION_PRIORITY].sort()).toEqual(Object.keys(RULES).sort());
  });
});

describe("editing", () => {
  it("keeps ratings and lens answers in step with goals and initiatives", () => {
    let e = startLens(startLens(blankEvaluation(), "change"), "costs");
    e = addInitiative(addGoal(e));
    expect(evaluationSchema.safeParse(e).success).toBe(true);
    expect(e.ratings).toHaveLength(4);
    expect(e.ratings[0]).toHaveLength(4);
    expect(e.change).toHaveLength(4);

    e = removeInitiative(removeGoal(e, 0), 0);
    expect(evaluationSchema.safeParse(e).success).toBe(true);
    expect(e.costs).toHaveLength(3);
  });

  it("stops at the limits", () => {
    let e = blankEvaluation();
    for (let i = 0; i < 10; i++) e = addGoal(e);
    expect(e.goals).toHaveLength(6);
    for (let i = 0; i < 10; i++) e = removeInitiative(e, 0);
    expect(e.initiatives).toHaveLength(1);
  });

  it("skips a lens back to null", () => {
    expect(skipLens(thredup, "costs").costs).toBeNull();
  });
});

describe("share links", () => {
  it("restore the exact ThredUp state", () => {
    expect(decodeState(encodeState(thredup), evaluationSchema)).toEqual({ ok: true, value: thredup });
  });

  it("reject a grid that doesn't match the goals and initiatives", () => {
    const broken = { ...thredup, ratings: thredup.ratings.slice(1) };
    expect(decodeState(encodeState(broken), evaluationSchema)).toEqual({ ok: false });
  });

  it("reject out-of-range scores", () => {
    const broken = { ...thredup, ratings: thredup.ratings.map((row) => row.map(() => 4)) };
    expect(decodeState(encodeState(broken), evaluationSchema)).toEqual({ ok: false });
  });
});
