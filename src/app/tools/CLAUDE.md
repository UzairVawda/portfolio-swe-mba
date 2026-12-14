# Fall 2026 class tools — shared rules

Read this before working on any tool under `src/app/tools/`. Each tool folder has its own `CLAUDE.md` with the product brief; this file holds what all of them share.

## Why these exist

Uzair is a software engineer pivoting into product, strategy and BizOps while doing a part-time MBA at Baruch's Zicklin School. The site promises "one shippable tool per class." These are the first ones, from Fall 2026:

| Slug | Class | Wave | Kind |
|---|---|---|---|
| `affordable-housing-db` | CIS 9340 Database Management Systems | 1 | Interactive explorer of the team's database |
| `nvidia-earnings-narrative` | BUS 9558 Strategic Business Communication | 1 | Mostly static case-study timeline |
| `it-bet-evaluator` | CIS 9000 IT Strategy | 2 | Interactive tool anyone can use on any company |
| `message-map-builder` | BUS 9558 Strategic Business Communication | 2 | Interactive tool anyone can use |

Each wave ships together and gets its own LinkedIn post. Wave 1 target: end of December 2026 / early January 2027. Build tools one at a time; ask Uzair for each tool's source material when starting it. Audience, in order: product hiring managers, strategy/BizOps and consulting people, Baruch and Drexel classmates and alumni. Most visitors arrive from LinkedIn and give a page about a minute, so every tool must show something useful before asking for input.

## Status (updated 2026-12-13)

Branch `wave-1-tools`. Wave 2 is built on it too, uncommitted. Not merged; nothing is live yet.

**Done**
- Shared groundwork: `src/content/fall-2026.ts` (takeaways, teams, tool registry), `ClassToolPage` frame, metadata and OG helpers in `src/components/tools/`. No-dependency export in `src/components/tools/export/`: CSV, SVG → PNG (with system-font fallback), PDF via the print dialog (`print.ts` plus a print block in `globals.css` that prints one element on white paper), and `wrap.ts` for SVG text. Share links in `src/components/tools/share/url-state.ts`: state in the URL fragment, decoded through zod. Sibling links use `toolPreset(slug, preset)` → `?preset=`.
- `nvidia-earnings-narrative` (wave 1): built, tested, reviewed by Uzair. Now links to the Message Map Builder's NVIDIA preset.
- `affordable-housing-db` (wave 1): built and tested. Uzair has viewed it running; copy review still pending.
- `it-bet-evaluator` (wave 2): built and tested. Opens on the ThredUp report; quick mode, three skippable lenses, flags with reasons, CIO questions, share link, PNG and PDF.
- `message-map-builder` (wave 2): built and tested. Sunnylake (crisis mode on), NVIDIA and Blank presets; ten check rules; map and talking-points views; share link, PNG and PDF.

**Next**
1. Uzair reviews copy and judgement calls: housing DB copy; the ThredUp 0–3 scores and lens answers (drafted by Claude from the final deck, see that tool's CLAUDE.md); the Sunnylake and NVIDIA preset wording; the "Where the takeaways show up" lines for both wave 2 tools.
2. Polish pass across all four tools together.
3. Publish: add the tools to `tools` in `src/content/track.ts` (newest first), rewrite `trackCopy.tools.body`, then update the tests that assert the collections are empty (`track.test.ts`, `og-images.test.tsx`, `track-item-pages.test.tsx`, `e2e/track.spec.ts`, `e2e/routes.spec.ts` nav check). Decide whether waves 1 and 2 ship as one release or two LinkedIn posts.
4. Open a PR to `main`; merging deploys to production.

**Untracked on purpose:** `.serena/`, `CONTACT-FORM-FIX.md`.

## Before writing code

- Read the repo's `AGENTS.md`. This is Next.js 16; check `node_modules/next/dist/docs/` before using any routing or metadata API.
- Routing: `src/app/tools/[slug]/page.tsx` renders a summary card for each item in `tools` (`src/content/track.ts`) with `dynamicParams = false`. Each tool gets a static folder `src/app/tools/<slug>/page.tsx`. Confirm in the Next 16 docs that the static segment wins and that listing the same slug in `track.ts` does not cause a build conflict. If it does, have `generateStaticParams` skip slugs that have their own folder.
- Work on a feature branch per wave. Pushes to `main` auto-deploy to Vercel production.

## Architecture rules

- **Where code goes.** Page and tool-specific components live in `src/app/tools/<slug>/` (use a private `_components/` folder). UI shared across tools goes in `src/components/tools/`.
- **Content is data, not code.** Course takeaways and team credits live in `src/content/fall-2026.ts` (create it from the "Course content" section below). Each tool's presets and sample data live in `src/content/tools/<slug>.ts` (or `.sql` for the database). Follow the existing `src/content/*.ts` pattern, including a `.test.ts` beside each file.
- **Client-only.** No API routes, no Firestore, no AI calls. Nothing a visitor types leaves the browser; say so on every interactive page. Shareable results are encoded in the URL; decode with a `zod` schema (already a dependency) and fail gracefully on bad input.
- **No hardcoded paths.** Use `src/lib/routes.ts` (`toolItem(slug)`, `routes.tools`, `routes.contact`). Add helpers there if needed.
- **CSP** (`next.config.ts`): `connect-src 'self'`, no third-party script hosts. Self-host every asset (for example the sql.js `.wasm` under `public/`). No CDNs. `script-src` includes `'unsafe-eval'`, so WebAssembly compiles; do not loosen the CSP further without asking.
- **UI.** Tailwind v4 and shadcn/ui (`src/components/ui`: accordion, button, input, label, sheet, textarea; add more with the shadcn CLI). Use the existing `Section` component and the site's type and colour tokens (`font-mono` uppercase labels, `text-signal` accent, `border-rule`, `text-muted-foreground`). Must work in light and dark themes.
- **Motion.** `motion` is available. Respect `prefers-reduced-motion`.
- **Accessibility.** Keyboard operable, labelled inputs, focus states. Never encode meaning in colour alone: heatmap cells and flags also show a value or label.
- **Performance.** Lazy-load heavy dependencies (sql.js, export libraries) only on the page and interaction that needs them.
- **Export.** Build one shared helper in `src/components/tools/export/` for PNG and PDF. Propose a library (for example `html-to-image` for PNG, a print stylesheet or a small PDF lib for PDF) and confirm with Uzair before adding a dependency.
- **Open Graph.** The static tool route needs its own `opengraph-image.tsx`; reuse `src/app/og/card.tsx`. The LinkedIn link preview matters.
- **Tests.** Vitest for logic (scoring, rule checks, URL encode/decode, preset validity). One Playwright spec per tool in `e2e/` covering: page loads, preset renders, the main interaction, export button. Match the style of the existing tests.
- **Publishing.** Add the `TrackItem` to `tools` in `src/content/track.ts` only when the tool is finished (repo rule: nothing is listed before it is built). Also update `trackCopy.tools.body`, which still describes "an IT maturity assessment, a market-sizing dashboard".

## Every tool page, top to bottom

1. Back link to `/tools`, class code and name, "Fall 2026", title, one-line description.
2. **What I learned:** that class's three takeaways. Headlines visible; proof points and "so what" expand (accordion) so the tool stays near the top.
3. **The tool.**
4. **Where the takeaways show up:** one line per takeaway pointing to the feature that applies it.
5. **Team:** "Built from a team project with …" and the names from the Course content section.
6. Contact call to action linking to `routes.contact`.

## Source material and the public repo

This repo is public. Uzair will hand over team decks, notes, ERDs and professor feedback in the session when a tool is being built. Use them, but:
- Never commit source files (decks, PDFs, notes, feedback).
- No grades, and no professor comments word for word. Summarise lessons in Uzair's voice.
- Third-party facts (NVIDIA figures, ThredUp facts) carry a link to a public source.
- Media coverage is paraphrased and linked. Any direct quote is under 15 words, at most one per source.
- Harvard Business School case material (Sunnylake) is summarised in our own words, never reproduced.
- Frameworks are credited to their authors (Piccoli, Ross & Weill, Carr, Andreessen, and so on).

Copy is first person, plain language, short sentences. Uzair has CSM and CSPO certifications and an engineering background; the tone is a builder explaining what he learned, not a student summarising a syllabus.

## Course content (source for `src/content/fall-2026.ts`)

### CIS 9000 — IT Strategy
Team: Baxter Norman, Guadalupe Torres, Uzair Vawda

1. **IT creates value only when it changes how the business works.** Technology alone is rarely an advantage. Piccoli defines an information system as technology plus people, processes and structure; the value comes from the change, not the purchase.
   - Proof points: Carr's "IT Doesn't Matter" vs. Andreessen's "software is eating the world." Zara wins on fast, data-driven fulfillment, not on its systems. Capital One treats cloud as a qualifier and wins on in-house engineering and agile product teams.
   - So what: ask what the technology lets you do differently that a rival can't easily copy (Piccoli's barriers to erosion).
2. **Technology decisions are business decisions, and executives can't hand them off.** Leaders own the calls that set direction: priorities, how much to spend, how much risk to accept. IT owns how those get carried out.
   - Proof points: Ross & Weill's six decisions IT shouldn't make alone. Jim Barton's year in *Adventures of an IT Leader*, from Mandatory/ROI/OCI priorities to sole budget control to completed staff work. The security cost curve, where the right risk level is a business choice. Target, which met the card-industry rules and was still breached.
   - So what: the best tech leaders translate trade-offs into business terms and bring finished recommendations, not open problems.
3. **Every tech bet is a trade-off under uncertainty, and the costs hide until they don't.** Complexity, technical debt and outside dependencies build up quietly, then show up all at once.
   - Proof points: the Southwest meltdown (technical debt and risk pushed onto others), IVK's ocean-liner systems (unchecked variety kills agility), Wayner's many projects under one name, Thompson's opportunity cost of scarce AI computing power. Williams's poker lesson: judge a decision by its reasoning, not its outcome.
   - So what: make the hidden costs visible early, and judge bets by their process, not their luck.

### CIS 9340 — Database Management Systems
Team: Samba Ba, Matthew Dikman, Terrell Murphy, Michael Reyes, Uzair Vawda

1. **Good databases are designed before they're built.** The ERD shapes everything that follows. Deciding the entities, their relationships and the cardinalities settles which tables exist and how they connect. In our project, changing the Recertification–IncomeRecord relationship from many-to-many to one-to-many changed the whole table design. Turning a vague business problem into clear relationship sentences is the hardest and most valuable step.
2. **Normalization keeps data trustworthy.** Functional dependencies show what depends on what. Taking each table through 1NF, 2NF, 3NF and BCNF removes repeated data and the update errors it causes. ZipCode → Borough was a real hidden transitive dependency. Feedback on our Unit table added a subtler lesson: an alternate candidate key is not a reason to split a table, so check each determinant against the keys instead of declaring a table "in BCNF."
3. **SQL turns stored data into business answers.** Primary and foreign key constraints let the database protect its own integrity, for example by rejecting a lease for a unit that doesn't exist. Joins, GROUP BY/HAVING and subqueries answer real questions: who qualifies, who owes rent, which units sit empty. A well-designed database lets a business answer operational questions in seconds instead of digging through spreadsheets.

### BUS 9558 — Strategic Business Communication
Team: Zainab Barko, Kathryn Blitz, Steven Chang, Albert Chen, Toby Chen, Uzair Vawda

1. **Start with the audience and one core message.** Good business communication is planned, not improvised. Decide who you're talking to and what they need, then build a message map: one core message, three supporting points, evidence for each. Memos and talking points follow the same discipline: bottom line first, "if asked" answers prepared ahead of time (as in the Sunnylake talking points and the DoD-style memo).
2. **In a crisis, speed, honesty and one voice matter most.** The Sunnylake ransomware case showed that how leaders communicate matters as much as the decision itself: act quickly, tell stakeholders (staff, patients, the FBI, the insurer) what you know and what you don't, and have every spokesperson give the same message so trust isn't lost to confusion or rumours.
3. **Communication shapes how results are perceived.** Following NVIDIA all semester showed that the same earnings numbers land differently depending on the narrative around them. What leadership emphasises on the call, how it frames guidance and risk, and how the media retells it all shape investor reaction. Credibility comes from a consistent, authentic story backed by results.
   - Framework credit: *The Leader as Communicator* (Mai & Akerson) was assigned in this class; cite it here.
