import { OG_SIZE } from "@/app/og/card";
import { classToolOgImage } from "@/components/tools/class-tool-meta";

export const alt = "ThredUp IT Strategy, a CIS 9000 case study by Uzair Vawda";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return classToolOgImage("thredup-it-strategy");
}
