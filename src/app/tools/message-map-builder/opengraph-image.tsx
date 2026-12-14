import { OG_SIZE } from "@/app/og/card";
import { classToolOgImage } from "@/components/tools/class-tool-meta";

export const alt = "Message Map Builder, a BUS 9558 project by Uzair Vawda";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return classToolOgImage("message-map-builder");
}
