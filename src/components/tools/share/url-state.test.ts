import { describe, expect, it } from "vitest";
import { z } from "zod";

import { wrapText } from "../export/wrap";
import { decodeState, encodeState, hashFor, stateFromHash } from "./url-state";

const schema = z.object({ name: z.string(), n: z.number().int() });

describe("url state", () => {
  it("round-trips through the URL fragment, including non-ASCII text", () => {
    const value = { name: "Café — Zoë 🚀", n: 3 };
    const encoded = stateFromHash(hashFor(value));
    expect(encoded).not.toBeNull();
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(decodeState(encoded!, schema)).toEqual({ ok: true, value });
  });

  it("reports garbage, bad JSON and schema mismatches as broken, without throwing", () => {
    expect(decodeState("!!!", schema)).toEqual({ ok: false });
    expect(decodeState(encodeState("not an object"), schema)).toEqual({ ok: false });
    expect(decodeState(encodeState({ name: "x", n: 1.5 }), schema)).toEqual({ ok: false });
    expect(decodeState(encodeState({ name: "x", n: 1 }).slice(0, -3), schema)).toEqual({ ok: false });
  });

  it("finds no state in an empty or unrelated fragment", () => {
    expect(stateFromHash("")).toBeNull();
    expect(stateFromHash("#about")).toBeNull();
  });
});

describe("wrapText", () => {
  it("wraps on word boundaries", () => {
    expect(wrapText("one two three four", 9)).toEqual(["one two", "three", "four"]);
  });

  it("cuts words longer than a line", () => {
    expect(wrapText("abcdefghij", 4)).toEqual(["abcd", "efgh", "ij"]);
  });

  it("ends a truncated block with an ellipsis", () => {
    expect(wrapText("one two three four", 9, 2)).toEqual(["one two", "three…"]);
  });
});
