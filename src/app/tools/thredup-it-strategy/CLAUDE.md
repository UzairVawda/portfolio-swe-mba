# ThredUp IT Strategy — CIS 9000 IT Strategy (case study)

Read `../CLAUDE.md` first for shared rules, the page template and the course takeaways.

- **Route:** `/tools/thredup-it-strategy`
- **Wave:** 2
- **Kind:** case study, the CIS 9000 counterpart to `nvidia-earnings-narrative`. The interactive tool is `it-bet-evaluator`.
- **Team credit:** Baxter Norman, Guadalupe Torres, Uzair Vawda

## What it is

Our team's ThredUp IT strategy review as a fixed, read-only report. Top to bottom: intro ("the short version") and public sources; "Our calls", one row per initiative with a Back/Test/Keep/Cut tag and the call from the final deck; the alignment heatmap; a card per initiative whose details (fit, change, hidden costs, and its red flags with the rule behind each) are collapsed; decision ownership; and the top 5 questions we'd ask the CIO. No export and no separate red-flag list (trimmed for density on 2026-12-14; the evaluator keeps both, via `Report`'s `caseStudy` prop). It ends with links into the evaluator: `?preset=thredup` to change our scores, `?preset=blank` to start on another company.

Split out of the IT Bet Evaluator on 2026-12-13 so the evaluator reads as a tool and the team's analysis reads as a case study, the same way BUS 9558 has the NVIDIA narrative and the Message Map Builder.

## Code

- Page: `page.tsx`. Client report wrapper: `_components/case-study.tsx`.
- Data: `thredup`, `thredupVerdicts`, `thredupIntro`, `thredupSources` in `src/content/tools/it-bet-evaluator.ts` (shared with the evaluator; the preset doubles as the rules test fixture).
- Report and heatmap UI are shared with the evaluator: `src/components/tools/it-bet/`.

## Open questions

Same review items as `it-bet-evaluator/CLAUDE.md`: the 0–3 scores and lens answers are Claude's reading of the deck, and the "Where the takeaways show up" lines on this page need Uzair's review.
