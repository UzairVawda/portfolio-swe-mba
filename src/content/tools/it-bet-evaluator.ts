// IT Bet Evaluator: pressure-test a company's IT bets against its strategy.
//
// Everything the tool needs lives here: the shape of an evaluation, the zod
// schema share links decode through, the rules that raise red flags, the
// questions those flags generate, and the ThredUp preset from our CIS 9000
// team project. Rules are pure functions of the evaluation, so the preset
// doubles as the test fixture.

import { z } from "zod";

// ---------------------------------------------------------------- shape

export const LIMITS = { minItems: 1, maxItems: 6, textMax: 140, noteMax: 280 } as const;

/** How much an initiative supports a goal. */
export const RATINGS = [
  { value: 0, label: "None" },
  { value: 1, label: "Weak" },
  { value: 2, label: "Strong" },
  { value: 3, label: "Core" },
] as const;

export const LEVELS = ["low", "medium", "high"] as const;
export type Level = (typeof LEVELS)[number];

export const CHANGE_TYPES = [
  { value: "none", label: "None", hint: "The technology goes in; nothing about the work changes." },
  { value: "automates", label: "Automates existing work", hint: "The same work, done faster or cheaper." },
  { value: "changes-work", label: "Changes how work is done", hint: "People, process or structure work differently." },
  { value: "new-capability", label: "Creates a new capability", hint: "The business can do something it couldn't before." },
] as const;
export type ChangeType = (typeof CHANGE_TYPES)[number]["value"];

/** Piccoli & Ives's four barriers to erosion, shown as hints on the barrier rating. */
export const BARRIERS = [
  { name: "IT resources", hint: "Hard-to-copy technology, data or know-how." },
  { name: "Complementary resources", hint: "Assets around the IT that a rival would also need: scale, brand, partners." },
  { name: "IT project", hint: "How long and hard the project would be for a rival to repeat." },
  { name: "Preemption", hint: "Switching costs or a head start that locks customers in." },
] as const;

/** Ross & Weill, "Six IT Decisions Your IT People Shouldn't Make" (HBR, 2002). */
export const DECISIONS = [
  "How much should we spend on IT?",
  "Which business processes should get our IT dollars?",
  "Which IT capabilities need to be company-wide?",
  "How good do our IT services really need to be?",
  "What security and privacy risks will we accept?",
  "Who is accountable if an IT initiative fails?",
] as const;

export const OWNERS = [
  { value: "business", label: "Business leaders" },
  { value: "it-alone", label: "IT alone" },
  { value: "unclear", label: "Unclear" },
] as const;
export type Owner = (typeof OWNERS)[number]["value"];

const text = z.string().max(LIMITS.textMax);
const level = z.enum(LEVELS);

const changeSchema = z.object({
  what: z.string().max(LIMITS.noteMax),
  type: z.enum(CHANGE_TYPES.map((c) => c.value) as [ChangeType, ...ChangeType[]]),
  barrier: level,
});

const costSchema = z.object({
  debt: level,
  complexity: level,
  dependency: level,
  note: z.string().max(LIMITS.noteMax),
});

export const evaluationSchema = z
  .object({
    company: text,
    goals: z.array(text).min(LIMITS.minItems).max(LIMITS.maxItems),
    initiatives: z.array(text).min(LIMITS.minItems).max(LIMITS.maxItems),
    /** ratings[initiative][goal], 0–3. */
    ratings: z.array(z.array(z.number().int().min(0).max(3))),
    /** One per initiative, or null when the lens was skipped. */
    change: z.array(changeSchema).nullable(),
    costs: z.array(costSchema).nullable(),
    /** One per decision in DECISIONS, or null when skipped. */
    ownership: z.array(z.enum(OWNERS.map((o) => o.value) as [Owner, ...Owner[]])).length(DECISIONS.length).nullable(),
  })
  .superRefine((e, ctx) => {
    const rows = e.initiatives.length;
    if (e.ratings.length !== rows || e.ratings.some((row) => row.length !== e.goals.length))
      ctx.addIssue({ code: "custom", message: "ratings must be initiatives × goals" });
    if (e.change && e.change.length !== rows) ctx.addIssue({ code: "custom", message: "one change answer per initiative" });
    if (e.costs && e.costs.length !== rows) ctx.addIssue({ code: "custom", message: "one cost answer per initiative" });
  });

export type Evaluation = z.infer<typeof evaluationSchema>;
export type ChangeAnswer = z.infer<typeof changeSchema>;
export type CostAnswer = z.infer<typeof costSchema>;
export type Lens = "change" | "costs" | "ownership";

// ---------------------------------------------------------------- editing

const DEFAULT_CHANGE: ChangeAnswer = { what: "", type: "automates", barrier: "low" };
const DEFAULT_COST: CostAnswer = { debt: "low", complexity: "low", dependency: "low", note: "" };

export function blankEvaluation(): Evaluation {
  return {
    company: "",
    goals: ["", "", ""],
    initiatives: ["", "", ""],
    ratings: [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ],
    change: null,
    costs: null,
    ownership: null,
  };
}

export function addGoal(e: Evaluation): Evaluation {
  if (e.goals.length >= LIMITS.maxItems) return e;
  return { ...e, goals: [...e.goals, ""], ratings: e.ratings.map((row) => [...row, 0]) };
}

export function removeGoal(e: Evaluation, index: number): Evaluation {
  if (e.goals.length <= LIMITS.minItems) return e;
  return {
    ...e,
    goals: e.goals.filter((_, i) => i !== index),
    ratings: e.ratings.map((row) => row.filter((_, i) => i !== index)),
  };
}

export function addInitiative(e: Evaluation): Evaluation {
  if (e.initiatives.length >= LIMITS.maxItems) return e;
  return {
    ...e,
    initiatives: [...e.initiatives, ""],
    ratings: [...e.ratings, e.goals.map(() => 0)],
    change: e.change && [...e.change, { ...DEFAULT_CHANGE }],
    costs: e.costs && [...e.costs, { ...DEFAULT_COST }],
  };
}

export function removeInitiative(e: Evaluation, index: number): Evaluation {
  if (e.initiatives.length <= LIMITS.minItems) return e;
  const keep = <T,>(list: T[]) => list.filter((_, i) => i !== index);
  return {
    ...e,
    initiatives: keep(e.initiatives),
    ratings: keep(e.ratings),
    change: e.change && keep(e.change),
    costs: e.costs && keep(e.costs),
  };
}

export function setRating(e: Evaluation, initiative: number, goal: number, value: number): Evaluation {
  return {
    ...e,
    ratings: e.ratings.map((row, i) => (i === initiative ? row.map((v, j) => (j === goal ? value : v)) : row)),
  };
}

export function startLens(e: Evaluation, lens: Lens): Evaluation {
  if (lens === "change") return { ...e, change: e.initiatives.map(() => ({ ...DEFAULT_CHANGE })) };
  if (lens === "costs") return { ...e, costs: e.initiatives.map(() => ({ ...DEFAULT_COST })) };
  return { ...e, ownership: DECISIONS.map(() => "unclear" as Owner) };
}

export function skipLens(e: Evaluation, lens: Lens): Evaluation {
  return { ...e, [lens]: null };
}

// ---------------------------------------------------------------- rules

/** Every threshold the rules use, in one place. */
export const RULES_CONFIG = {
  /** A goal counts as supported when some initiative scores at least this. */
  supportThreshold: 2,
  /** An initiative is flagged when this many of its hidden costs are high. */
  highCostCount: 2,
} as const;

export type Flag = {
  rule: RuleId;
  /** Which CIS 9000 takeaway the rule comes from (1–3). */
  takeaway: 1 | 2 | 3;
  /** What the flag is about, as the visitor named it. */
  subject: string;
  message: string;
};

export const RULES = {
  "unsupported-goal": {
    takeaway: 2,
    title: "Goal with no IT behind it",
    why: `No initiative scores ${RULES_CONFIG.supportThreshold} or more against this goal. Either the goal isn't really a priority, or the IT plan has a hole. Leaders should decide which.`,
  },
  "orphan-initiative": {
    takeaway: 1,
    title: "Initiative that serves no goal",
    why: `It scores below ${RULES_CONFIG.supportThreshold} on every goal. IT creates value only when it changes how the business works toward something it wants.`,
  },
  "no-business-change": {
    takeaway: 1,
    title: "Technology without business change",
    why: "Nothing about people, process or structure changes, so there is nothing for the technology to make better.",
  },
  "easy-to-copy": {
    takeaway: 1,
    title: "Easy for rivals to copy",
    why: "The barrier to erosion is low. Whatever advantage it gives won't last once competitors buy the same thing.",
  },
  "hidden-costs": {
    takeaway: 3,
    title: "Stacked hidden costs",
    why: `${RULES_CONFIG.highCostCount} or more of technical debt, complexity and outside dependency are rated high. These costs build quietly, then show up all at once.`,
  },
  "decision-it-alone": {
    takeaway: 2,
    title: "Decision left to IT alone",
    why: "Ross & Weill: this is a business decision. When IT makes it alone, the business gets IT's answer to a question it never asked.",
  },
  "decision-unclear": {
    takeaway: 2,
    title: "Nobody clearly owns this decision",
    why: "Ross & Weill: this is a business decision. If nobody owns it, it gets made by default.",
  },
} as const;

export type RuleId = keyof typeof RULES;

const named = (list: string[], index: number, kind: string) => list[index]?.trim() || `${kind} ${index + 1}`;

export function evaluate(e: Evaluation): Flag[] {
  const flags: Flag[] = [];
  const push = (rule: RuleId, subject: string, message: string) =>
    flags.push({ rule, takeaway: RULES[rule].takeaway, subject, message });
  const { supportThreshold, highCostCount } = RULES_CONFIG;

  e.goals.forEach((_, g) => {
    if (!e.ratings.some((row) => row[g] >= supportThreshold)) {
      const goal = named(e.goals, g, "Goal");
      push("unsupported-goal", goal, `No initiative strongly supports “${goal}.”`);
    }
  });

  e.initiatives.forEach((_, i) => {
    const name = named(e.initiatives, i, "Initiative");
    if (e.ratings[i].every((v) => v < supportThreshold))
      push("orphan-initiative", name, `“${name}” doesn't strongly support any goal.`);

    const change = e.change?.[i];
    if (change?.type === "none") push("no-business-change", name, `“${name}” doesn't change how the business works.`);
    else if (change?.barrier === "low") push("easy-to-copy", name, `Rivals could copy “${name}” quickly.`);

    const cost = e.costs?.[i];
    if (cost) {
      const high = (["debt", "complexity", "dependency"] as const).filter((k) => cost[k] === "high");
      if (high.length >= highCostCount)
        push("hidden-costs", name, `“${name}” rates high on ${listWords(high.map((k) => COST_LABELS[k].toLowerCase()))}.`);
    }
  });

  e.ownership?.forEach((owner, d) => {
    if (owner === "it-alone") push("decision-it-alone", DECISIONS[d], `IT alone answers: ${DECISIONS[d]}`);
    if (owner === "unclear") push("decision-unclear", DECISIONS[d], `No clear owner for: ${DECISIONS[d]}`);
  });

  return flags;
}

export const COST_LABELS = {
  debt: "Technical debt",
  complexity: "Complexity and variety",
  dependency: "Outside dependency",
} as const;

function listWords(words: string[]): string {
  return words.length <= 1 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

/** Goals with no strong support and initiatives that support nothing. */
export function gaps(e: Evaluation) {
  const flags = evaluate(e);
  return {
    unsupportedGoals: flags.filter((f) => f.rule === "unsupported-goal").map((f) => f.subject),
    orphanInitiatives: flags.filter((f) => f.rule === "orphan-initiative").map((f) => f.subject),
  };
}

// ---------------------------------------------------------------- questions

const QUESTION_TEMPLATES: Record<RuleId, (subject: string) => string> = {
  "unsupported-goal": (s) => `“${s}” is on the strategy, but nothing in the IT plan moves it. Is that a deliberate choice, and who made it?`,
  "orphan-initiative": (s) => `Which business goal is “${s}” for, and what number will tell us it worked?`,
  "no-business-change": (s) => `After “${s}” goes live, who works differently, and how?`,
  "easy-to-copy": (s) => `If a competitor bought the same thing as “${s}” next year, what would we still have that they don't?`,
  "hidden-costs": (s) => `What does “${s}” cost to run and change over five years, and what happens if a key vendor raises prices or goes down?`,
  "decision-it-alone": (s) => `“${s}” is being answered by IT alone. Which executive should own it instead?`,
  "decision-unclear": (s) => `Who owns the answer to “${s}” today, and when was it last revisited?`,
};

/** How many questions the report shows. A CIO meeting has room for five. */
export const MAX_QUESTIONS = 5;

/**
 * Which flags earn a question first, most serious first. A strategy goal with
 * nothing behind it and IT that changes nothing are the biggest misses; who
 * owns the call and the costs nobody priced come next; a weak moat or an
 * unowned decision matters least.
 */
export const QUESTION_PRIORITY: readonly RuleId[] = [
  "unsupported-goal",
  "no-business-change",
  "decision-it-alone",
  "hidden-costs",
  "orphan-initiative",
  "decision-unclear",
  "easy-to-copy",
];

/**
 * The top questions, deterministic and without duplicates. Takes one question
 * per rule in priority order, then a second per rule, and so on, so five
 * flags of one kind can't crowd out every other question.
 */
export function questions(flags: Flag[], limit = MAX_QUESTIONS): string[] {
  const byRule = QUESTION_PRIORITY.map((rule) => [
    ...new Set(flags.filter((f) => f.rule === rule).map((f) => QUESTION_TEMPLATES[rule](f.subject))),
  ]);
  const picked: string[] = [];
  for (let round = 0; picked.length < limit && byRule.some((list) => list.length > round); round++) {
    for (const list of byRule) {
      if (picked.length === limit) break;
      if (list[round]) picked.push(list[round]);
    }
  }
  return picked;
}

// ---------------------------------------------------------------- ThredUp preset

export type Source = { label: string; href: string };

export const thredupSources: Source[] = [
  { label: "ThredUp investor relations: filings and results", href: "https://ir.thredup.com/" },
  { label: "SEC EDGAR: ThredUp filings", href: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&company=thredup&type=10-K" },
  {
    label: "MIT Sloan Management Review: Buy, Boost, or Build",
    href: "https://sloanreview.mit.edu/article/buy-boost-or-build-generative-ai/",
  },
];

/**
 * Our CIS 9000 team's IT strategy assessment of ThredUp (Dec 1, 2026),
 * scored with this tool. Goals and initiatives come from the final deck's
 * strategy, risks and invest/test/defer tiers, and the midterm AI report it
 * revisited. The 0–3 scores and lens answers are my reading of the deck.
 */
export const thredup: Evaluation = {
  company: "ThredUp",
  goals: [
    "Attract inventory buyers want",
    "Lower the cost of handling each item",
    "Keep an edge rivals can't easily copy",
    "Protect garment quality and buyer trust",
  ],
  initiatives: [
    "Demand-driven supply acquisition",
    "AI condition grading with human review",
    "Targeted warehouse automation",
    "Third-party AI shopping integrations",
    "Direct Listing for sellers",
    "Building its own general-purpose AI models",
  ],
  ratings: [
    [3, 2, 2, 1],
    [0, 3, 1, 2],
    [0, 3, 2, 1],
    [1, 0, 1, 1],
    [2, 2, 0, 0],
    [0, 1, 1, 0],
  ],
  change: [
    {
      what: "Seller outreach follows what buyers search for and buy, instead of taking whatever arrives in Clean Out Kits.",
      type: "changes-work",
      barrier: "high",
    },
    {
      what: "Inspectors stop grading every item and review only the cases the model is unsure about.",
      type: "changes-work",
      barrier: "medium",
    },
    { what: "The same intake and inspection steps, done faster at each warehouse.", type: "automates", barrier: "medium" },
    {
      what: "Shoppers can reach ThredUp items through outside AI assistants.",
      type: "new-capability",
      barrier: "low",
    },
    {
      what: "Sellers list and ship items themselves, so ThredUp gives up some control over quality.",
      type: "changes-work",
      barrier: "low",
    },
    { what: "No business process is waiting on a ThredUp-built model.", type: "none", barrier: "low" },
  ],
  costs: [
    { debt: "low", complexity: "medium", dependency: "low", note: "Runs on ThredUp's own buyer and inventory data." },
    { debt: "medium", complexity: "high", dependency: "high", note: "Relies on outside vision AI, and needs human review and accuracy checks." },
    { debt: "medium", complexity: "medium", dependency: "low", note: "" },
    { debt: "low", complexity: "medium", dependency: "high", note: "Depends on other companies' AI products and their terms." },
    { debt: "medium", complexity: "high", dependency: "low", note: "A second selling model to run beside managed consignment." },
    { debt: "high", complexity: "high", dependency: "high", note: "Scarce AI talent and computing power for a model rivals can buy." },
  ],
  ownership: ["business", "business", "unclear", "business", "unclear", "business"],
};

export type Call = "Back" | "Test" | "Keep" | "Cut";

/**
 * Where each ThredUp initiative sits in our recommendation, in initiative
 * order. `call` is the one-word tag for the case study's table; `note` is the
 * call as our deck made it.
 */
export const thredupVerdicts: { call: Call; note: string }[] = [
  { call: "Back", note: "Invest more. Our top pilot, elevated from the midterm." },
  { call: "Test", note: "Test, with human review of uncertain cases. Our second pilot." },
  { call: "Back", note: "Invest more, targeted at inspection speed." },
  { call: "Test", note: "Test in a limited way. Narrowed from the midterm until benefits are proven." },
  { call: "Keep", note: "Maintain, while watching quality and profit per item." },
  { call: "Cut", note: "Reduce or defer. Buy widely available AI instead." },
];

export const thredupIntro =
  "ThredUp runs an online resale marketplace: sellers mail in clothes, and ThredUp inspects, prices, lists and ships them. Our team spent the semester on its IT strategy. We found that buyer growth was outpacing revenue and profit, and recommended that ThredUp invest in what makes it unique, buy widely available AI tools, and expand only what proves its return in a pilot.";
