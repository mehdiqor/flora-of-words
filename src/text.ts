import { CanvasTexture, LinearFilter } from "three";
export const fontStack = "Flora, Vazirmatn, sans-serif";
export function layout(size: number) {
  if (size < 1 || size > 120) throw new RangeError("Expected 1–120 phrases");
  if (size === 1) return { columns: 1, width: 512, height: 512, rowHeight: 68 };
  return { columns: 4, width: 2048, height: 2048, rowHeight: 68 };
}
export function atlas(words: string[], count: number) {
  const c = document.createElement("canvas");
  const grid = layout(words.length);
  c.width = grid.width;
  c.height = grid.height;
  const ctx = c.getContext("2d");
  if (!ctx) throw Error("Canvas unavailable");
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const rects = words.map((word, i) => {
    const rtl = /[\u0590-\u08ff]/.test(word);
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.font = "500 38px " + fontStack;
    const x = ((i % grid.columns) + 0.5) * 512,
      y = (Math.floor(i / grid.columns) + 0.5) * grid.rowHeight;
    const metrics = ctx.measureText(word);
    const width = Math.min(
      490,
      Math.max(
        metrics.width,
        2 * metrics.actualBoundingBoxLeft,
        2 * metrics.actualBoundingBoxRight,
      ),
    );
    const height =
      metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, Math.min(1, 56 / Math.max(1, height)));
    ctx.fillText(
      word,
      0,
      (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2,
      490,
    );
    ctx.restore();
    return [
      (x - width / 2 - 6) / c.width,
      1 - (y + 32) / c.height,
      (width + 12) / c.width,
      64 / c.height,
    ];
  });
  const texture = new CanvasTexture(c);
  texture.magFilter = LinearFilter;
  const uv = new Float32Array(count * 4);
  for (let i = 0; i < count; i++)
    uv.set(rects[(Math.imul(i + 1, 2654435761) >>> 8) % words.length], 4 * i);
  return { texture, uv };
}