import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { groupByTerm, ToolsIndex } from "@/components/tools/tools-index";
import { classTools, courses, type ClassTool } from "@/content/fall-2026";
import { toolItem } from "@/lib/routes";

function parse(markup: string): HTMLElement {
  const host = document.createElement("div");
  host.innerHTML = markup;
  return host;
}

describe("ToolsIndex", () => {
  const root = parse(renderToStaticMarkup(<ToolsIndex />));

  it("renders one card per class tool, linking to its page", () => {
    expect(root.querySelectorAll('[data-testid="gallery-item"]')).toHaveLength(classTools.length);
    for (const tool of classTools) {
      const card = root.querySelector(`[data-tool="${tool.slug}"]`);
      expect(card?.getAttribute("href")).toBe(toolItem(tool.slug));
      expect(card?.textContent).toContain(tool.title);
      expect(card?.textContent).toContain(tool.description);
    }
  });

  it("stacks one block per class, each card inside its own class", () => {
    const blocks = [...root.querySelectorAll('[data-testid="tools-class"]')];
    expect(blocks).toHaveLength(new Set(classTools.map((t) => t.course)).size);
    for (const block of blocks) {
      const code = block.getAttribute("data-course") as ClassTool["course"];
      expect(block.textContent).toContain(courses[code].name);
      const slugs = [...block.querySelectorAll("[data-tool]")].map((c) => c.getAttribute("data-tool"));
      expect(slugs.sort()).toEqual(classTools.filter((t) => t.course === code).map((t) => t.slug).sort());
    }
  });

  it("puts the case study before the tool in every class", () => {
    for (const block of root.querySelectorAll('[data-testid="tools-class"]')) {
      const kinds = [...block.querySelectorAll("[data-kind]")].map((c) => c.getAttribute("data-kind"));
      expect(kinds).toEqual([...kinds].sort((a, b) => (a === "case-study" ? -1 : b === "case-study" ? 1 : 0)));
    }
  });

  it("counts case studies, tools and classes per semester", () => {
    const summary = root.querySelector('[data-testid="tools-term-summary"]')?.textContent;
    const cases = classTools.filter((t) => t.kind === "case-study").length;
    const tools = classTools.filter((t) => t.kind === "interactive").length;
    const classes = new Set(classTools.map((t) => t.course)).size;
    expect(summary).toBe(`${cases} case studies · ${tools} tools · ${classes} classes`);
  });
});

describe("groupByTerm", () => {
  const tool = (
    slug: string,
    course: ClassTool["course"],
    date: string,
    wave: 1 | 2,
    kind: ClassTool["kind"] = "interactive",
  ): ClassTool => ({ slug, course, date, wave, title: slug, description: slug, kind });

  it("leads with the class of the newest work, case study first inside a class", () => {
    const [fall] = groupByTerm([
      tool("a", "CIS 9340", "2026-12-01", 1),
      tool("b", "BUS 9558", "2026-12-01", 1, "case-study"),
      tool("c", "BUS 9558", "2026-12-01", 2),
      tool("d", "CIS 9000", "2026-12-20", 2),
    ]);
    expect(fall.term).toBe("Fall 2026");
    expect(fall.classes.map((c) => c.course.code)).toEqual(["CIS 9000", "BUS 9558", "CIS 9340"]);
    expect(fall.classes[1].tools.map((t) => t.slug)).toEqual(["b", "c"]);
    expect([fall.caseStudies, fall.interactive]).toEqual([1, 3]);
  });

  it("does not reorder the registry it was given", () => {
    const before = classTools.map((t) => t.slug);
    groupByTerm(classTools);
    expect(classTools.map((t) => t.slug)).toEqual(before);
  });
});
