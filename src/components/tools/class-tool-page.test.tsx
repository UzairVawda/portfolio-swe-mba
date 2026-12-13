// The frame every class tool sits in. Rendered against the real registry,
// since the registry already lists all four tools.

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { ClassToolPage, listNames } from "@/components/tools/class-tool-page";
import { classTool, classTools, courses } from "@/content/fall-2026";
import type { TrackItem } from "@/content/track";
import { routes } from "@/lib/routes";

const captured = vi.hoisted(() => [] as { element: unknown; options: unknown }[]);

vi.mock("next/og", () => ({
  ImageResponse: class {
    constructor(element: unknown, options: unknown) {
      captured.push({ element, options });
    }
  },
}));

const IN_USE: [string, string, string] = [
  "The ERD tab draws it.",
  "The stepper walks it.",
  "The query chips run it.",
];

function render(slug: string) {
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(
    <ClassToolPage slug={slug} takeawaysInUse={IN_USE}>
      <p data-testid="fixture-body">The tool goes here.</p>
    </ClassToolPage>,
  );
  return host;
}

describe("ClassToolPage", () => {
  it.each(classTools.map((tool) => tool.slug))("renders the frame for %s", (slug) => {
    const tool = classTool(slug);
    const course = courses[tool.course];
    const root = render(slug);

    expect(root.querySelector("h1")?.textContent).toBe(tool.title);
    expect(root.textContent).toContain(tool.description);
    const courseLine = root.querySelector('[data-testid="tool-course"]')?.textContent;
    expect(courseLine).toContain(course.code);
    expect(courseLine).toContain(course.name);
    expect(courseLine).toContain("Fall 2026");

    // Every takeaway headline appears in "What I learned" and in "Where the
    // takeaways show up".
    for (const takeaway of course.takeaways) {
      expect(root.querySelector('[data-testid="tool-learned"]')?.textContent).toContain(takeaway.headline);
      expect(root.querySelector('[data-testid="tool-applied"]')?.textContent).toContain(takeaway.headline);
    }
  });

  it("lays the sections out in the template's order", () => {
    const order = [...render("affordable-housing-db").querySelectorAll("[data-testid]")]
      .map((el) => el.getAttribute("data-testid"))
      .filter((id): id is string =>
        ["tool-back", "tool-learned", "tool-body", "tool-applied", "tool-team", "tool-contact"].includes(id ?? ""),
      );

    expect(order).toEqual([
      "tool-back",
      "tool-learned",
      "tool-body",
      "tool-applied",
      "tool-team",
      "tool-contact",
    ]);
  });

  it("puts the tool's own body inside the frame", () => {
    const body = render("it-bet-evaluator").querySelector('[data-testid="tool-body"]');
    expect(body?.querySelector('[data-testid="fixture-body"]')).not.toBeNull();
  });

  it("pairs each takeaway with the line saying where it shows up", () => {
    const items = render("affordable-housing-db").querySelectorAll('[data-testid="tool-applied"] li');
    expect(items).toHaveLength(3);
    IN_USE.forEach((line, index) => expect(items[index].textContent).toContain(line));
  });

  it("links back to the tools gallery and on to contact, via the route manifest", () => {
    const root = render("message-map-builder");
    expect(root.querySelector('[data-testid="tool-back"]')?.getAttribute("href")).toBe(routes.tools);
    expect(root.querySelector('[data-testid="tool-contact"]')?.getAttribute("href")).toBe(routes.contact);
  });

  it("credits the teammates, not Uzair, in the team line", () => {
    const team = render("nvidia-earnings-narrative").querySelector('[data-testid="tool-team"]')?.textContent ?? "";
    for (const name of courses["BUS 9558"].team.filter((n) => n !== "Uzair Vawda")) {
      expect(team).toContain(name);
    }
    expect(team).not.toContain("Uzair Vawda");
    expect(team).toContain("Steven Chang, Albert Chen and Toby Chen.");
  });

  it("throws on an unregistered slug rather than rendering an empty frame", () => {
    expect(() => render("not-a-tool")).toThrow(/No class tool/);
  });
});

describe("listNames", () => {
  it.each([
    [[], ""],
    [["A"], "A"],
    [["A", "B"], "A and B"],
    [["A", "B", "C"], "A, B and C"],
  ])("joins %j as %j", (names, expected) => {
    expect(listNames(names)).toBe(expected);
  });
});

describe("classToolMetadata and classToolOgImage", () => {
  it("draws title, description and course on the shared card", async () => {
    const { classToolMetadata, classToolOgImage } = await import("@/components/tools/class-tool-meta");
    const tool = classTool("affordable-housing-db");

    expect(classToolMetadata(tool.slug)).toEqual({ title: tool.title, description: tool.description });

    captured.length = 0;
    classToolOgImage(tool.slug);
    expect(captured).toHaveLength(1);
    const markup = renderToStaticMarkup(captured[0].element as React.ReactElement);
    expect(markup).toContain(tool.title);
    expect(markup).toContain(tool.description);
    expect(markup).toContain("CIS 9340");
    expect(captured[0].options).toEqual({ width: 1200, height: 630 });
  });
});

describe("/tools/[slug] with a class tool listed in track.ts", () => {
  it("leaves dedicated slugs to their own folder", async () => {
    vi.resetModules();
    vi.doMock("@/content/track", async (importOriginal) => {
      const actual = await importOriginal<typeof import("@/content/track")>();
      const listed: TrackItem[] = [
        { slug: "nvidia-earnings-narrative", title: "NVIDIA", date: "2027-01-05", blurb: "A class tool with its own page folder." },
        { slug: "some-generic-tool", title: "Generic", date: "2026-06-01", blurb: "A tool that only has a summary card." },
      ];
      return { ...actual, tools: listed };
    });

    const page = await import("@/app/tools/[slug]/page");
    const image = await import("@/app/tools/[slug]/opengraph-image");

    expect(page.generateStaticParams()).toEqual([{ slug: "some-generic-tool" }]);
    expect(image.generateStaticParams()).toEqual([{ slug: "some-generic-tool" }]);
    vi.doUnmock("@/content/track");
  });
});
