import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  TERM,
  classTool,
  classTools,
  courses,
  type Course,
  type Takeaway,
} from "./fall-2026";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const toolsDir = path.resolve(__dirname, "../app/tools");

// Guards written as pure functions, then run against the real content and
// against broken fixtures, the same pattern as track.test.ts.
function takeawayViolations(takeaway: Takeaway): string[] {
  const problems: string[] = [];
  const where = takeaway.headline.slice(0, 30);
  if (!/[.!?]$/.test(takeaway.headline)) problems.push(`${where}: headline is not a sentence`);
  if (takeaway.headline.length > 100) problems.push(`${where}: headline is too long`);
  if (takeaway.detail.length < 40) problems.push(`${where}: detail is too short`);
  if (takeaway.proofPoints.length === 0) problems.push(`${where}: no proof points`);
  if (takeaway.soWhat.trim().length === 0) problems.push(`${where}: no so-what`);
  const strings = [
    takeaway.headline,
    takeaway.detail,
    takeaway.soWhat,
    ...takeaway.proofPoints,
    ...(takeaway.credits ?? []),
  ];
  if (strings.some((value) => value !== value.trim() || value.length === 0)) {
    problems.push(`${where}: an empty or untrimmed string`);
  }
  return problems;
}

function courseViolations(course: Course): string[] {
  const problems = course.takeaways.flatMap(takeawayViolations);
  if (course.takeaways.length !== 3) problems.push(`${course.code}: not three takeaways`);
  if (!course.team.includes("Uzair Vawda")) problems.push(`${course.code}: team is missing Uzair`);
  if (new Set(course.team).size !== course.team.length) problems.push(`${course.code}: duplicate teammate`);
  return problems;
}

const validTakeaway: Takeaway = {
  headline: "Good databases are designed before they're built.",
  detail: "The ERD shapes everything that follows, from tables to joins.",
  proofPoints: ["One relationship change reshaped the table design."],
  soWhat: "Write the relationship sentences first.",
};

describe("courses", () => {
  it.each(Object.values(courses))("$code satisfies every content invariant", (course) => {
    expect(courseViolations(course)).toEqual([]);
  });

  it("keys each course by its own code", () => {
    for (const [code, course] of Object.entries(courses)) expect(course.code).toBe(code);
  });

  it("credits The Leader as Communicator on the BUS 9558 narrative takeaway", () => {
    const credits = courses["BUS 9558"].takeaways[2].credits ?? [];
    expect(credits.join()).toMatch(/Mai & Akerson/);
  });

  it("names the term", () => {
    expect(TERM).toBe("Fall 2026");
  });
});

describe("the takeaway guards themselves", () => {
  it("passes a well-formed takeaway", () => {
    expect(takeawayViolations(validTakeaway)).toEqual([]);
  });

  it.each([
    ["a headline with no full stop", { headline: "Design first" }, /not a sentence/],
    ["a thin detail", { detail: "Short." }, /detail is too short/],
    ["no proof points", { proofPoints: [] }, /no proof points/],
    ["a blank so-what", { soWhat: "  " }, /no so-what|untrimmed/],
    ["an untrimmed credit", { credits: [" Piccoli"] }, /untrimmed/],
  ] as Array<[string, Partial<Takeaway>, RegExp]>)("rejects %s", (_name, overrides, pattern) => {
    const problems = takeawayViolations({ ...validTakeaway, ...overrides });
    expect(problems.length).toBeGreaterThan(0);
    expect(problems[0]).toMatch(pattern);
  });

  it("rejects a team without Uzair", () => {
    const course = { ...courses["CIS 9340"], team: ["Samba Ba"] };
    expect(courseViolations(course)).toContain("CIS 9340: team is missing Uzair");
  });
});

describe("classTools", () => {
  it("has url-safe, unique slugs", () => {
    for (const tool of classTools) expect(tool.slug).toMatch(SLUG);
    expect(new Set(classTools.map((t) => t.slug)).size).toBe(classTools.length);
  });

  it("points every tool at a real course", () => {
    for (const tool of classTools) expect(courses[tool.course]).toBeDefined();
  });

  it("keeps descriptions short enough for a link preview", () => {
    for (const tool of classTools) {
      expect(tool.description.length).toBeGreaterThan(40);
      expect(tool.description.length).toBeLessThanOrEqual(140);
    }
  });

  it("has a brief folder for every registered tool", () => {
    for (const tool of classTools) {
      expect(existsSync(path.join(toolsDir, tool.slug, "CLAUDE.md"))).toBe(true);
    }
  });

  // The other direction: a tool page that isn't registered would be missing
  // from /tools, the nav count and the sitemap.
  it("registers every dedicated page folder under src/app/tools", () => {
    const folders = readdirSync(toolsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("["))
      .filter((entry) => existsSync(path.join(toolsDir, entry.name, "page.tsx")))
      .map((entry) => entry.name);

    const slugs = classTools.map((t) => t.slug);
    for (const folder of folders) expect(slugs).toContain(folder);
  });

  it("looks a tool up by slug and throws on a typo", () => {
    expect(classTool("it-bet-evaluator").course).toBe("CIS 9000");
    expect(() => classTool("it-bets-evaluator")).toThrow(/No class tool/);
  });
});
