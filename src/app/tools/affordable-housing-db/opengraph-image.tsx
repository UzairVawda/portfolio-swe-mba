import { OG_SIZE } from "@/app/og/card";
import { classToolOgImage } from "@/components/tools/class-tool-meta";

export const alt = "Affordable Housing DB Explorer, a CIS 9340 project by Uzair Vawda";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return classToolOgImage("affordable-housing-db");
}
