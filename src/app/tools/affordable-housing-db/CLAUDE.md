# Affordable Housing Database — CIS 9340 Database Management Systems (case study)

Read `../CLAUDE.md` first for shared rules, the page template and the course takeaways.

- **Route:** `/tools/affordable-housing-db`
- **Wave:** 1
- **Kind:** case study since 2026-12-13 (was "Affordable Housing DB Explorer"). The CIS 9340 tool is `normalization-checker`; this page ends with a "Run it yourself" block linking to it with `?preset=property|blank`.
- **Team credit:** Samba Ba, Matthew Dikman, Terrell Murphy, Michael Reyes, Uzair Vawda

## What it is

An interactive tour of the team's Affordable Housing Management Database: how it was designed, why it's normalized the way it is, and the business questions it can answer. It applies all three CIS 9340 takeaways and shows a product hiring manager that Uzair can go from a business problem to a working data model.

This was an intro database class. Keep explanations plain and the scope at that level; no advanced DBA topics.

## Three tabs

### 1. Design (ERD)
- Interactive diagram of the final 13-table schema (no bridge or lookup tables).
- Match the class's ERD conventions: UML-style class boxes, multiplicity labels (1, 0..*, 1..*) at line ends, verb labels on lines, dashed association classes for many-to-many relationships.
- Click a table to open a side panel: columns, primary and foreign keys, and the relationship sentences in plain English ("A tenant signs one or more leases").
- Callout on the key design decision: Recertification–IncomeRecord changed from many-to-many to one-to-many, and what that changed downstream.
- Implementation: SVG drawn from a schema data file with positions in the data. Propose a diagram library only if hand-drawn SVG becomes unmanageable, and ask first.
- Export the ERD as PNG.

### 2. Normalization
- Stepper from an unnormalized sample through 1NF, 2NF, 3NF and BCNF, showing the functional dependencies at each step.
- Two real lessons from the project:
  - ZipCode → Borough, a hidden transitive dependency, and how removing it prevents update errors.
  - The Unit table: an alternate candidate key is not a reason to split a table. Check each determinant against the keys instead of just declaring the table "in BCNF."

### 3. Ask the database
- sql.js (SQLite in the browser). Self-host the `.wasm` under `public/` (CSP allows only `'self'`). Load it only when this tab opens.
- Synthetic sample data, clearly labelled as made up. No real people, addresses or tenants.
- 6–8 question chips. Each shows the plain-English question, the SQL (with joins, GROUP BY/HAVING and subqueries visible), and the result table. Candidates: which applicants qualify for which units, who owes rent this month, which units are vacant, whose recertification is due soon, average rent by borough.
- Integrity demo: "Try to add a lease for a unit that doesn't exist" runs an insert that the foreign key rejects, and shows the error with a one-line explanation.
- Free SQL box for curious visitors. Runs against the in-memory copy; a Reset button restores the sample data.
- Export results as CSV.

## Schema source

Uzair provides the final normalized schema and the ERD at build time. The class used MySQL; translate the DDL to SQLite and keep a short note in the page's "how it's built" section on what differs (AUTO_INCREMENT, ENUM, date functions). Keep preset queries portable where possible. Data lives in `src/content/tools/affordable-housing-db.sql` (schema and seed), loaded into sql.js at runtime.

## Out of scope for v1

Editing the schema, saving queries, a query builder UI, MySQL-specific features.

## Done when

- All 13 tables render with correct multiplicities and relationship labels; clicking each shows accurate keys.
- Normalization stepper runs through every step for both lessons.
- Every preset query returns sensible results from the seed data; the integrity demo shows the foreign key error.
- The sql.js bundle loads only on the Ask tab; the rest of the site's bundle size is unchanged.
- Vitest checks each preset query against the seed (expected row counts); Playwright covers tabs, one preset query, the integrity demo, CSV export.

## Open questions

- ~~Final DDL and ERD~~ Done: translated to SQLite in `src/content/tools/affordable-housing-db.sql`. Real NYC street addresses, building names and email domains in the class's Mockaroo data were replaced with fictional streets and `example.com` / `example.org`; a test keeps them out.
- ~~Which questions~~ Decided: seven presets (vacant units, unpaid December rent, recerts due in 60 days, rent by borough, programs with 2+ vacancies, do pending applicants qualify, staff workload). "Today" is fixed at 2026-12-01.
- The final schema has no many-to-many relationships, so no dashed association classes are drawn. The M:N that existed (Recertification–IncomeRecord) is shown in the design-decision callout instead.
- PNG and CSV export use no library: the shared helper in `src/components/tools/export/` renders the SVG through a canvas.
