import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { TrackDetail } from "@/components/track/track-detail";
import { findItem, speaking, trackCopy } from "@/content/track";
import { routes } from "@/lib/routes";

export const dynamicParams = false;

export function generateStaticParams() {
  return speaking.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = findItem(speaking, slug);
  if (!item) return {};
  return { title: item.title, description: item.blurb };
}

export default async function SpeakingItemPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = findItem(speaking, slug);
  if (!item) notFound();

  return (
    <TrackDetail
      item={item}
      backHref={routes.speaking}
      backLabel={trackCopy.speaking.heading}
    />
  );
}
