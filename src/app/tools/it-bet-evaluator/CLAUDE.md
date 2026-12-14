# IT Bet Evaluator — CIS 9000 IT Strategy

Read `../CLAUDE.md` first for shared rules, the page template and the course takeaways.

- **Route:** `/tools/it-bet-evaluator`
- **Wave:** 2
- **Team credit:** Baxter Norman, Guadalupe Torres, Uzair Vawda (the ThredUp preset comes from our team consulting project)

## Split (2026-12-13)

The team's ThredUp analysis now lives on its own case-study page, `thredup-it-strategy`, with the "Our call" verdicts and the full intro. This page is the tool: inputs open on arrival, ThredUp loaded as an example (so it still shows a finished report before any typing), "Start blank", and `?preset=thredup|blank` for links from the case study. The entry flow below predates the split; step 1 now happens on the case-study page.

## Layout (2026-12-14)

To keep the page short: lenses that arrive answered start folded ("Show answers"), and starting a lens opens it. Red flags are grouped by rule, one row per rule listing every subject it fired on, with the rule's reason behind "Why this is a flag". Bet card details (fit, change, hidden costs) are collapsed.

## What it is

A tool for pressure-testing a company's IT bets against its business strategy. It applies the three CIS 9000 takeaways: alignment, whether the technology actually changes how the business works, the hidden costs, and whether executives own the decisions they should. It ships with the team's ThredUp analysis as a worked example, and anyone can run it on their own company.

## Who it's for

- **A recruiter or hiring manager from LinkedIn.** Wants to see how Uzair thinks in under a minute, without typing anything.
- **A product, strategy or IT person.** Wants to test their own company's or a competitor's IT plans and walk away with something to share.

## Entry flow (decided)

1. **Opens on the finished ThredUp report.** Zero input. The visitor sees the heatmap, the red flags and the questions to ask, with a short note that this came from a semester-long team consulting project.
2. **"Try your own company"** starts quick mode:
   - Company name, 3–5 business goals, 3–5 IT initiatives (short text each).
   - Rate how much each initiative supports each goal, 0–3, in a grid.
   - Result: alignment heatmap plus a gap report. Unsupported goals (no initiative rated 2 or more) and orphan initiatives (support no goal) are called out.
3. **"Go deeper" (optional),** one lens at a time, each skippable, report updates as each is completed:
   - **Changes the business?** Per initiative: what changes in people, process or structure (short text); type of change (none / automates existing work / changes how work is done / creates a new capability); barrier to erosion, low, medium or high, with Piccoli's barrier types shown as hints.
   - **Hidden costs.** Per initiative: technical debt, complexity and variety, outside dependencies (vendors, compute, partners). Each low, medium or high, with an optional note. Flag initiatives where two or more are high.
   - **Decision ownership.** Company-level, not per initiative. For each of Ross & Weill's six decisions IT shouldn't make alone, who owns it: executives, IT alone, or unclear. "IT alone" or "unclear" is a red flag. The six, to verify against the course reading: how much to spend on IT; which business processes get IT dollars; which IT capabilities must be company-wide; how good IT services need to be; what security and privacy risks to accept; who is accountable when an IT initiative fails.

## The report

- Alignment heatmap (values shown in cells, not colour alone).
- Per-initiative card combining every lens completed.
- Red flags, each with the rule that fired and the takeaway it comes from. The logic must be explainable: takeaway 3 says judge decisions by their reasoning, so the tool shows its reasoning.
- "Questions I'd ask the CIO": generated from templates tied to the flags. Deterministic, no AI.
- Export as PDF and PNG; share link with the state in the URL.

## Scoring and rules

- All thresholds and rule definitions in one config object, unit-tested.
- Rules are pure functions from input to flags, so the ThredUp preset doubles as a test fixture.

## ThredUp preset

Built from the team's midterm and final presentation (Uzair covered top IT strategy risks and next steps: investments to cut, and how the midterm AI recommendations fit). Uzair provides the decks at build time; extract goals, initiatives, ratings and lens answers into `src/content/tools/it-bet-evaluator.ts`. Public facts about ThredUp link to public sources (investor relations, filings).

## Out of scope for v1

AI autofill of a company's goals and initiatives, accounts or saved history, comparing companies, industry benchmarks.

## Done when

- Page opens on the full ThredUp report with no input.
- Quick mode works end to end in about three minutes for a new visitor.
- Each lens can be completed or skipped independently.
- Share link restores the exact state; a broken link shows a friendly error.
- PDF and PNG exports look right in light and dark themes.
- Vitest covers rules and URL state; Playwright covers preset, quick mode, one lens, export.

## Open questions

- ~~Final list of ThredUp goals and initiatives~~ Done, from the final deck (Dec 1, 2026) and the midterm report: 4 goals, 6 initiatives, matching the deck's invest / test / defer tiers. Each card shows "Our call" from the deck.
- **Needs Uzair's review:** the 0–3 scores, change/barrier answers, hidden-cost ratings and decision ownership are Claude's reading of the deck, not team numbers. Decisions 3 and 5 are "unclear" on purpose: the deck says pilots are owned jointly by IT and operations with finance checking ROI, but doesn't say who sets company-wide capabilities or risk appetite.
- Ross & Weill's six decisions are worded from "Six IT Decisions Your IT People Shouldn't Make" (HBR, 2002); Piccoli's barriers are IT resources, complementary resources, IT project and preemption. Confirm both against the course readings.
- Team credit: the midterm report also lists Kinjal Prajapati, who isn't on the final deck. Ask Uzair whether to credit them.
