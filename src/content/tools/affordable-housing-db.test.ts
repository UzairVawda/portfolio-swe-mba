import { readFileSync } from "node:fs";
import path from "node:path";

import initSqlJs, { type Database } from "sql.js";
import { beforeAll, describe, expect, it } from "vitest";

import { toCsv } from "@/components/tools/export/export";

import { columns, integrityDemo, normalization, presets, relationships, tables, type TableName } from "./affordable-housing-db";

const root = path.resolve(__dirname, "../../..");
const seed = readFileSync(path.join(__dirname, "affordable-housing-db.sql"), "utf8");
let db: Database;

beforeAll(async () => {
  const SQL = await initSqlJs();
  db = new SQL.Database();
  db.exec(seed);
});

const query = (sql: string) => db.exec(sql)[0]?.values ?? [];

describe("seed", () => {
  it("loads all 13 tables with foreign keys on and no violations", () => {
    expect(query("SELECT COUNT(*) FROM sqlite_master WHERE type = 'table'")[0][0]).toBe(13);
    expect(query("PRAGMA foreign_keys")[0][0]).toBe(1);
    expect(query("PRAGMA foreign_key_check")).toEqual([]);
  });

  // The class data was generated with Mockaroo around real NYC buildings and
  // real email domains. The public copy must use none of them.
  it("contains no real street addresses or email domains", () => {
    expect(seed).not.toMatch(/Broadway|Atlantic Ave|Grand Concourse|145th St|Bay St|Victory Blvd|Lenox|Jerome|Roosevelt|Fulton/);
    const domains = new Set(seed.match(/@[a-z.]+/g));
    expect([...domains].sort()).toEqual(["@example.com", "@example.org"]);
  });

  it("labels the data as made up", () => {
    expect(seed).toMatch(/ALL DATA BELOW IS MADE UP/);
  });

  it("ships the same wasm the installed sql.js expects", () => {
    const hosted = readFileSync(path.join(root, "public/sqljs/sql-wasm.wasm"));
    const installed = readFileSync(path.join(root, "node_modules/sql.js/dist/sql-wasm-browser.wasm"));
    expect(hosted.equals(installed)).toBe(true);
  });
});

describe("schema data matches the DDL", () => {
  const names = Object.keys(columns) as TableName[];

  it.each(names)("%s columns, keys and nullability", (name) => {
    const info = query(`PRAGMA table_info(${name})`).map(([, col, type, notnull, , pk]) => ({ col, type, notnull, pk }));
    expect(columns[name].map((c) => c.name)).toEqual(info.map((i) => i.col));
    for (const c of columns[name]) {
      const i = info.find((x) => x.col === c.name)!;
      expect(c.type).toBe(i.type);
      expect(Boolean(c.pk)).toBe(i.pk === 1);
      expect(Boolean(c.nullable)).toBe(i.notnull === 0);
    }
  });

  it("has one relationship per foreign key, and nothing else", () => {
    const fks = names.flatMap((name) =>
      query(`PRAGMA foreign_key_list(${name})`).map(([, , parent, from]) => `${name}.${from}->${parent}`),
    );
    const drawn = relationships.map((r) => `${r.child}.${r.fk}->${r.parent}`);
    expect(drawn.sort()).toEqual(fks.sort());
    for (const r of relationships) expect(columns[r.child].find((c) => c.name === r.fk)?.fk).toBe(r.parent);
  });

  it("marks a nullable foreign key 0..1 and a required one 1", () => {
    for (const r of relationships) {
      const nullable = columns[r.child].find((c) => c.name === r.fk)?.nullable ?? false;
      expect(r.parentMultiplicity, `${r.child}.${r.fk}`).toBe(nullable ? "0..1" : "1");
    }
  });

  it("places every table on the diagram", () => {
    expect(Object.keys(tables).sort()).toEqual([...names].sort());
  });
});

describe("presets", () => {
  it("offers seven questions with unique ids", () => {
    expect(presets).toHaveLength(7);
    expect(new Set(presets.map((p) => p.id)).size).toBe(7);
  });

  it.each(presets.map((p) => [p.id, p] as const))("%s returns its expected rows", (_id, preset) => {
    expect(query(preset.sql)).toHaveLength(preset.expectedRows);
  });

  it("shows joins, GROUP BY/HAVING, subqueries and CTEs between them", () => {
    const all = presets.map((p) => p.sql).join("\n");
    for (const feature of [/\bJOIN\b/, /\bGROUP BY\b/, /\bHAVING\b/, /\(SELECT\b/, /\bWITH\b/]) expect(all).toMatch(feature);
  });

  it("flags one applicant over the limit and one under the minimum", () => {
    const rows = query(presets.find((p) => p.id === "applicants-qualify")!.sql);
    const results = rows.map((r) => r.at(-1));
    expect(results.filter((r) => r === "Over the limit")).toHaveLength(1);
    expect(results.filter((r) => r === "Under the minimum")).toHaveLength(1);
  });

  it("has the integrity demo rejected by a foreign key", () => {
    expect(() => db.exec(integrityDemo.sql)).toThrow(/FOREIGN KEY constraint failed/);
    expect(query("SELECT COUNT(*) FROM Lease WHERE LeaseID = 999")[0][0]).toBe(0);
  });
});

describe("normalization", () => {
  it("walks UNF → 1NF → 2NF → 3NF → BCNF", () => {
    expect(normalization.map((s) => s.id)).toEqual(["unf", "1nf", "2nf", "3nf", "bcnf"]);
  });

  it("carries both project lessons", () => {
    const lessons = normalization.map((s) => s.lesson ?? "").join(" ");
    expect(lessons).toMatch(/ZipCode → Borough/);
    expect(lessons).toMatch(/candidate key is not a reason to split/);
  });

  it("keeps every sample row the width of its table and highlights real cells", () => {
    for (const step of normalization)
      for (const t of step.tables) {
        for (const row of t.rows) expect(row).toHaveLength(t.columns.length);
        for (const h of t.highlight ?? []) {
          const [r, c] = h.split(":").map(Number);
          expect(t.rows[r]?.[c]).toBeDefined();
        }
      }
  });
});

describe("toCsv", () => {
  it("quotes commas, quotes and newlines, and leaves NULL empty", () => {
    expect(toCsv(["a", "b"], [["x,y", 'say "hi"'], [null, "line\nbreak"]])).toBe(
      'a,b\r\n"x,y","say ""hi"""\r\n,"line\nbreak"',
    );
  });
});
