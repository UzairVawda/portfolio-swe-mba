// Normalization Checker (CIS 9340, wave 2): the logic and the presets.
//
// Everything here is plain set maths over column names: attribute closure,
// candidate keys, the normal-form tests and a BCNF decomposition. No UI, so
// every rule is unit-tested and the presets double as fixtures.
//
// Scope matches an intro database class: one table at a time, functional
// dependencies only (no multivalued dependencies, so nothing past BCNF), and
// 1NF is assumed: the checker cannot see whether a value is atomic.

import { z } from "zod";

export const LIMITS = { maxColumns: 10, maxDeps: 12, nameMax: 40 } as const;

export type Dependency = { lhs: string[]; rhs: string[] };
export type Table = { name: string; columns: string[]; deps: Dependency[] };

export const NORMAL_FORMS = ["1NF", "2NF", "3NF", "BCNF"] as const;
export type NormalForm = (typeof NORMAL_FORMS)[number];

// ---------------------------------------------------------------------------
// Share-link schema

const name = z.string().max(LIMITS.nameMax);

export const tableSchema = z
  .object({
    name,
    columns: z.array(name.min(1)).min(1).max(LIMITS.maxColumns),
    deps: z
      .array(z.object({ lhs: z.array(name), rhs: z.array(name) }))
      .max(LIMITS.maxDeps),
  })
  .refine((t) => new Set(t.columns).size === t.columns.length, "Duplicate column")
  .refine(
    (t) => t.deps.every((d) => [...d.lhs, ...d.rhs].every((c) => t.columns.includes(c))),
    "A dependency names a column the table doesn't have",
  );

// ---------------------------------------------------------------------------
// Editing helpers. Each returns a new table; none mutate.

export function blankTable(): Table {
  return { name: "", columns: [], deps: [] };
}

/** Adds a column, trimmed. Ignores blanks, duplicates and anything past the limit. */
export function addColumn(t: Table, raw: string): Table {
  const column = raw.trim().slice(0, LIMITS.nameMax);
  if (!column || t.columns.includes(column) || t.columns.length >= LIMITS.maxColumns) return t;
  return { ...t, columns: [...t.columns, column] };
}

/** Removes a column and every mention of it in the dependencies. */
export function removeColumn(t: Table, column: string): Table {
  return {
    ...t,
    columns: t.columns.filter((c) => c !== column),
    deps: t.deps.map((d) => ({
      lhs: d.lhs.filter((c) => c !== column),
      rhs: d.rhs.filter((c) => c !== column),
    })),
  };
}

export function addDependency(t: Table): Table {
  if (t.deps.length >= LIMITS.maxDeps) return t;
  return { ...t, deps: [...t.deps, { lhs: [], rhs: [] }] };
}

export function removeDependency(t: Table, index: number): Table {
  return { ...t, deps: t.deps.filter((_, i) => i !== index) };
}

/** Flips one column in or out of one side of one dependency. */
export function toggleSide(t: Table, index: number, side: "lhs" | "rhs", column: string): Table {
  return {
    ...t,
    deps: t.deps.map((d, i) => {
      if (i !== index) return d;
      const current = d[side];
      const next = current.includes(column)
        ? current.filter((c) => c !== column)
        : t.columns.filter((c) => c === column || current.includes(c));
      return { ...d, [side]: next };
    }),
  };
}

// ---------------------------------------------------------------------------
// Set maths. Column order always follows the table's column order, so output
// reads the way the visitor typed it.

type Attrs = ReadonlySet<string>;

function ordered(columns: readonly string[], set: Attrs): string[] {
  return columns.filter((c) => set.has(c));
}

function isSubset(a: Attrs, b: Attrs): boolean {
  for (const x of a) if (!b.has(x)) return false;
  return true;
}

/** Dependencies with both sides filled, columns that exist, and trivial parts dropped. */
export function usableDeps(t: Table): Dependency[] {
  const known = new Set(t.columns);
  return t.deps
    .map((d) => {
      const lhs = d.lhs.filter((c) => known.has(c));
      const rhs = d.rhs.filter((c) => known.has(c) && !lhs.includes(c));
      return { lhs, rhs };
    })
    .filter((d) => d.lhs.length > 0 && d.rhs.length > 0);
}

/** Every column the given columns determine, themselves included. */
export function closure(attrs: Iterable<string>, deps: readonly Dependency[]): Set<string> {
  const result = new Set(attrs);
  let grew = true;
  while (grew) {
    grew = false;
    for (const d of deps) {
      if (d.lhs.every((c) => result.has(c))) {
        for (const c of d.rhs) {
          if (!result.has(c)) {
            result.add(c);
            grew = true;
          }
        }
      }
    }
  }
  return result;
}

/** Every subset of the columns, smallest first, empty set excluded. */
function subsets(columns: readonly string[]): string[][] {
  const out: string[][] = [];
  for (let mask = 1; mask < 1 << columns.length; mask++) {
    out.push(columns.filter((_, i) => mask & (1 << i)));
  }
  return out.sort((a, b) => a.length - b.length);
}

/** Minimal sets of columns that determine every column in `of`. */
export function candidateKeys(of: readonly string[], deps: readonly Dependency[]): string[][] {
  const all = new Set(of);
  const keys: Set<string>[] = [];
  for (const s of subsets(of)) {
    const set = new Set(s);
    if (keys.some((k) => isSubset(k, set))) continue;
    if (isSubset(all, closure(set, deps))) keys.push(set);
  }
  return keys.map((k) => ordered(of, k));
}

// ---------------------------------------------------------------------------
// Analysis

export type ViolationKind = "partial" | "transitive" | "determinant";

export type Violation = {
  kind: ViolationKind;
  /** The lowest normal form this breaks. */
  breaks: Exclude<NormalForm, "1NF">;
  lhs: string[];
  rhs: string[];
  /** For a partial dependency: the key the left side is only part of. */
  key?: string[];
};

export type Analysis = {
  keys: string[][];
  prime: string[];
  /** The highest normal form the table meets. */
  form: NormalForm;
  violations: Violation[];
  /** BCNF with more than one candidate key: the Unit-table lesson applies. */
  severalKeysButFine: boolean;
};

export function analyze(t: Table): Analysis {
  const deps = usableDeps(t);
  const keys = candidateKeys(t.columns, deps);
  const primeSet = new Set(keys.flat());
  const prime = ordered(t.columns, primeSet);
  const nonPrime = t.columns.filter((c) => !primeSet.has(c));
  const all = new Set(t.columns);
  const isSuperkey = (x: Attrs) => isSubset(all, closure(x, deps));

  const violations: Violation[] = [];

  // 2NF: a non-prime column determined by part of a candidate key. Found by
  // closure, so a partial dependency reached through a chain still counts.
  // Each column is reported once, against the smallest part that reaches it.
  const reported = new Set<string>();
  for (const key of keys) {
    if (key.length < 2) continue;
    for (const part of subsets(key)) {
      if (part.length === key.length) continue;
      const reached = closure(part, deps);
      const rhs = nonPrime.filter((c) => reached.has(c) && !part.includes(c) && !reported.has(c));
      if (rhs.length === 0) continue;
      rhs.forEach((c) => reported.add(c));
      violations.push({ kind: "partial", breaks: "2NF", lhs: part, rhs, key });
    }
  }

  // 3NF and BCNF: test each stated dependency whose left side is not a key.
  // Testing the stated set is enough for both forms on a single table.
  for (const d of deps) {
    if (isSuperkey(new Set(d.lhs))) continue;
    const insideAKey = keys.some((k) => d.lhs.every((c) => k.includes(c)));
    const transitive = d.rhs.filter((c) => !primeSet.has(c) && !(insideAKey && reported.has(c)));
    const determinant = d.rhs.filter((c) => primeSet.has(c));
    if (transitive.length > 0 && !insideAKey) {
      violations.push({ kind: "transitive", breaks: "3NF", lhs: d.lhs, rhs: transitive });
    }
    if (determinant.length > 0) {
      violations.push({ kind: "determinant", breaks: "BCNF", lhs: d.lhs, rhs: determinant });
    }
  }

  const failing = new Set(violations.map((v) => v.breaks));
  const form: NormalForm = failing.has("2NF")
    ? "1NF"
    : failing.has("3NF")
      ? "2NF"
      : failing.has("BCNF")
        ? "3NF"
        : "BCNF";

  violations.sort((a, b) => NORMAL_FORMS.indexOf(a.breaks) - NORMAL_FORMS.indexOf(b.breaks));

  return { keys, prime, form, violations, severalKeysButFine: form === "BCNF" && keys.length > 1 };
}

// ---------------------------------------------------------------------------
// BCNF decomposition

export type Split = {
  /** Columns of the table being split. */
  from: string[];
  /** The determinant that broke BCNF there. */
  on: string[];
  /** What it determines inside that table. */
  determines: string[];
  into: [string[], string[]];
};

export type Decomposition = {
  tables: { columns: string[]; keys: string[][] }[];
  steps: Split[];
  /** Stated dependencies no single resulting table can enforce on its own. */
  lost: Dependency[];
};

/**
 * The textbook BCNF algorithm: find a determinant that isn't a key of its
 * table, split the table on it, repeat. Stated left sides are tried first so
 * the splits match how a person would explain them.
 */
export function decompose(t: Table): Decomposition {
  const deps = usableDeps(t);
  const steps: Split[] = [];
  const done: string[][] = [];
  const queue: string[][] = [t.columns];

  while (queue.length > 0) {
    const r = queue.shift()!;
    const inR = new Set(r);
    const stated = deps.map((d) => d.lhs).filter((lhs) => lhs.every((c) => inR.has(c)));
    const candidates = [...stated, ...subsets(r)];

    let split: Split | null = null;
    for (const x of candidates) {
      const reached = ordered(r, closure(x, deps)).filter((c) => inR.has(c));
      if (reached.length === r.length) continue; // a key of r
      const determines = reached.filter((c) => !x.includes(c));
      if (determines.length === 0) continue; // trivial
      const rest = r.filter((c) => x.includes(c) || !determines.includes(c));
      split = { from: r, on: ordered(r, new Set(x)), determines, into: [reached, rest] };
      break;
    }

    if (split) {
      steps.push(split);
      queue.unshift(split.into[1]);
      queue.unshift(split.into[0]);
    } else {
      done.push(r);
    }
  }

  const tables = done.map((columns) => ({ columns, keys: candidateKeys(columns, projected(columns, deps)) }));
  const lost = deps.filter((d) => !preserved(d, done, deps));
  return { tables, steps, lost };
}

/** The dependencies that hold inside a subset of the columns. */
function projected(columns: readonly string[], deps: readonly Dependency[]): Dependency[] {
  const inR = new Set(columns);
  return subsets(columns)
    .map((x) => ({ lhs: x, rhs: [...closure(x, deps)].filter((c) => inR.has(c) && !x.includes(c)) }))
    .filter((d) => d.rhs.length > 0);
}

/** Whether a dependency can still be checked using the tables one at a time. */
function preserved(d: Dependency, tables: readonly string[][], deps: readonly Dependency[]): boolean {
  const z = new Set(d.lhs);
  let grew = true;
  while (grew) {
    grew = false;
    for (const r of tables) {
      const inR = new Set(r);
      const local = closure([...z].filter((c) => inR.has(c)), deps);
      for (const c of local) {
        if (inR.has(c) && !z.has(c)) {
          z.add(c);
          grew = true;
        }
      }
    }
  }
  return d.rhs.every((c) => z.has(c));
}

// ---------------------------------------------------------------------------
// Plain-English explanations, shown under each violation.

export function explain(v: Violation): string {
  const lhs = v.lhs.join(", ");
  const rhs = v.rhs.join(", ");
  const one = v.rhs.length === 1;
  switch (v.kind) {
    case "partial":
      return `${rhs} ${one ? "depends" : "depend"} on ${lhs}, which is only part of the key (${v.key!.join(", ")}). Every row with the same ${lhs} repeats ${one ? "it" : "them"}, so changing one row leaves the copies disagreeing.`;
    case "transitive":
      return `${rhs} ${one ? "is a fact" : "are facts"} about ${lhs}, and ${lhs} isn't a key. ${one ? "It repeats" : "They repeat"} on every row that shares a ${lhs} value, and nothing stops two of those rows disagreeing.`;
    case "determinant":
      return `${lhs} decides ${rhs}, but ${lhs} isn't a key. 3NF lets this pass because ${rhs} ${one ? "is" : "are"} part of a key; BCNF doesn't, because the same ${lhs} → ${rhs} pairing can still be stored inconsistently.`;
  }
}

// ---------------------------------------------------------------------------
// Presets. Two come straight from our CIS 9340 project; the others are made-up
// tables in the same housing setting, each showing one kind of problem.

export type Preset = { id: string; label: string; note: string; table: Table };

export const presets: Preset[] = [
  {
    id: "property",
    label: "Property draft",
    note: "From our project. ZipCode → Borough was a hidden transitive dependency: the same borough was stored once per building.",
    table: {
      name: "Property",
      columns: ["PropertyID", "PropertyName", "ZipCode", "Borough"],
      deps: [
        { lhs: ["PropertyID"], rhs: ["PropertyName", "ZipCode"] },
        { lhs: ["ZipCode"], rhs: ["Borough"] },
      ],
    },
  },
  {
    id: "unit",
    label: "Unit table",
    note: "From our project. Unit has a second candidate key, {PropertyID, UnitNumber}. That is not a reason to split it: every determinant is a key, so it's already in BCNF.",
    table: {
      name: "Unit",
      columns: ["UnitID", "PropertyID", "UnitNumber", "Bedrooms", "MonthlyRent"],
      deps: [
        { lhs: ["UnitID"], rhs: ["PropertyID", "UnitNumber", "Bedrooms", "MonthlyRent"] },
        { lhs: ["PropertyID", "UnitNumber"], rhs: ["UnitID"] },
      ],
    },
  },
  {
    id: "ledger",
    label: "Rent ledger",
    note: "Made up. A composite key invites partial dependencies: the tenant and unit belong to the lease, not to the month.",
    table: {
      name: "RentLedger",
      columns: ["LeaseID", "Month", "AmountPaid", "TenantName", "UnitID"],
      deps: [
        { lhs: ["LeaseID", "Month"], rhs: ["AmountPaid"] },
        { lhs: ["LeaseID"], rhs: ["TenantName", "UnitID"] },
      ],
    },
  },
  {
    id: "caseworker",
    label: "Caseworker assignment",
    note: "Made up. 3NF but not BCNF: each caseworker covers one program. Splitting fixes the repetition but loses a rule no single table can check.",
    table: {
      name: "CaseAssignment",
      columns: ["TenantID", "Program", "Caseworker"],
      deps: [
        { lhs: ["TenantID", "Program"], rhs: ["Caseworker"] },
        { lhs: ["Caseworker"], rhs: ["Program"] },
      ],
    },
  },
];

export function preset(id: string): Preset {
  const found = presets.find((p) => p.id === id);
  if (!found) throw new Error(`No normalization preset "${id}"`);
  return found;
}
