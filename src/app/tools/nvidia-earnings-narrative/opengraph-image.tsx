import { OG_SIZE } from "@/app/og/card";
import { classToolOgImage } from "@/components/tools/class-tool-meta";

export const alt = "NVIDIA Earnings Narrative, a BUS 9558 case study by Uzair Vawda";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return classToolOgImage("nvidia-earnings-narrative");
}
