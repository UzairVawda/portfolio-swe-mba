import type { Metadata } from "next";
import { ImageResponse } from "next/og";

import { OG_SIZE, ogCard } from "@/app/og/card";
import { classTool, courses } from "@/content/fall-2026";

// Each class tool's page.tsx and opengraph-image.tsx are a few lines that
// call into here, so the title, description and link preview come from the
// same registry entry and cannot disagree.

export function classToolMetadata(slug: string): Metadata {
  const tool = classTool(slug);
  return { title: tool.title, description: tool.description };
}

export function classToolOgImage(slug: string): ImageResponse {
  const tool = classTool(slug);
  const course = courses[tool.course];
  return new ImageResponse(
    ogCard({
      eyebrow: `tools · ${course.code} ${course.name}`,
      title: tool.title,
      subtitle: tool.description,
    }),
    { ...OG_SIZE },
  );
}
