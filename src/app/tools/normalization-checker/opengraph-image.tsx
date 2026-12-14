import { OG_SIZE } from "@/app/og/card";
import { classToolOgImage } from "@/components/tools/class-tool-meta";

export const alt = "Normalization Checker, a CIS 9340 tool by Uzair Vawda";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return classToolOgImage("normalization-checker");
}
