# Message Map Builder — BUS 9558 Strategic Business Communication

Read `../CLAUDE.md` first for shared rules, the page template and the course takeaways.

- **Route:** `/tools/message-map-builder`
- **Wave:** 2
- **Team credit:** Zainab Barko, Kathryn Blitz, Steven Chang, Albert Chen, Toby Chen, Uzair Vawda (the NVIDIA and Sunnylake presets draw on our class work)
- **Sibling tool:** `nvidia-earnings-narrative` (same class). Link to it from the NVIDIA preset.

## What it is

A guided builder for planning any important message: an earnings update, a project pitch, a hard announcement, a crisis statement. It applies BUS 9558 takeaways 1 and 2: start with the audience and one core message, and in a crisis, move fast, be honest and speak with one voice.

## Who it's for

Anyone preparing for a meeting, presentation or announcement. A first-time visitor should be able to load a preset and see a finished map in one click.

## Flow

1. **Audience.** Who they are, what they care about, what you want them to think or do afterwards.
2. **Core message.** One sentence, with a live word count and a soft limit (about 25 words).
3. **Three supporting points.** Exactly three.
4. **Evidence.** At least one proof point per supporting point (fact, figure, example).
5. **If asked.** Tough questions you expect, each with a prepared answer.
6. **Check.** Rule-based, each rule explained when it fires:
   - Bottom line comes first.
   - Core message within the length limit.
   - Exactly three supporting points, each with evidence.
   - Core message ideas carry through into the points.
   - Jargon flagged from a small word list.

## Output

- A visual message map: core message in the centre, three branches with their evidence.
- A one-page talking-points view, bottom line first, with the "if asked" section at the end.
- Export as PDF and PNG; share link with state in the URL.

## Presets

- **Blank.**
- **NVIDIA earnings.** A message map for one quarter, built from the team case study. Figures link to NVIDIA's public filings or press releases.
- **Sunnylake crisis.** Turns on crisis mode, which adds:
  - Stakeholder list (staff, patients, law enforcement, insurer, board) with what each needs to hear.
  - What we know / what we don't know / when we'll update next.
  - One spokesperson and an approved holding statement that every channel uses.
  - A reminder that speed matters: the first statement goes out before every fact is in.
  The Sunnylake scenario comes from a Harvard Business School case. Summarise it in a few sentences in our own words; don't reproduce case text. Build the preset from Uzair's talking points and the DoD-style memo, provided at build time.

## Out of scope for v1

AI rewriting or feedback, saving maps to an account, collaboration.

## Done when

- Each preset loads a complete, valid map in one click.
- A new map can be built end to end; every check rule fires and clears correctly.
- Crisis mode adds and removes its sections cleanly.
- Exports look right in light and dark themes; share link restores state.
- Vitest covers check rules and URL state; Playwright covers presets, crisis toggle, export.

## Open questions

- ~~Preset content~~ Done. Sunnylake comes from Uzair's CEO talking points and the group's one-page overview (which is the DoD-style memo), plus the group deck for stakeholders. The contractor and the IT head are never named. NVIDIA comes from the figures already sourced on the NVIDIA page.
- ~~Mai & Akerson~~ Decided: a general course-reading credit at the foot of the page.
- The case is credited to Eisenmann, "When Hackers Turn to Blackmail" (HBR, 2009), and summarised in two sentences of our own.
- Check rules are heuristics (preamble list, 5-letter stems for carry-through, a 22-term jargon list). Tune them if they misfire on real maps.
