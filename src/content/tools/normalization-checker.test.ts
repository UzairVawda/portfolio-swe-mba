import { describe, expect, it } from "vitest";

import {
  LIMITS,
  addColumn,
  addDependency,
  analyze,
  blankTable,
  candidateKeys,
  closure,
  decompose,
  explain,
  preset,
  presets,
  removeColumn,
  tableSchema,
  toggleSide,
  type Table,
} from "./normalization-checker";

const t = (columns: string[], deps: [string[], string[]][]): Table => ({
  name: "T",
  columns,
  deps: deps.map(([lhs, rhs]) => ({ lhs, rhs })),
});

describe("closure and keys", () => {
  const deps = [
    { lhs: ["A"], rhs: ["B"] },
    { lhs: ["B"], rhs: ["C"] },
  ];

  it("follows chains", () => {
    expect([...closure(["A"], deps)].sort()).toEqual(["A", "B", "C"]);
    expect([...closure(["C"], deps)]).toEqual(["C"]);
  });

  it("finds every minimal key and nothing bigger", () => {
    expect(candidateKeys(["A", "B", "C"], deps)).toEqual([["A"]]);
    const unit = preset("unit").table;
    expect(analyze(unit).keys).toEqual([["UnitID"], ["PropertyID", "UnitNumber"]]);
  });

  it("falls back to every column when nothing is stated", () => {
    expect(candidateKeys(["A", "B"], [])).toEqual([["A", "B"]]);
    expect(analyze(t(["A", "B"], [])).form).toBe("BCNF");
  });
});

describe("analyze, on the presets", () => {
  it("Property draft: 2NF, broken by the ZipCode → Borough transitive dependency", () => {
    const a = analyze(preset("property").table);
    expect(a.form).toBe("2NF");
    expect(a.violations).toEqual([{ kind: "transitive", breaks: "3NF", lhs: ["ZipCode"], rhs: ["Borough"] }]);
  });

  it("Unit table: BCNF despite two keys, and says so", () => {
    const a = analyze(preset("unit").table);
    expect(a.form).toBe("BCNF");
    expect(a.violations).toEqual([]);
    expect(a.severalKeysButFine).toBe(true);
  });

  it("Rent ledger: 1NF, with the tenant and unit depending on part of the key", () => {
    const a = analyze(preset("ledger").table);
    expect(a.form).toBe("1NF");
    expect(a.violations).toEqual([
      { kind: "partial", breaks: "2NF", lhs: ["LeaseID"], rhs: ["TenantName", "UnitID"], key: ["LeaseID", "Month"] },
    ]);
  });

  it("Caseworker assignment: 3NF but not BCNF", () => {
    const a = analyze(preset("caseworker").table);
    expect(a.form).toBe("3NF");
    expect(a.violations).toEqual([{ kind: "determinant", breaks: "BCNF", lhs: ["Caseworker"], rhs: ["Program"] }]);
  });
});

describe("analyze, edge cases", () => {
  it("catches a partial dependency reached through a chain", () => {
    const a = analyze(t(["A", "B", "C", "D"], [[["A", "B"], ["D"]], [["A"], ["C"]], [["C"], ["E"]]]));
    expect(a.form).toBe("1NF");
    expect(a.violations[0]).toMatchObject({ kind: "partial", lhs: ["A"], rhs: ["C"] });
  });

  it("ignores half-filled and trivial dependencies", () => {
    const a = analyze(t(["A", "B"], [[["A"], []], [[], ["B"]], [["A"], ["A"]]]));
    expect(a.keys).toEqual([["A", "B"]]);
    expect(a.violations).toEqual([]);
  });

  it("explains every violation in a sentence that names the columns", () => {
    for (const p of presets) {
      for (const v of analyze(p.table).violations) {
        const text = explain(v);
        for (const c of [...v.lhs, ...v.rhs]) expect(text).toContain(c);
      }
    }
  });
});

describe("decompose", () => {
  it("leaves a BCNF table alone", () => {
    const d = decompose(preset("unit").table);
    expect(d.steps).toEqual([]);
    expect(d.tables).toHaveLength(1);
    expect(d.lost).toEqual([]);
  });

  it("splits the Property draft on ZipCode", () => {
    const d = decompose(preset("property").table);
    expect(d.steps[0].on).toEqual(["ZipCode"]);
    expect(d.tables.map((x) => x.columns)).toEqual([
      ["ZipCode", "Borough"],
      ["PropertyID", "PropertyName", "ZipCode"],
    ]);
    expect(d.tables.map((x) => x.keys)).toEqual([[["ZipCode"]], [["PropertyID"]]]);
    expect(d.lost).toEqual([]);
  });

  it("splits the rent ledger into a lease table and a payments table", () => {
    const d = decompose(preset("ledger").table);
    expect(d.tables.map((x) => x.columns)).toEqual([
      ["LeaseID", "TenantName", "UnitID"],
      ["LeaseID", "Month", "AmountPaid"],
    ]);
  });

  it("reports the dependency the caseworker split can no longer enforce", () => {
    const d = decompose(preset("caseworker").table);
    expect(d.tables.map((x) => x.columns)).toEqual([
      ["Program", "Caseworker"],
      ["TenantID", "Caseworker"],
    ]);
    expect(d.lost).toEqual([{ lhs: ["TenantID", "Program"], rhs: ["Caseworker"] }]);
  });

  it("ends with every result table in BCNF, on every preset", () => {
    for (const p of presets) {
      const d = decompose(p.table);
      const deps = p.table.deps;
      for (const table of d.tables) {
        // Re-analyze each result using the original dependencies.
        const projectedTable = { name: "x", columns: table.columns, deps };
        const keysHere = candidateKeys(table.columns, deps);
        expect(keysHere.length, `${p.id}: ${table.columns.join(",")}`).toBeGreaterThan(0);
        expect(analyze(projectedTable).violations.filter((v) => v.lhs.every((c) => table.columns.includes(c)))).toEqual([]);
      }
    }
  });
});

describe("editing helpers", () => {
  it("adds columns trimmed, without duplicates or blanks, up to the limit", () => {
    let x = blankTable();
    x = addColumn(x, "  A ");
    x = addColumn(x, "A");
    x = addColumn(x, "   ");
    expect(x.columns).toEqual(["A"]);
    for (let i = 0; i < 20; i++) x = addColumn(x, `C${i}`);
    expect(x.columns).toHaveLength(LIMITS.maxColumns);
  });

  it("removing a column removes it from every dependency", () => {
    const x = removeColumn(preset("property").table, "ZipCode");
    expect(x.deps).toEqual([
      { lhs: ["PropertyID"], rhs: ["PropertyName"] },
      { lhs: [], rhs: ["Borough"] },
    ]);
  });

  it("toggles a column on one side, keeping table order", () => {
    let x = addDependency(t(["A", "B", "C"], []));
    x = toggleSide(x, 0, "rhs", "C");
    x = toggleSide(x, 0, "rhs", "B");
    expect(x.deps[0].rhs).toEqual(["B", "C"]);
    x = toggleSide(x, 0, "rhs", "C");
    expect(x.deps[0].rhs).toEqual(["B"]);
  });
});

describe("share-link schema", () => {
  it("accepts every preset", () => {
    for (const p of presets) expect(tableSchema.safeParse(p.table).success, p.id).toBe(true);
  });

  it("rejects duplicates and unknown columns", () => {
    expect(tableSchema.safeParse(t(["A", "A"], [])).success).toBe(false);
    expect(tableSchema.safeParse(t(["A"], [[["A"], ["Z"]]])).success).toBe(false);
  });
});
