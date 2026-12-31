import type { Metadata } from "next";

import { ToolsIndex } from "@/components/tools/tools-index";
import { trackCopy } from "@/content/track";

export const metadata: Metadata = {
  title: "Coursework",
  description: trackCopy.tools.body,
};

export default function ToolsPage() {
  return <ToolsIndex />;
}
