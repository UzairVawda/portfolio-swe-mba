// The in-browser database. Imported only by the Ask tab (via dynamic
// import), so sql.js and the seed stay out of every other bundle.

import initSqlJs, { type Database } from "sql.js";

import seed from "@/content/tools/affordable-housing-db.sql";

export type Result = { columns: string[]; rows: unknown[][] };

let SQL: Awaited<ReturnType<typeof initSqlJs>> | null = null;

export async function openDatabase(): Promise<Database> {
  // Self-hosted under public/ because the CSP allows no other origin.
  SQL ??= await initSqlJs({ locateFile: () => "/sqljs/sql-wasm.wasm" });
  const db = new SQL.Database();
  db.exec(seed);
  return db;
}

/** Runs one or more statements and returns the last result set, if any. */
export function run(db: Database, sql: string): Result {
  const results = db.exec(sql);
  const last = results.at(-1);
  return last ? { columns: last.columns, rows: last.values } : { columns: [], rows: [] };
}
