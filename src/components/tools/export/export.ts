// Shared export helpers for the class tools. No dependencies: CSV is text,
// and PNG is the browser's own SVG → canvas path.

function download(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** RFC 4180 quoting: wrap in quotes when needed, double any inner quote. */
export function toCsv(columns: string[], rows: unknown[][]): string {
  const cell = (value: unknown) => {
    const text = value === null || value === undefined ? "" : String(value);
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  return [columns, ...rows].map((row) => row.map(cell).join(",")).join("\r\n");
}

export function downloadCsv(columns: string[], rows: unknown[][], filename: string) {
  const url = URL.createObjectURL(new Blob([toCsv(columns, rows)], { type: "text/csv;charset=utf-8" }));
  download(url, filename);
  URL.revokeObjectURL(url);
}

const PAINT = ["fill", "stroke", "stroke-width", "stroke-dasharray", "font-family", "font-size", "font-weight", "opacity"] as const;

/**
 * Renders an on-page SVG to a PNG. Styles come from Tailwind classes and CSS
 * variables, which a detached SVG can't see, so the computed paint of every
 * element is copied inline first, along with the page background.
 */
export async function downloadSvgAsPng(svg: SVGSVGElement, filename: string, scale = 2) {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const source = [svg, ...svg.querySelectorAll("*")];
  const target = [clone, ...clone.querySelectorAll("*")];
  source.forEach((el, i) => {
    const style = getComputedStyle(el);
    for (const prop of PAINT) {
      let value = style.getPropertyValue(prop);
      // Web fonts don't load inside an SVG drawn as an image, so give each
      // stack a system fallback instead of the browser's default serif.
      if (prop === "font-family") value += /mono/i.test(value) ? ", ui-monospace, Menlo, monospace" : ", ui-sans-serif, system-ui, -apple-system, Helvetica, Arial, sans-serif";
      (target[i] as SVGElement).style.setProperty(prop, value);
    }
  });
  const { width, height } = svg.viewBox.baseVal;
  clone.setAttribute("width", String(width));
  clone.setAttribute("height", String(height));
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");

  const img = new Image();
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }));
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Could not render the diagram"));
    img.src = url;
  });
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = getComputedStyle(document.body).backgroundColor || "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  URL.revokeObjectURL(url);
  download(canvas.toDataURL("image/png"), filename);
}
