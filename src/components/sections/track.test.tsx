// The home page's strip into the MBA track: one card per class, each linking
// to that class's case study and tool. Which classes show is proved against
// fixtures; the rendered strip is checked against the real registry.

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { TrackSection, stripClasses } from "@/components/sections/track";
import { classTools, courses, type ClassTool } from "@/content/fall-2026";
import { eyebrow } from "@/content/sections";
import { trackCopy } from "@/content/track";
import { routes, toolItem } from "@/lib/routes";

function parse(markup: string): HTMLElement {
  const host = document.createElement("div");
  host.innerHTML = markup;
  return host;
}

function tool(
  slug: string,
  course: ClassTool["course"],
  kind: ClassTool["kind"],
  date = "2026-12-01",
): ClassTool {
  const base = classTools[0];
  return { ...base, slug, course, kind, date, title: `Title ${slug}` };
}

describe("stripClasses", () => {
  it("returns nothing when there are no tools", () => {
    expect(stripClasses([])).toEqual([]);
  });

  it("puts each class's case study before its tool", () => {
    const [group] = stripClasses([
      tool("t", "CIS 9000", "interactive"),
      tool("c", "CIS 9000", "case-study"),
    ]);
    expect(group.tools.map((t) => t.kind)).toEqual(["case-study", "interactive"]);
  });

  it("caps the strip at the limit", () => {
    const list = [
      tool("a", "CIS 9000", "interactive"),
      tool("b", "CIS 9340", "interactive"),
      tool("c", "BUS 9558", "interactive"),
    ];
    expect(stripClasses(list, 2)).toHaveLength(2);
  });

  it("only shows the newest semester", () => {
    const original = courses["CIS 9340"].term;
    courses["CIS 9340"].term = "Spring 2026";
    try {
      const result = stripClasses([
        tool("new", "CIS 9000", "interactive", "2026-12-01"),
        tool("old", "CIS 9340", "interactive", "2026-05-01"),
      ]);
      expect(result.map((g) => g.course.code)).toEqual(["CIS 9000"]);
    } finally {
      courses["CIS 9340"].term = original;
    }
  });
});

describe("TrackSection", () => {
  const dom = parse(renderToStaticMarkup(<TrackSection />));
  const expected = stripClasses(classTools);

  it("anchors at #track", () => {
    const section = dom.querySelector("[data-testid='section-track']");
    expect(section?.getAttribute("id")).toBe("track");
  });

  it("takes its eyebrow numeral from the section manifest", () => {
    expect(dom.textContent).toContain(eyebrow("track"));
  });

  it("renders the track copy, not a paraphrase of it", () => {
    expect(dom.textContent).toContain(trackCopy.section.heading);
    expect(dom.textContent).toContain(trackCopy.section.body);
  });

  it("renders one card per class, at most three", () => {
    const cards = dom.querySelectorAll("[data-testid='track-class']");
    expect(cards.length).toBe(expected.length);
    expect(cards.length).toBeLessThanOrEqual(3);
    expect(Array.from(cards).map((c) => c.getAttribute("data-course"))).toEqual(
      expected.map((g) => g.course.code),
    );
  });

  it("links every card's items to their tool pages", () => {
    const hrefs = Array.from(
      dom.querySelectorAll("[data-testid='track-class-link']"),
    ).map((a) => a.getAttribute("href"));
    expect(hrefs).toEqual(
      expected.flatMap((g) => g.tools.map((t) => toolItem(t.slug))),
    );
  });

  it("links to the full index", () => {
    const link = dom.querySelector("[data-testid='track-link-tools']");
    expect(link?.getAttribute("href")).toBe(routes.tools);
  });

  it("does not link to Speaking while it is empty", () => {
    const hrefs = Array.from(dom.querySelectorAll("a")).map((a) =>
      a.getAttribute("href"),
    );
    expect(hrefs).not.toContain(routes.speaking);
  });
});
