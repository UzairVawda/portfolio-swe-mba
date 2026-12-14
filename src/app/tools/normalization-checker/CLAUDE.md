# Normalization Checker — CIS 9340 Database Management Systems (tool)

Read `../CLAUDE.md` first for shared rules, the page template and the course takeaways.

- **Route:** `/tools/normalization-checker`
- **Wave:** 2
- **Kind:** interactive tool. The CIS 9340 case study is `affordable-housing-db` (the team's database), the same split as CIS 9000 (ThredUp case study + IT Bet Evaluator) and BUS 9558 (NVIDIA + Message Map Builder).
- **Team credit:** Samba Ba, Matthew Dikman, Terrell Murphy, Michael Reyes, Uzair Vawda (two presets come from the team project)

## What it is

Enter one table's columns and its functional dependencies as form rows (tap columns into the "Knowing" and "tells you" sides). The checker shows candidate keys, the normal-form ladder (1NF–BCNF), each violation with the rule it breaks and a plain-English explanation, and a BCNF decomposition with each new table's key. If the split loses a dependency, a trade-off panel says which one and what that means.

Decided with Uzair on 2026-12-13: form-row input, not text notation; wave 2.

## Scope

Intro-class level. One table at a time, functional dependencies only (nothing past BCNF), 1NF assumed and said so on the page. Limits: 10 columns, 12 dependencies (subset enumeration is 2^n).

## Code

- Logic and presets: `src/content/tools/normalization-checker.ts` (closure, candidate keys, `analyze`, `decompose`, `explain`), tests beside it.
- UI: `_components/checker.tsx`. Share link via the URL fragment (`tableSchema`), `?preset=<id>|blank`, PDF via the print helper.

## Presets

- **Property draft** (from the project): ZipCode → Borough, 2NF.
- **Unit table** (from the project): two candidate keys, already BCNF.
- **Rent ledger** (made up): partial dependency on a composite key, 1NF.
- **Caseworker assignment** (made up): 3NF but not BCNF; the split loses a dependency.

## Open questions

- Uzair to review the explanation wording in `explain()` and the "Where the takeaways show up" lines in `page.tsx`.
