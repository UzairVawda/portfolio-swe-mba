# NVIDIA Earnings Narrative — BUS 9558 Strategic Business Communication

Read `../CLAUDE.md` first for shared rules, the page template and the course takeaways.

- **Route:** `/tools/nvidia-earnings-narrative`
- **Wave:** 1
- **Team credit:** Zainab Barko, Kathryn Blitz, Steven Chang, Albert Chen, Toby Chen, Uzair Vawda
- **Sibling tool:** `message-map-builder` (same class). Link to its NVIDIA preset at the end.

## What it is

A case-study timeline of the team's semester following NVIDIA: earnings reports, earnings calls, media coverage, and an assessment of how the company communicated. It shows BUS 9558 takeaway 3: the same numbers land differently depending on the story around them. This is mostly static; the interaction is in exploring the timeline, not entering data.

## Structure

1. **Intro.** What the team did: followed NVIDIA all semester, tracking the latest quarterly report, media coverage, year-over-year earnings and stock performance, and how communications were handled. Presented in class on Nov 12, 2026.
2. **Timeline.** One node per event the team covered. Each node has:
   - **The numbers.** A few key reported figures, against expectations where the source gives them. Linked to the public source.
   - **What leadership emphasised.** Themes from the call and release. Any direct quote under 15 words, at most one per source, linked to the transcript or release.
   - **How the media framed it.** Paraphrased, with links.
   - **Market reaction.** The next-day stock move, with a source.
   - **Team assessment.** What worked and what didn't in the communication.
3. **Uzair's section.** The Q2 FY27 earnings report node is highlighted and labelled as the part Uzair presented.
4. **Said vs. reported.** A side-by-side view, per event, of what leadership stressed and what the coverage led with.
5. **Lessons.** Takeaway 3 in a few lines, then a link to the Message Map Builder with the NVIDIA preset loaded.

## Interaction

Click or scroll between events; expand a node for detail; toggle the side-by-side view. Light motion, with `prefers-reduced-motion` respected. If there is a chart, it is a simple SVG from a small hand-entered dataset with sources; no third-party chart embeds or data feeds.

## Data

All content in `src/content/tools/nvidia-earnings-narrative.ts`, with a `sources` array per node. Uzair provides the team deck and his slide at build time; extract the facts, then verify every figure against NVIDIA's public filings or press releases before it goes on the page.

Small footer note: a class case study, not investment advice.

## Out of scope for v1

Live stock data, other companies, export (the page itself is the shareable thing).

## Done when

- Every event the team covered is on the timeline, and every figure has a working source link.
- The Q2 FY27 node is clearly marked as Uzair's.
- The side-by-side view works for every event.
- Readable and fast on mobile; the LinkedIn preview image looks right.
- Vitest checks every node has sources; Playwright covers timeline navigation and the link to the Message Map Builder.

## Open questions

- ~~Which events and quarters~~ Decided: the deck covers only Q2 FY27, so the page is one earnings cycle in five steps (run-up, release, call, next day, what stayed open).
- Link to the Message Map Builder's NVIDIA preset: add it in Wave 2 once that tool exists. No link to an unbuilt page.
- Dropped from the deck as unsourced or contradicted: the ~$104B Q3 estimate, "about fifteen straight beats", "second-largest one-day gain ever", Morgan Stanley top pick, the "$150B September buyback" (the cited article describes an $80B authorization from May), and the chart's −5.0% / −4.6% labels (not reproducible from daily closes).
- ~~Whether teammates' sections get labelled~~ Decided: only Uzair's Q2 FY27 node is labelled; teammates are credited in the Team section.
