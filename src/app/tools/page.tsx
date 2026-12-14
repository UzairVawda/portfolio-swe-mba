import type { Metadata } from "next";

import { ToolsIndex } from "@/components/tools/tools-index";
import { trackCopy } from "@/content/track";

export const metadata: Metadata = {
  title: "Tools",
  description: trackCopy.tools.body,
};

export default function ToolsPage() {
  return <ToolsIndex />;
}
